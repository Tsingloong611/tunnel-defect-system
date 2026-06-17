<script>
// 1. Import necessary functions from Vue and libraries
import { ref, computed, onMounted, nextTick } from 'vue';
import axios from 'axios';
import { ElNotification, ElMessage } from 'element-plus';
import { useAuthStore } from '../store/auth'; // Ensure this path is correct

// 2. Import Element Plus Icons (Make sure to install: npm install @element-plus/icons-vue)
import {
  UploadFilled, Picture, Delete, Setting, ArrowUp, ArrowDown,
  CopyDocument, Download, InfoFilled, Loading, EditPen // Include all used icons
} from '@element-plus/icons-vue';

// 3. Import Markdown and Sanitization Libraries (Make sure to install: npm install marked dompurify)
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { t } from '@/utils/i18n'; // 修改为你的自定义i18n工具路径
export default {
  name: "AnalysisPage",
  // 4. Register imported icons for use in the template
  components: {
    UploadFilled, Picture, Delete, Setting, ArrowUp, ArrowDown,
    CopyDocument, Download, InfoFilled, Loading, EditPen // Register all used icons
  },
  setup() {
    // --- Reactive State ---
    const authStore = useAuthStore();
    const imageFile = ref(null);
    const imageUrl = ref('');
    const result = ref(null); // Stores the API response { vision_result, rag_result, final_result, processing_time }
    const loading = ref(false); // Controls loading state for analysis
    const settings = ref({ // Default analysis settings
      temperature: 1.0,
      min_p: 0.1,
      max_tokens: 1024,
      top_k: 10,
      instruction: t('analysis.defaultInstruction')
    });
    const showSettings = ref(false); // Controls visibility of advanced settings
    const progress = ref(0); // Analysis progress percentage
    const progressInterval = ref(null); // Interval timer for progress simulation
    const isDragOver = ref(false); // Visual state for drag-and-drop area
    const fileInputRef = ref(null); // Template ref for the hidden file input

    // --- Computed Properties ---

    // Safely renders Markdown string to sanitized HTML
    const renderMarkdown = (markdownString) => {
      if (!markdownString) {
        return `<span style="color: var(--el-text-color-secondary); font-style: italic;">${t('analysis.noContent')}</span>`;
      }
      try {
        // Configure marked (optional, defaults are often okay)
        const markedOptions = {
          gfm: true,         // Enable GitHub Flavored Markdown
          breaks: true,      // Convert single line breaks to <br>
          mangle: false,     // Keep email addresses as is
          headerIds: false,  // Don't add IDs to headers
        };
        // 1. Parse Markdown to HTML
        const rawHtml = marked.parse(markdownString, markedOptions);
        // 2. Sanitize HTML to prevent XSS attacks
        const cleanHtml = DOMPurify.sanitize(rawHtml);
        return cleanHtml;
      } catch (error) {
        console.error("Markdown rendering error:", error);
        return `<p style="color: var(--el-color-danger);">${t('analysis.markdownRenderError')}</p>`;
      }
    };

    // Computed properties to get rendered HTML for each result part
    const renderedVisionResult = computed(() => renderMarkdown(result.value?.vision_result));
    const renderedRagResult = computed(() => renderMarkdown(result.value?.rag_result));
    const renderedFinalResult = computed(() => renderMarkdown(result.value?.final_result));

    // Dynamic text displayed during loading based on progress
    const loadingText = computed(() => {
      const p = progress.value;
      if (p < 30) return t('analysis.loading.uploading');
      if (p < 60) return t('analysis.loading.analyzing');
      if (p < 90) return t('analysis.loading.retrieving');
      if (p < 100) return t('analysis.loading.generating');
      return t('analysis.loading.completed');
    });

    // --- Methods ---

    // Fetches user-specific settings from the backend
    const fetchSettings = async () => {
      if (!authStore.token) {
        console.log('fetchSettings: No token found, using default settings.');
        return; // Silently use defaults if not logged in
      }
      console.log('Fetching settings...');
      try {
        const response = await axios.get('/api/defects/settings', {
          headers: { 'Authorization': authStore.token }
        });
        if (response.data) {
          settings.value = { ...settings.value, ...response.data }; // Merge fetched settings with defaults
          console.log('Settings loaded successfully.');
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
        if (error.response?.status === 401) {
          // Handle expired token - maybe notify user without blocking default settings usage
          ElNotification({
            title: t('analysis.notifications.authExpired.title'),
            message: t('analysis.notifications.authExpired.message'),
            type: 'warning',
            duration: 4000
          });
          authStore.logout();
        } else {
          // Notify about other errors but still proceed with defaults
          ElNotification({
            title: t('analysis.notifications.settingsLoadFailed.title'),
            message: t('analysis.notifications.settingsLoadFailed.message'),
            type: 'warning'
          });
        }
      }
    };

    // Lifecycle hook: Fetch settings when the component is mounted
    onMounted(fetchSettings);

    // Programmatically clicks the hidden file input
    const triggerFileInput = () => {
      if (fileInputRef.value) {
        fileInputRef.value.click();
      }
    };

    // Handles file selection via the input element
    const handleFileChange = (event) => {
      const file = event.target?.files?.[0];
      if (file && file.type.startsWith('image/')) {
        processFile(file);
      } else if (file) {
        ElMessage.warning(t('analysis.messages.invalidImage'));
      }
      // Reset input value to allow selecting the same file again if needed
      if (event.target) {
        event.target.value = '';
      }
    };

    // Handles file drop event
    const handleDrop = (event) => {
      event.preventDefault();
      isDragOver.value = false; // Reset drag state
      const file = event.dataTransfer?.files?.[0];
      if (file && file.type.startsWith('image/')) {
        processFile(file);
      } else if (file) {
        ElMessage.warning(t('analysis.messages.invalidDraggedFile'));
      }
    };

    // Common logic to process a selected/dropped image file
    const processFile = (file) => {
      imageFile.value = file;
      // Revoke the previous object URL to prevent memory leaks
      if (imageUrl.value) {
        URL.revokeObjectURL(imageUrl.value);
      }
      imageUrl.value = URL.createObjectURL(file); // Create a URL for preview
      result.value = null; // Clear previous results
      showSettings.value = false; // Optionally hide settings on new image
      console.log('Image selected:', file.name);
    }

    // Removes the currently selected image
    const removeImage = () => {
      if (imageUrl.value) {
        URL.revokeObjectURL(imageUrl.value); // Clean up
      }
      imageFile.value = null;
      imageUrl.value = '';
      result.value = null; // Clear results as well
      console.log('Image removed.');
    };

    // Toggles the visibility of the advanced settings panel
    const toggleSettings = () => {
      showSettings.value = !showSettings.value;
    };

    // Starts the simulated progress bar animation
    const startProgress = () => {
      progress.value = 0;
      clearInterval(progressInterval.value); // Clear any existing interval
      progressInterval.value = setInterval(() => {
        if (progress.value < 95) {
          // Simulate progress, slowing down towards the end
          const increment = Math.max(0.5, (95 - progress.value) / 20);
          progress.value = Math.min(95, progress.value + increment);
        } else {
          // Stop interval near 95% to wait for actual completion
          clearInterval(progressInterval.value);
        }
      }, 300); // Update interval
    };

    // Stops the progress bar animation and sets final state
    const stopProgress = (isSuccess = true) => {
      clearInterval(progressInterval.value);
      // Set to 100% on success, otherwise leave as is or reset (optional)
      progress.value = isSuccess ? 100 : progress.value;
    };

    // --- Main Analysis Logic ---
    const analyzeImage = async () => {
      if (!imageFile.value) {
        ElMessage.warning(t('analysis.messages.selectImage'));
        return;
      }
      if (!authStore.token) {
        ElNotification({
          title: t('analysis.notifications.loginRequired.title'),
          message: t('analysis.notifications.loginRequired.message'),
          type: 'warning'
        });
        return;
      }

      loading.value = true;
      result.value = null; // Clear previous results
      startProgress(); // Start progress simulation

      // Prepare form data for API request
      const formData = new FormData();
      formData.append('file', imageFile.value);
      formData.append('settings_json', JSON.stringify(settings.value));

      console.log('Sending analysis request...');

      try {
        const response = await axios.post('/api/defects/analyze', formData, {
          headers: {
            'Authorization': authStore.token,
            'Content-Type': 'multipart/form-data' // Axios usually sets this correctly with FormData
          }
        });

        result.value = response.data; // Store the successful result
        stopProgress(true); // Mark progress as complete (success)
        await nextTick(); // Wait for DOM update before showing success message
        ElNotification({
          title: t('analysis.notifications.analysisComplete.title'),
          message: t('analysis.notifications.analysisComplete.message'),
          type: 'success'
        });
        console.log('Analysis successful:', result.value);

      } catch (error) {
        console.error('Analysis failed:', error);
        stopProgress(false); // Stop progress (error state)
        result.value = null; // Ensure no partial results are shown

        // Provide detailed error feedback to the user
        let message = t('analysis.notifications.analysisFailed.defaultMessage');
        if (error.response) { // Request made and server responded
          if (error.response.status === 401) {
            message = t('analysis.notifications.analysisFailed.authError');
            // Consider actions like redirecting to login page or showing a login modal
          } else if (error.response.data?.detail) {
            // Use specific error detail from backend if available
            message = `${t('analysis.notifications.analysisFailed.prefix')} ${error.response.data.detail}`;
          } else {
            // Generic HTTP error
            message = `${t('analysis.notifications.analysisFailed.httpError')} (${error.response.status})`;
          }
        } else if (error.request) { // Request was made but no response received
          message = t('analysis.notifications.analysisFailed.connectionError');
        } // else: Something else happened in setting up the request

        ElNotification({
          title: t('analysis.notifications.analysisFailed.title'),
          message: message,
          type: 'error',
          duration: 6000 // Longer duration for error messages
        });
      } finally {
        loading.value = false; // Ensure loading state is reset
        // Make sure progress bar visually hits 100% on success, even if API call was very fast
        if (progress.value < 100 && result.value) {
          setTimeout(() => {
            // Check loading status again in case another action started
            if (!loading.value && progress.value < 100) progress.value = 100;
          }, 150); // Small delay
        }
      }
    };

    // --- Utility Methods ---

    // Copies the raw Markdown results to the clipboard
    const copyResult = () => {
      if (!result.value) {
        ElMessage.warning(t('analysis.messages.noResultToCopy'));
        return;
      }
      // Construct text with raw Markdown content
      const textToCopy = `
${t('analysis.export.title')} (${new Date().toLocaleString()}):
=======================================

${t('analysis.export.visionSection')}
------------------------------
${result.value.vision_result?.trim() || t('analysis.export.noContent')}

${t('analysis.export.ragSection')}
------------------------------
${result.value.rag_result?.trim() || t('analysis.export.noContent')}

${t('analysis.export.finalSection')}
------------------------------
${result.value.final_result?.trim() || t('analysis.export.noContent')}

(${t('analysis.export.processingTime')}: ${result.value.processing_time ? result.value.processing_time.toFixed(2) + t('analysis.export.seconds') : 'N/A'})
      `.trim().replace(/\n{3,}/g, '\n\n'); // Clean up extra blank lines

      navigator.clipboard.writeText(textToCopy)
        .then(() => {
          ElMessage.success(t('analysis.messages.copySuccess'));
        })
        .catch((err) => {
          console.error('Clipboard copy failed:', err);
          ElMessage.error(t('analysis.messages.copyFailed'));
        });
    };

    // Exports the raw Markdown results as a .md file
    const exportResult = () => {
      if (!result.value) {
        ElMessage.warning(t('analysis.messages.noResultToExport'));
        return;
      }
      const timestamp = new Date();
      // Generate a safe filename, e.g., YYYYMMDDHHMMSS format
      const formattedTime = timestamp.toISOString().slice(0, 19).replace(/[-:T]/g, '');
      const filename = `${t('analysis.export.filename')}-${formattedTime}.md`;

      // Construct the Markdown file content
      const markdownContent = `
# ${t('analysis.export.reportTitle')}

## ${t('analysis.export.basicInfo')}
- ${t('analysis.export.analysisTime')}: ${timestamp.toLocaleString()}
- ${t('analysis.export.imageFile')}: ${imageFile.value?.name || 'N/A'}
- ${t('analysis.export.processingTime')}: ${result.value.processing_time ? result.value.processing_time.toFixed(2) + t('analysis.export.seconds') : 'N/A'}

---

## ${t('analysis.export.visionSectionTitle')}
\`\`\`markdown
${result.value.vision_result?.trim() || t('analysis.export.noContent')}
\`\`\`

---

## ${t('analysis.export.ragSectionTitle')}
\`\`\`markdown
${result.value.rag_result?.trim() || t('analysis.export.noContent')}
\`\`\`

---

## ${t('analysis.export.finalSectionTitle')}
${result.value.final_result?.trim() || t('analysis.export.noContent')}

---
*${t('analysis.export.footer')} ${timestamp.toISOString()}*
      `.trim().replace(/\n{3,}/g, '\n\n'); // Clean up extra blank lines

      // Create a Blob and download link
      const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a); // Append link to body
      a.click(); // Programmatically click the link to trigger download
      document.body.removeChild(a); // Remove the link
      URL.revokeObjectURL(url); // Clean up the object URL

      ElMessage.success(t('analysis.messages.exportSuccess'));
    };

    // --- Expose state and methods to the template ---
    return {
      t,
      // State
      authStore, // May be used for displaying user info etc.
      imageFile, imageUrl, result, loading, settings, showSettings,
      progress, isDragOver, fileInputRef,
      // Computed
      loadingText, renderedVisionResult, renderedRagResult, renderedFinalResult,
      // Methods
      handleFileChange, handleDrop, handleDragOver: (event) => { event.preventDefault(); isDragOver.value = true; },
      handleDragLeave: () => { isDragOver.value = false; },
      removeImage, toggleSettings, analyzeImage, copyResult, exportResult, triggerFileInput,
      // Icons are implicitly available via the 'components' registration
    };
  }
};
</script>

<template>
  <div class="analysis-page">
    <div class="page-header">
       <h1>{{ $t('analysis.pageTitle') }}</h1>
       <p class="page-description">{{ $t('analysis.pageDescription') }}</p>
    </div>

    <el-row :gutter="24">
       <el-col :xs="24" :sm="24" :md="12" :lg="10" :xl="9">
          <div class="upload-settings-section">
             <el-card class="box-card image-uploader-card">
                 <template #header>
                    <div class="card-header"><span>{{ $t('analysis.upload.headerTitle') }}</span></div>
                 </template>
                 <div class="upload-area"
                      :class="{ 'is-dragover': isDragOver }"
                      @click="triggerFileInput"
                      @dragover.prevent="isDragOver = true"
                      @dragleave.prevent="isDragOver = false"
                      @drop="handleDrop">
                    <input ref="fileInputRef"
                           type="file"
                           accept="image/png, image/jpeg, image/gif, image/webp"
                           style="display: none"
                           @change="handleFileChange"/>
                    <template v-if="!imageUrl">
                       <el-icon class="upload-icon" :size="60"><UploadFilled /></el-icon>
                       <div class="upload-text">{{ $t('analysis.upload.dragText') }} <el-button type="primary" link>{{ $t('analysis.upload.browseButton') }}</el-button></div>
                       <div class="upload-hint">{{ $t('analysis.upload.formatHint') }}</div>
                    </template>
                    <div v-else class="image-preview">
                       <el-image
                          style="width: 100%; height: 250px; border-radius: 4px;"
                          :src="imageUrl"
                          fit="contain"
                          :alt="$t('analysis.upload.previewAlt')"
                          lazy>
                           <template #placeholder><div class="image-slot">{{ $t('analysis.upload.loading') }}</div></template>
                           <template #error><div class="image-slot"><el-icon><Picture /></el-icon> {{ $t('analysis.upload.loadError') }}</div></template>
                       </el-image>
                       <el-button
                          class="remove-image-btn"
                          type="danger"
                          :icon="Delete"
                          circle
                          plain
                          @click.stop="removeImage"
                          :title="$t('analysis.upload.removeTitle')"/>
                    </div>
                 </div>
             </el-card>

             <div class="action-buttons" v-if="imageUrl">
                <el-space wrap size="large">
                   <el-button
                      type="primary"
                      @click="analyzeImage"
                      :loading="loading"
                      :disabled="loading"
                      size="large">
                      <template #loading><el-icon class="is-loading" :size="16"><Loading /></el-icon><span>{{ $t('analysis.buttons.analyzing') }}</span></template>
                      <span v-if="!loading">{{ $t('analysis.buttons.analyze') }}</span>
                   </el-button>
                   <el-button @click="toggleSettings" :disabled="loading" size="large">
                      <el-icon><Setting /></el-icon>
                      <span>{{ $t('analysis.buttons.settings') }}</span>
                      <el-icon><component :is="showSettings ? ArrowUp : ArrowDown" /></el-icon>
                   </el-button>
                </el-space>
             </div>

              <el-collapse-transition>
                <div v-show="showSettings && imageUrl">
                   <el-card class="settings-card" shadow="never">
                      <template #header>
                         <div class="card-header">
                            <span>{{ $t('analysis.settings.headerTitle') }}</span>
                            <el-tooltip :content="$t('analysis.settings.headerTooltip')" placement="top">
                               <el-icon><InfoFilled /></el-icon>
                            </el-tooltip>
                         </div>
                      </template>
                      <el-form label-position="top" label-width="auto">
                         <el-form-item>
                            <template #label>
                               <span>{{ $t('analysis.settings.temperature.label') }}</span>
                              <el-tooltip :content="$t('analysis.settings.temperature.tooltip')" placement="top-start"><el-icon><InfoFilled/></el-icon></el-tooltip></template>
                            <el-slider v-model="settings.temperature" :min="0" :max="2" :step="0.1" show-input :disabled="loading"/>
                         </el-form-item>
                         <el-form-item>
                            <template #label>
                               <span>{{ $t('analysis.settings.minP.label') }}</span>
                              <el-tooltip :content="$t('analysis.settings.minP.tooltip')" placement="top-start"><el-icon><InfoFilled/></el-icon></el-tooltip></template>
                            <el-slider v-model="settings.min_p" :min="0" :max="1" :step="0.01" show-input :disabled="loading"/>
                         </el-form-item>
                         <el-form-item>
                            <template #label>
                               <span>{{ $t('analysis.settings.maxTokens.label') }}</span>
                               <el-tooltip :content="$t('analysis.settings.maxTokens.tooltip')" placement="top-start"><el-icon><InfoFilled/></el-icon></el-tooltip></template>
                            <el-slider v-model="settings.max_tokens" :min="256" :max="4096" :step="128" show-input :disabled="loading"/>
                         </el-form-item>
                         <el-form-item>
                            <template #label>
                               <span>{{ $t('analysis.settings.topK.label') }}</span>
                               <el-tooltip :content="$t('analysis.settings.topK.tooltip')" placement="top-start"><el-icon><InfoFilled/></el-icon></el-tooltip></template>
                            <el-slider v-model="settings.top_k" :min="1" :max="40" :step="1" show-input :disabled="loading"/>
                         </el-form-item>
                         <el-form-item>
                            <template #label>
                               <span>{{ $t('analysis.settings.instruction.label') }}</span>
                               <el-tooltip :content="$t('analysis.settings.instruction.tooltip')" placement="top-start"><el-icon><InfoFilled/></el-icon></el-tooltip></template>
                            <el-input
                               v-model="settings.instruction"
                               type="textarea"
                               :rows="5"
                               :placeholder="$t('analysis.settings.instruction.placeholder')"
                               :disabled="loading"/>
                         </el-form-item>
                      </el-form>
                   </el-card>
                </div>
             </el-collapse-transition>
          </div>
       </el-col>

       <el-col :xs="24" :sm="24" :md="12" :lg="14" :xl="15">
          <div class="analysis-result-section">
             <el-card v-if="loading" class="box-card loading-card" shadow="always">
                 <template #header><div class="card-header"><span>{{ $t('analysis.results.loading.title') }}</span></div></template>
                 <div class="loading-container">
                    <el-progress
                       type="dashboard"
                       :percentage="progress"
                       :stroke-width="10"
                       :width="180"
                       :color="[ { color: '#f56c6c', percentage: 30 }, { color: '#e6a23c', percentage: 60 }, { color: '#5cb87a', percentage: 90 }, { color: '#67c23a', percentage: 100 } ]">
                       <template #default="{ percentage }">
                          <span class="percentage-value">{{ Math.round(percentage) }}%</span>
                       </template>
                    </el-progress>
                    <div class="loading-text">{{ loadingText }}</div>
                 </div>
              </el-card>

             <el-card v-else-if="result" class="box-card result-card" shadow="always">
                 <template #header>
                   <div class="card-header">
                     <span>{{ $t('analysis.results.header') }}</span>
                     <el-space size="small">
                       <el-button type="primary" link :icon="CopyDocument" @click="copyResult" :title="$t('analysis.results.copyTooltip')">{{ $t('analysis.results.copyButton') }}</el-button>
                       <el-button type="primary" link :icon="Download" @click="exportResult" :title="$t('analysis.results.exportTooltip')">{{ $t('analysis.results.exportButton') }}</el-button>
                     </el-space>
                   </div>
                 </template>
                 <div class="result-container">
                   <div class="result-section">
                     <h3><el-icon><Picture /></el-icon> {{ $t('analysis.results.visionTitle') }}</h3>
                     <div class="result-content markdown-body" v-html="renderedVisionResult"></div>
                   </div>
                   <el-divider />
                   <div class="result-section">
                     <h3><el-icon><InfoFilled /></el-icon> {{ $t('analysis.results.ragTitle') }}</h3>
                     <div class="result-content markdown-body" v-html="renderedRagResult"></div>
                   </div>
                   <el-divider />
                   <div class="result-section">
                     <h3><el-icon><EditPen /></el-icon> {{ $t('analysis.results.finalTitle') }}</h3>
                     <div class="final-result markdown-body" v-html="renderedFinalResult"></div>
                   </div>
                   <div class="result-footer" v-if="result.processing_time != null">
                      <el-tag type="info" size="small" effect="plain" round>
                         {{ $t('analysis.results.processingTime') }}: {{ result.processing_time.toFixed(2) }} {{ $t('analysis.results.seconds') }}
                      </el-tag>
                   </div>
                 </div>
             </el-card>

             <el-card v-else class="box-card no-result-card" shadow="never">
                 <el-empty :description="$t('analysis.results.empty.description')" :image-size="150">
                    <template #image>
                       <el-icon :size="100" style="color: var(--el-text-color-secondary);">
                          <InfoFilled />
                       </el-icon>
                    </template>
                    <p style="color: var(--el-text-color-secondary);">{{ $t('analysis.results.empty.hint') }}</p>
                 </el-empty>
              </el-card>
          </div>
       </el-col>
    </el-row>
  </div>
</template>

<style scoped>
/* --- Basic Page & Card Styles --- */
:root { /* CSS Variables for theming */
  --card-header-bg: #f8f9fa;
  --final-result-bg: #eaf5ff; /* Light blue background for final summary */
  --final-result-border: #a0cfff; /* Border color matching the background */
  --upload-border-color: #dcdfe6; /* Default border color for upload area */
  --upload-hover-border-color: var(--el-color-primary); /* Border color on hover */
  --upload-drag-bg: rgba(64, 158, 255, 0.05); /* Background tint during dragover */
  --code-bg: #f0f0f0; /* Background for inline code and code blocks */
  --blockquote-border: #dfe2e5; /* Left border color for blockquotes */
}

.analysis-page {
  padding: 24px;
  background-color: var(--el-bg-color-page); /* Use Element Plus page background */
  min-height: calc(100vh - 84px); /* Adjust based on your app's header/nav height */
  box-sizing: border-box;
}

.page-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--el-border-color-light);
}

h1 {
  font-size: 28px;
  color: var(--el-text-color-primary);
  margin: 0 0 8px 0;
  font-weight: 600;
}

.page-description {
  color: var(--el-text-color-secondary);
  font-size: 15px;
  line-height: 1.6;
}

.box-card {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
  font-size: 16px;
  color: var(--el-text-color-regular);
}
.card-header .el-icon { /* Style icons in headers */
   color: var(--el-text-color-secondary);
   margin-left: 5px;
}

/* Style Element Plus card headers */
:deep(.el-card__header) {
   background-color: var(--card-header-bg);
   padding: 12px 20px;
   border-bottom: 1px solid var(--el-border-color-lighter);
}

.upload-settings-section, .analysis-result-section {
    padding-top: 10px; /* Add slight top padding */
}

/* --- Upload Area Styles --- */
.image-uploader-card {
   transition: box-shadow 0.3s ease;
}
.image-uploader-card:hover {
    box-shadow: var(--el-box-shadow-light); /* Subtle shadow on hover */
}

.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  border: 2px dashed var(--upload-border-color);
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.3s, background-color 0.3s;
  min-height: 280px;
  text-align: center;
  background-color: #fff; /* Ensure white background */
}
.upload-area.is-dragover { /* Style when dragging file over */
  border-color: var(--upload-hover-border-color);
  background-color: var(--upload-drag-bg);
}
.upload-area:hover { /* Style on mouse hover */
    border-color: var(--upload-hover-border-color);
}

.upload-icon { /* Icon in empty upload state */
  color: var(--el-text-color-placeholder);
  margin-bottom: 16px;
  transition: color 0.3s;
}
.upload-area:hover .upload-icon { /* Change icon color on hover */
    color: var(--el-color-primary);
}

.upload-text {
  margin: 10px 0;
  color: var(--el-text-color-regular);
  line-height: 1.5;
}
.upload-text .el-button { /* Style the "click select" button */
    margin-left: 5px;
    font-weight: 500;
}

.upload-hint {
  color: var(--el-text-color-secondary);
  font-size: 13px;
  margin-top: 8px;
}

.image-preview { /* Container for the image preview */
  position: relative;
  width: 100%;
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-slot { /* Placeholder/Error content for el-image */
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  font-size: 14px;
}
.image-slot .el-icon {
  font-size: 30px;
  margin-right: 8px;
}

.remove-image-btn { /* Position and style the remove button */
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10; /* Ensure it's above the image */
  background-color: rgba(255, 255, 255, 0.7); /* Semi-transparent background */
  border: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.remove-image-btn:hover {
    background-color: rgba(255, 255, 255, 0.9);
    color: var(--el-color-danger); /* Optional: change icon color on hover */
}

/* --- Action Buttons --- */
.action-buttons {
  margin: 20px 0; /* Use margin for spacing around buttons */
  display: flex;
  justify-content: center;
  flex-wrap: wrap; /* Allow buttons to wrap on smaller screens */
  gap: 15px; /* Consistent gap between buttons */
}
.action-buttons .el-button .el-icon {
   margin-right: 6px; /* Space between icon and text */
}
/* Style icon appearing after text (e.g., dropdown arrow) */
.action-buttons .el-button > .el-icon:last-child:not(:first-child) {
    margin-left: 6px;
    margin-right: 0;
}

/* --- Settings Panel --- */
.settings-card {
  margin-top: 20px;
  border: 1px dashed var(--el-border-color); /* Use dashed border */
  background-color: #fafcff; /* Slightly different background */
}
.settings-card :deep(.el-card__header) { /* Style settings card header */
   background-color: transparent;
   border-bottom: 1px dashed var(--el-border-color);
}
.settings-card .el-form-item {
  margin-bottom: 18px; /* Spacing between form items */
}
/* Align label text and tooltip icon */
.settings-card .el-form-item :deep(.el-form-item__label) {
    display: flex;
    align-items: center;
    gap: 6px;
    line-height: normal; /* Reset line-height for flex alignment */
}
/* Style the tooltip icon within the label */
.settings-card .el-form-item :deep(.el-form-item__label .el-icon) {
    color: var(--el-text-color-secondary);
    cursor: help; /* Indicate it's interactive */
    font-size: 14px; /* Adjust icon size if needed */
}

/* --- Loading & Result Area --- */
.loading-card, .result-card, .no-result-card {
    min-height: 400px; /* Ensure cards have a minimum height */
    display: flex; /* Use flex to manage content height */
    flex-direction: column;
}
.loading-card :deep(.el-card__body),
.result-card :deep(.el-card__body),
.no-result-card :deep(.el-card__body) {
    flex-grow: 1; /* Allow card body to fill height */
    display: flex;
    flex-direction: column;
}

.loading-container { /* Center the loading progress */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  flex-grow: 1; /* Fill available space */
}
.loading-text { /* Text below progress bar */
  margin-top: 25px;
  color: var(--el-text-color-secondary);
  font-size: 16px;
}
.percentage-value { /* Percentage text inside progress bar */
    font-size: 28px;
    color: var(--el-text-color-primary);
    display: block;
    margin-top: 10px; /* Adjust vertical position */
}

.result-container { /* Padding inside the result card body */
  padding: 10px 5px;
  flex-grow: 1; /* Allow content to fill space */
}
.result-section {
  margin-bottom: 20px; /* Space between result sections */
}
.result-section h3 { /* Styling for section headers */
  font-size: 17px;
  color: var(--el-text-color-primary);
  margin-bottom: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}
.result-section h3 .el-icon { /* Color for icons in headers */
  color: var(--el-color-primary);
}

.result-footer { /* Container for processing time tag */
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  padding-right: 5px;
}

.no-result-card :deep(.el-empty) { /* Ensure empty state fills card */
    flex-grow: 1;
    padding: 20px 0; /* Adjust padding if needed */
}
.no-result-card :deep(.el-empty__description p) {
    color: var(--el-text-color-secondary);
    font-size: 16px;
}

/* --- Markdown Content Styling --- */
/* Base styles for the div containing v-html markdown */
.result-content.markdown-body,
.final-result.markdown-body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"; /* Standard font stack */
  font-size: 15px;
  line-height: 1.7; /* Improve readability */
  color: var(--el-text-color-regular);
  word-wrap: break-word; /* Ensure long words wrap */
}

/* Remove default background/padding from the general .result-content div */
.result-content.markdown-body {
  background-color: transparent;
  border: none;
  padding: 0;
  max-height: none;
  overflow-y: visible;
  overflow-x: visible; /* Horizontal scroll handled by <pre> if needed */
}

/* Style specific Markdown elements using :deep() to penetrate scope */
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4),
.markdown-body :deep(h5),
.markdown-body :deep(h6) {
  margin-top: 1.5em; /* More space above headers */
  margin-bottom: 0.8em;
  font-weight: 600;
  line-height: 1.3;
  color: var(--el-text-color-primary);
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--el-border-color-lighter); /* Subtle separator */
}
.markdown-body :deep(h1:first-child), /* Remove extra top margin if first element */
.markdown-body :deep(h2:first-child),
.markdown-body :deep(h3:first-child),
.markdown-body :deep(h4:first-child),
.markdown-body :deep(h5:first-child),
.markdown-body :deep(h6:first-child) {
    margin-top: 0;
}
.markdown-body :deep(h1) { font-size: 2em; }
.markdown-body :deep(h2) { font-size: 1.6em; }
.markdown-body :deep(h3) { font-size: 1.3em; }
.markdown-body :deep(h4) { font-size: 1.1em; }
.markdown-body :deep(h5) { font-size: 1em; }
.markdown-body :deep(h6) { font-size: 0.9em; color: var(--el-text-color-secondary); }


.markdown-body :deep(p) {
  margin-top: 0;
  margin-bottom: 1em; /* Consistent paragraph spacing */
}

.markdown-body :deep(a) {
  color: var(--el-color-primary);
  text-decoration: none;
  font-weight: 500;
}
.markdown-body :deep(a:hover) {
  text-decoration: underline;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin-top: 0;
  margin-bottom: 1em;
  padding-left: 2em; /* Standard list indentation */
}
.markdown-body :deep(li) {
  margin-bottom: 0.4em; /* Space between list items */
}
.markdown-body :deep(li > p:last-child) { /* Reduce margin for paragraph as last element in list item */
    margin-bottom: 0;
}
.markdown-body :deep(ul ul), .markdown-body :deep(ol ol),
.markdown-body :deep(ul ol), .markdown-body :deep(ol ul) {
    margin-top: 0.4em; /* Space before nested lists */
    margin-bottom: 0.4em;
}

.markdown-body :deep(blockquote) {
  margin: 0 0 1em 0;
  padding: 0.5em 1em; /* Padding inside blockquote */
  color: var(--el-text-color-secondary);
  border-left: 0.25em solid var(--blockquote-border);
  background-color: var(--el-fill-color-light); /* Subtle background */
}
.markdown-body :deep(blockquote > :first-child) { margin-top: 0; }
.markdown-body :deep(blockquote > :last-child) { margin-bottom: 0; }

/* Inline code style */
.markdown-body :deep(code) {
  padding: 0.2em 0.4em;
  margin: 0 2px; /* Slight spacing around inline code */
  font-size: 85%;
  background-color: var(--code-bg);
  border-radius: 3px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace; /* Monospace font */
  color: var(--el-text-color-primary);
}
/* Code blocks (Markdown: ```code```) */
.markdown-body :deep(pre) {
  margin: 0 0 1em 0;
  padding: 16px;
  overflow: auto; /* Enable scrolling for long code blocks */
  font-size: 85%;
  line-height: 1.45;
  background-color: var(--code-bg);
  border: 1px solid var(--el-border-color-lighter); /* Subtle border */
  border-radius: 4px;
  word-wrap: normal; /* Prevent wrapping inside code blocks */
}
/* Reset styles for code elements inside pre */
.markdown-body :deep(pre code) {
  display: inline; /* Should fill the <pre> block */
  padding: 0;
  margin: 0;
  overflow: visible;
  line-height: inherit;
  word-wrap: normal;
  background-color: transparent;
  border: 0;
  font-size: 100%; /* Match pre's font size */
  color: inherit; /* Inherit color */
}

.markdown-body :deep(hr) { /* Horizontal rule */
    height: .25em;
    padding: 0;
    margin: 24px 0;
    background-color: var(--el-border-color);
    border: 0;
}

/* Table styles */
.markdown-body :deep(table) {
    display: block; /* Allow scrolling on wide tables */
    width: max-content; /* Ensure table takes needed width */
    max-width: 100%; /* Prevent overflow */
    overflow: auto; /* Add scrollbar if needed */
    border-spacing: 0;
    border-collapse: collapse;
    margin-bottom: 1em;
}
.markdown-body :deep(th),
.markdown-body :deep(td) {
    border: 1px solid var(--el-border-color-light);
    padding: 8px 12px;
    line-height: 1.5;
}
.markdown-body :deep(th) { /* Table header cells */
    font-weight: 600;
    background-color: var(--el-fill-color-lighter);
}
.markdown-body :deep(tr:nth-child(2n)) { /* Zebra striping for rows */
    background-color: var(--el-fill-color-lighter);
}

/* --- Specific Container Styles --- */
/* Keep the distinct background/border for the final result summary */
.final-result.markdown-body {
  background-color: var(--final-result-bg);
  padding: 18px 20px;
  border-radius: 4px;
  border-left: 5px solid var(--final-result-border);
}
/* Adjust margins for first/last elements directly inside final-result */
.final-result.markdown-body :deep(> *:first-child) {
    margin-top: 0;
}
.final-result.markdown-body :deep(> *:last-child) {
    margin-bottom: 0;
}


/* --- Responsive Adjustments --- */
@media (max-width: 768px) { /* Styles for tablets and smaller */
  .analysis-page { padding: 16px; }
  h1 { font-size: 24px; }
  .page-description { font-size: 14px; }
  .upload-area { min-height: 220px; }
  .image-preview { height: 200px; }
  .action-buttons .el-button { font-size: 13px; padding: 8px 15px; }
  .loading-container .el-progress--dashboard { width: 140px !important; height: 140px !important; } /* Reduce size of progress */
  .percentage-value { font-size: 22px; }
  .loading-text { font-size: 14px; }
   /* Slightly smaller font for Markdown content on mobile */
  .result-content.markdown-body, .final-result.markdown-body { font-size: 14px; line-height: 1.6; }
  /* Adjust Markdown header sizes */
  .markdown-body :deep(h1) { font-size: 1.8em; }
  .markdown-body :deep(h2) { font-size: 1.4em; }
  .markdown-body :deep(h3) { font-size: 1.2em; }
}

</style>