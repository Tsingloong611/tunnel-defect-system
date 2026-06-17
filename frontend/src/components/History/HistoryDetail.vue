<template>
  <div class="history-detail">
    <div class="detail-header">
      <div class="image-section">
        <el-image
          :src="record.image_path"
          :preview-src-list="[record.image_path]"
          fit="contain"
          style="max-height: 300px; max-width: 100%"
        ></el-image>
      </div>

      <div class="meta-section">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="ID">{{ record.id }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(record.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="处理时间">{{ record.processing_time.toFixed(2) }} 秒</el-descriptions-item>
          <el-descriptions-item label="标签">
            <el-tag v-for="tag in record.tags" :key="tag" size="small" style="margin-right: 5px">
              {{ tag }}
            </el-tag>
            <span v-if="!record.tags || record.tags.length === 0">无标签</span>
          </el-descriptions-item>
        </el-descriptions>

        <div class="actions">
          <el-button type="danger" @click="confirmDelete">删除记录</el-button>
          <el-button @click="exportReport">导出报告</el-button>
        </div>
      </div>
    </div>

    <el-divider></el-divider>

    <el-tabs v-model="activeTab">
      <el-tab-pane label="最终结果" name="final">
        <div class="final-result">{{ record.final_result }}</div>
      </el-tab-pane>

      <el-tab-pane label="视觉分析结果" name="vision">
        <pre class="result-content">{{ record.vision_result.text }}</pre>
      </el-tab-pane>

      <el-tab-pane label="RAG系统结果" name="rag">
        <pre class="result-content">{{ record.rag_result.text }}</pre>
      </el-tab-pane>

      <el-tab-pane label="分析设置" name="settings">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="Temperature">{{ record.settings.temperature || '默认' }}</el-descriptions-item>
          <el-descriptions-item label="最小概率阈值">{{ record.settings.min_p || '默认' }}</el-descriptions-item>
          <el-descriptions-item label="最大生成长度">{{ record.settings.max_tokens || '默认' }}</el-descriptions-item>
          <el-descriptions-item label="检索文档数量">{{ record.settings.top_k || '默认' }}</el-descriptions-item>
          <el-descriptions-item label="分析指令">
            <div style="white-space: pre-wrap">{{ record.settings.instruction || '默认' }}</div>
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { ref } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';

export default {
  name: 'HistoryDetail',
  props: {
    record: {
      type: Object,
      required: true
    }
  },
  emits: ['delete', 'reanalyze'],
  setup(props, { emit }) {
    const activeTab = ref('final');

    // Methods
    const formatDate = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleString();
    };

    const confirmDelete = () => {
      ElMessageBox.confirm(
        '确定要删除此记录吗？此操作不可撤销。',
        '确认删除',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        emit('delete', props.record.id);
      }).catch(() => {
        // User cancelled
      });
    };

    const reanalyze = () => {
      emit('reanalyze', props.record);
    };

    const exportReport = () => {
      const text = `
# 隧道缺陷分析报告

## 基本信息
- ID: ${props.record.id}
- 分析时间: ${formatDate(props.record.created_at)}
- 处理时间: ${props.record.processing_time.toFixed(2)}秒
${props.record.tags && props.record.tags.length > 0
  ? `- 标签: ${props.record.tags.join(', ')}`
  : '- 标签: 无'}

## 视觉模型分析
${props.record.vision_result.text}

## RAG系统补充分析
${props.record.rag_result.text}

## 总结结论
${props.record.final_result}

## 分析设置
- Temperature: ${props.record.settings.temperature || '默认'}
- 最小概率阈值: ${props.record.settings.min_p || '默认'}
- 最大生成长度: ${props.record.settings.max_tokens || '默认'}
- 检索文档数量: ${props.record.settings.top_k || '默认'}
- 分析指令: ${props.record.settings.instruction || '默认'}
      `.trim();

      const blob = new Blob([text], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `隧道缺陷分析报告_${props.record.id}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      ElMessage.success('报告已导出');
    };

    return {
      activeTab,
      formatDate,
      confirmDelete,
      reanalyze,
      exportReport
    };
  }
}
</script>

<style scoped>
.history-detail {
  padding: 20px;
}

.detail-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.image-section {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
  border-radius: 4px;
  padding: 10px;
}

.meta-section {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.final-result {
  background-color: #ecf5ff;
  padding: 15px;
  border-radius: 4px;
  border-left: 5px solid #409EFF;
  white-space: pre-wrap;
}

.result-content {
  background-color: #f7f7f7;
  padding: 15px;
  border-radius: 4px;
  white-space: pre-wrap;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  overflow-x: auto;
}
</style>
```

## Page Components (Analysis Page)

```vue
<template>
  <div class="analysis-page">
    <h1 class="page-title">隧道缺陷分析</h1>

    <el-row :gutter="20">
      <el-col :span="24">
        <ImageUploader @analysis-complete="handleAnalysisComplete" />
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="24">
        <AnalysisResult :result="result" :loading="loading" />
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useDefectsStore } from '../store/defects';
import ImageUploader from '../components/DefectAnalysis/ImageUploader.vue';
import AnalysisResult from '../components/DefectAnalysis/AnalysisResult.vue';

export default {
  name: 'AnalysisPage',
  components: {
    ImageUploader,
    AnalysisResult
  },
  setup() {
    const route = useRoute();
    const defectsStore = useDefectsStore();

    const result = ref(null);
    const loading = computed(() => defectsStore.loading);

    // Methods
    const handleAnalysisComplete = (analysisResult) => {
      result.value = analysisResult;
    };

    // Check if we need to load a specific record (for re-analysis)
    onMounted(async () => {
      const recordId = route.params.recordId;
      if (recordId) {
        try {
          const record = await defectsStore.getHistoryDetail(recordId);
          // Populate result with the existing analysis
          result.value = {
            id: record.id,
            vision_result: record.vision_result.text,
            rag_result: record.rag_result.text,
            final_result: record.final_result,
            processing_time: record.processing_time
          };
        } catch (error) {
          console.error('Failed to load record:', error);
        }
      }
    });

    return {
      result,
      loading,
      handleAnalysisComplete
    };
  }
}
</script>

<style scoped>
.analysis-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 30px;
  font-size: 24px;
  color: #303133;
  text-align: center;
}
</style>