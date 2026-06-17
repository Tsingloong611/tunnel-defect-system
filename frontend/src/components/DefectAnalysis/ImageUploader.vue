<template>
  <div class="image-uploader">
    <el-card class="upload-card">
      <div
        class="upload-area"
        :class="{ 'is-dragover': isDragover }"
        @dragover.prevent="onDragover"
        @dragleave.prevent="onDragleave"
        @drop.prevent="onDrop"
      >
        <template v-if="!imageUrl">
          <i class="el-icon-upload upload-icon"></i>
          <div class="upload-text">
            <span>将隧道缺陷图片拖到此处</span>
            <span class="or-text">或</span>
            <el-button type="primary" size="small" @click="triggerFileInput">选择图片</el-button>
          </div>
          <div class="upload-hint">支持 JPG、PNG 格式，大小建议 &lt; 5MB</div>
        </template>

        <div v-else class="image-preview">
          <img :src="imageUrl" alt="预览图" class="preview-image" />
          <el-button
            class="remove-btn"
            type="danger"
            icon="el-icon-delete"
            circle
            @click="removeImage"
          />
        </div>
      </div>

      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        style="display: none"
        @change="onFileChange"
      />
    </el-card>

    <div class="upload-actions" v-if="imageUrl">
      <el-button type="primary" @click="analyzeImage" :loading="loading">
        开始分析
      </el-button>
      <el-button @click="toggleSettings">
        高级设置
        <i :class="showSettings ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
      </el-button>
    </div>

    <el-collapse-transition>
      <div v-show="showSettings && imageUrl">
        <AnalysisSettings
          ref="settings"
          :default-settings="defaultSettings"
          @update:settings="updateSettings"
        />
      </div>
    </el-collapse-transition>
  </div>
</template>


<script>
import { ref, reactive, computed } from 'vue';
import AnalysisSettings from './AnalysisSettings.vue';
import { useDefectsStore } from '../../store/defects';

export default {
  name: 'ImageUploader',
  components: {
    AnalysisSettings
  },
  emits: ['analysis-complete'],
  setup(props, { emit }) {
    const defectsStore = useDefectsStore();
    const fileInput = ref(null);
    const imageFile = ref(null);
    const imageUrl = ref('');
    const isDragover = ref(false);
    const showSettings = ref(false);
    const loading = computed(() => defectsStore.loading);

    // Default settings from store or hardcoded defaults
    const defaultSettings = reactive({
      temperature: 1.0,
      min_p: 0.1,
      max_tokens: 1024,
      top_k: 10,
      instruction: "你是一位土木工程领域的专家，拥有丰富的一线公路隧道维护和运营经验。请根据以下图片，对隧道缺陷进行专业评估，指出缺陷类型、特征、位置及严重程度，给出专业意见。"
    });

    // Current settings that will be sent with the request
    const currentSettings = reactive({ ...defaultSettings });

    // Methods
    const triggerFileInput = () => {
      fileInput.value.click();
    };

    const onFileChange = (event) => {
      const file = event.target.files[0];
      if (file) {
        handleFile(file);
      }
    };

    const onDragover = (e) => {
      isDragover.value = true;
    };

    const onDragleave = (e) => {
      isDragover.value = false;
    };

    const onDrop = (e) => {
      isDragover.value = false;
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleFile(file);
      }
    };

    const handleFile = (file) => {
      imageFile.value = file;
      imageUrl.value = URL.createObjectURL(file);
    };

    const removeImage = () => {
      imageFile.value = null;
      imageUrl.value = '';
      if (fileInput.value) {
        fileInput.value.value = '';
      }
    };

    const toggleSettings = () => {
      showSettings.value = !showSettings.value;
    };

    const updateSettings = (newSettings) => {
      Object.assign(currentSettings, newSettings);
    };

    const analyzeImage = async () => {
      if (!imageFile.value) return;

      try {
        const result = await defectsStore.analyzeDefect({
          file: imageFile.value,
          settings: currentSettings
        });

        emit('analysis-complete', result);
      } catch (error) {
        console.error('Analysis failed:', error);
      }
    };

    return {
      fileInput,
      imageUrl,
      isDragover,
      showSettings,
      loading,
      defaultSettings,
      triggerFileInput,
      onFileChange,
      onDragover,
      onDragleave,
      onDrop,
      removeImage,
      toggleSettings,
      updateSettings,
      analyzeImage
    };
  }
}
</script>

<style scoped>
.image-uploader {
  margin: 24px 0;
}

.upload-card {
  border-radius: 8px;
  overflow: hidden;
}

.upload-area {
  padding: 40px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s;
  background-color: #fafafa;
  position: relative;
  min-height: 220px;
}

.upload-area.is-dragover {
  border-color: #409EFF;
  background-color: #f0faff;
}

.upload-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 10px;
}

.upload-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #606266;
}

.or-text {
  font-size: 13px;
  color: #909399;
  margin: 4px 0;
}

.upload-hint {
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
}

.image-preview {
  position: relative;
  text-align: center;
}

.preview-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.remove-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 10;
  background-color: white;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.12);
}

.upload-actions {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  gap: 12px;
}
</style>
