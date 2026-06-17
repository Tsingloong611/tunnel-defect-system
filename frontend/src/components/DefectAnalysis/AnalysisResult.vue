<template>
  <div class="analysis-result">
    <el-card v-if="loading">
      <div class="loading-container">
        <el-progress
          type="circle"
          :percentage="progress"
          :status="progress >= 100 ? 'success' : ''"
        />
        <div class="loading-text">{{ loadingText }}</div>
      </div>
    </el-card>

    <el-card v-else-if="result">
      <template #header>
        <div class="card-header">
          <span class="card-title">分析结果</span>
          <div class="card-actions">
            <el-button type="text" @click="copyResult">复制结果</el-button>
            <el-button type="text" @click="exportResult">导出报告</el-button>
          </div>
        </div>
      </template>

      <div class="result-container">
        <div class="result-section">
          <h3>视觉模型分析</h3>
          <pre class="result-content">{{ result.vision_result }}</pre>
        </div>

        <el-divider />

        <div class="result-section">
          <h3>RAG系统补充分析</h3>
          <pre class="result-content">{{ result.rag_result }}</pre>
        </div>

        <el-divider />

        <div class="result-section">
          <h3>总结结论</h3>
          <div class="final-result">{{ result.final_result }}</div>
        </div>

        <div class="result-footer">
          <el-tag size="small">处理时间: {{ result.processing_time.toFixed(2) }}秒</el-tag>
        </div>
      </div>
    </el-card>

    <el-card v-else class="no-result">
      <div class="empty-state">
        <i class="el-icon-information"></i>
        <p>请上传图片开始分析</p>
      </div>
    </el-card>
  </div>
</template>

<script>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';

export default {
  name: 'AnalysisResult',
  props: {
    result: Object,
    loading: Boolean
  },
  setup(props) {
    const progress = ref(0);
    const maxProgress = 95;
    let progressInterval = null;

    const loadingText = computed(() => {
      if (progress.value < 30) return '正在处理图片...';
      if (progress.value < 60) return '视觉模型分析中...';
      if (progress.value < 90) return 'RAG系统查询中...';
      return '即将完成...';
    });

    watch(() => props.loading, (isLoading) => {
      if (isLoading) {
        startProgress();
      } else {
        stopProgress();
        progress.value = 100;
      }
    });

    const startProgress = () => {
      progress.value = 0;
      clearInterval(progressInterval);
      progressInterval = setInterval(() => {
        if (progress.value < maxProgress) {
          const increment = Math.max(0.5, (maxProgress - progress.value) / 20);
          progress.value = Math.min(maxProgress, progress.value + increment);
        }
      }, 300);
    };

    const stopProgress = () => clearInterval(progressInterval);

    const copyResult = () => {
      if (!props.result) return;
      const text = `缺陷分析结果:\n--------------\n视觉模型分析:\n${props.result.vision_result}\n\nRAG系统补充分析:\n${props.result.rag_result}\n\n总结结论:\n${props.result.final_result}`;
      navigator.clipboard.writeText(text)
        .then(() => ElMessage.success('结果已复制到剪贴板'))
        .catch(() => ElMessage.error('复制失败，请手动复制'));
    };

    const exportResult = () => {
      if (!props.result) return;
      const text = `# 隧道缺陷分析报告\n\n## 基本信息\n- 分析时间: ${new Date().toLocaleString()}\n- 处理时间: ${props.result.processing_time.toFixed(2)}秒\n\n## 视觉模型分析\n${props.result.vision_result}\n\n## RAG系统补充分析\n${props.result.rag_result}\n\n## 总结结论\n${props.result.final_result}`;
      const blob = new Blob([text], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `隧道缺陷分析报告_${Date.now()}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      ElMessage.success('报告已导出');
    };

    onBeforeUnmount(() => stopProgress());

    return {
      progress,
      loadingText,
      copyResult,
      exportResult
    };
  }
};
</script>

<style scoped>
.analysis-result {
  margin: 20px 0;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}
.card-actions > .el-button {
  margin-left: 8px;
}
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
}
.loading-text {
  margin-top: 20px;
  color: #606266;
  font-size: 14px;
}
.result-container {
  padding: 10px;
}
.result-section {
  margin-bottom: 20px;
}
.result-content {
  background-color: #f9f9f9;
  padding: 12px 16px;
  border-radius: 4px;
  border-left: 4px solid #dcdfe6;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-x: auto;
}
.final-result {
  background-color: #f0f9eb;
  padding: 16px;
  border-radius: 6px;
  border-left: 5px solid #67C23A;
  color: #303133;
  font-size: 14px;
}
.result-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
.empty-state {
  padding: 40px;
  text-align: center;
  color: #909399;
}
.empty-state i {
  font-size: 48px;
  margin-bottom: 10px;
}
</style>