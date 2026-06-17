<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAuthStore } from '../store/auth';
import { t } from '@/utils/i18n'; // 导入国际化函数
import { marked } from 'marked';


export default {
  name: "History",
  setup() {
    const authStore = useAuthStore();
    const router = useRouter();

    // 状态
    const records = ref([]);
    const loading = ref(false);
    const searchQuery = ref('');
    const currentPage = ref(1);
    const pageSize = ref(10);
    const totalRecords = ref(0);
    const statsLoading = ref(false);
    const stats = ref(null);
    const activeTab = ref('final'); // 添加激活标签状态

    // 详情弹窗
    const detailDialogVisible = ref(false);
    const selectedRecord = ref(null);

    // 计算属性
    const filteredRecords = computed(() => {
      if (!searchQuery.value) {
        return records.value;
      }

      const query = searchQuery.value.toLowerCase();
      return records.value.filter(record => {
        return (
          record.id.toString().includes(query) ||
          (record.final_result && record.final_result.toLowerCase().includes(query))
        );
      });
    });
const renderMarkdown = (text) => {
  if (!text) return '';
  return marked.parse(text);
};

    // 获取历史记录
    const fetchRecords = async () => {
      loading.value = true;
      try {
        const token = authStore.token;
        if (!token) {
          ElMessage.error(t('history.errors.pleaseLogin'));
          return;
        }

        const skip = (currentPage.value - 1) * pageSize.value;
        const response = await axios.get('/api/history/', {
          params: {
            skip,
            limit: pageSize.value
          },
          headers: {
            'Authorization': token
          }
        });

        records.value = response.data;

        // 估算总记录数
        if (response.data.length === pageSize.value) {
          // 如果返回的记录等于页大小，假设还有更多记录
          totalRecords.value = Math.max(
            totalRecords.value,
            skip + pageSize.value + 1
          );
        } else if (response.data.length < pageSize.value && currentPage.value === 1) {
          // 如果是第一页且记录少于页面大小，设置为实际记录数
          totalRecords.value = response.data.length;
        } else if (response.data.length < pageSize.value) {
          // 如果是其他页且记录少于页面大小，设置为当前位置加上实际记录数
          totalRecords.value = skip + response.data.length;
        }

      } catch (error) {
        console.error(t('history.logs.fetchFailed'), error);

        if (error.response?.status === 401) {
          ElMessage.error(t('history.errors.sessionExpired'));
          authStore.logout();
        } else {
          ElMessage.error(t('history.errors.fetchFailed'));
        }
      } finally {
        loading.value = false;
      }
    };

    // 获取统计信息
    const fetchStats = async () => {
      statsLoading.value = true;
      try {
        const token = authStore.token;
        if (!token) return;

        const response = await axios.get('/api/history/stats', {
          headers: {
            'Authorization': token
          }
        });

        stats.value = response.data;
      } catch (error) {
        console.error(t('history.logs.statsFetchFailed'), error);
      } finally {
        statsLoading.value = false;
      }
    };

    // 获取记录详情
    const fetchRecordDetail = async (id) => {
      try {
        const token = authStore.token;
        if (!token) return null;

        const response = await axios.get(`/api/history/${id}`, {
          headers: {
            'Authorization': token
          }
        });

        return response.data;
      } catch (error) {
        console.error(t('history.logs.detailFetchFailed'), error);
        ElMessage.error(t('history.errors.detailFetchFailed'));
        return null;
      }
    };

    // 处理翻页
    const handlePageChange = (page) => {
      currentPage.value = page;
      fetchRecords();
    };

    // 文本截断
    const truncateText = (text, maxLength) => {
      if (!text) return '';
      return text.length > maxLength
        ? text.substring(0, maxLength) + '...'
        : text;
    };

    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);

      // 根据当前语言选择日期格式
      const locale = localStorage.getItem('locale') || 'zh-CN';
      return date.toLocaleString(locale === 'zh-CN' ? 'zh-CN' : 'en-US');
    };

    // 查看详情
    const viewDetail = async (record) => {
      // 查看基本信息
      if (!record.vision_result || !record.rag_result) {
        // 如果没有完整信息，需要获取详情
        const detailRecord = await fetchRecordDetail(record.id);
        if (detailRecord) {
          selectedRecord.value = detailRecord;
        } else {
          return;
        }
      } else {
        selectedRecord.value = record;
      }

      detailDialogVisible.value = true;
    };

    // 关闭详情弹窗
    const closeDetailDialog = () => {
      detailDialogVisible.value = false;
      selectedRecord.value = null;
    };

    // 删除记录
    const deleteRecord = async (id) => {
      try {
        const token = authStore.token;
        if (!token) return;

        await axios.delete(`/api/history/${id}`, {
          headers: {
            'Authorization': token
          }
        });

        ElMessage.success(t('history.success.recordDeleted'));
        fetchRecords();
        fetchStats();
      } catch (error) {
        console.error(t('history.logs.deleteFailed'), error);
        ElMessage.error(t('history.errors.deleteFailed'));
      }
    };

    // 从弹窗中删除并关闭
    const deleteAndCloseDialog = (id) => {
      deleteRecord(id);
      closeDetailDialog();
    };

    // 重新分析
    const reanalyze = (record) => {
      router.push({
        name: 'Analysis',
        params: { recordId: record.id }
      });
    };

    // 从弹窗中重新分析并关闭
    const reanalyzeAndCloseDialog = (record) => {
      reanalyze(record);
      closeDetailDialog();
    };

    // 导出报告
    const exportReport = (record) => {
      if (!record) return;

      const locale = localStorage.getItem('locale') || 'zh-CN';
      const isEnglish = locale === 'en-US';

      const text = isEnglish
        ? `
# Tunnel Defect Analysis Report

## Basic Information
- ID: ${record.id}
- Analysis Time: ${formatDate(record.created_at)}
- Processing Time: ${record.processing_time?.toFixed(2) || 'N/A'} seconds
${record.tags && record.tags.length > 0
  ? `- Tags: ${record.tags.join(', ')}`
  : '- Tags: None'}

## Vision Model Analysis
${record.vision_result?.text || record.vision_result || ''}

## RAG System Supplementary Analysis
${record.rag_result?.text || record.rag_result || ''}

## Conclusion
${record.final_result || ''}

## Analysis Settings
${record.settings ? `
- Temperature: ${record.settings.temperature || 'Default'}
- Minimum Probability Threshold: ${record.settings.min_p || 'Default'}
- Maximum Generation Length: ${record.settings.max_tokens || 'Default'}
- Retrieved Documents Count: ${record.settings.top_k || 'Default'}
- Analysis Instruction: ${record.settings.instruction || 'Default'}
` : '- Used Default Settings'}
      `.trim()
        : `
# 隧道缺陷分析报告

## 基本信息
- ID: ${record.id}
- 分析时间: ${formatDate(record.created_at)}
- 处理时间: ${record.processing_time?.toFixed(2) || 'N/A'}秒
${record.tags && record.tags.length > 0
  ? `- 标签: ${record.tags.join(', ')}`
  : '- 标签: 无'}

## 视觉模型分析
${record.vision_result?.text || record.vision_result || ''}

## RAG系统补充分析
${record.rag_result?.text || record.rag_result || ''}

## 总结结论
${record.final_result || ''}

## 分析设置
${record.settings ? `
- Temperature: ${record.settings.temperature || '默认'}
- 最小概率阈值: ${record.settings.min_p || '默认'}
- 最大生成长度: ${record.settings.max_tokens || '默认'}
- 检索文档数量: ${record.settings.top_k || '默认'}
- 分析指令: ${record.settings.instruction || '默认'}
` : '- 使用默认设置'}
      `.trim();

      const filename = isEnglish
        ? `Tunnel_Defect_Analysis_Report_${record.id}.md`
        : `隧道缺陷分析报告_${record.id}.md`;

      const blob = new Blob([text], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      ElMessage.success(t('history.success.reportExported'));
    };

    // 生命周期钩子
    onMounted(() => {
      fetchRecords();
      fetchStats();
    });

    return {
      records,
      loading,
      searchQuery,
      currentPage,
      pageSize,
      totalRecords,
      filteredRecords,
      detailDialogVisible,
      selectedRecord,
      stats,
      statsLoading,
      activeTab,
      fetchRecords,
      handlePageChange,
      truncateText,
      formatDate,
      viewDetail,
      closeDetailDialog,
      deleteRecord,
      deleteAndCloseDialog,
      reanalyze,
      reanalyzeAndCloseDialog,
      exportReport,
      t,
      renderMarkdown
    };
  }
}
</script>

<template>
  <div class="history-page">
    <div class="page-header">
      <h1>{{ t('history.title') }}</h1>
      <p class="page-description">
        {{ t('history.description') }}
      </p>
    </div>

    <!-- 统计信息卡片 -->
    <el-row :gutter="20" v-if="stats">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <template #header>
            <div class="card-header">
              <span>{{ t('history.stats.totalRecords') }}</span>
              <el-tag size="small">{{ t('history.stats.all') }}</el-tag>
            </div>
          </template>
          <div class="stat-value">{{ stats.total_records || 0 }}</div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <template #header>
            <div class="card-header">
              <span>{{ t('history.stats.averageProcessingTime') }}</span>
              <el-tag size="small" type="success">{{ t('history.stats.efficiency') }}</el-tag>
            </div>
          </template>
          <div class="stat-value">{{ stats.average_processing_time ? stats.average_processing_time.toFixed(2) + t('history.stats.seconds') : 'N/A' }}</div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <template #header>
            <div class="card-header">
              <span>{{ t('history.stats.lastProcessingTime') }}</span>
              <el-tag size="small" type="info">{{ t('history.stats.time') }}</el-tag>
            </div>
          </template>
          <div class="stat-value">{{ stats.last_processing_time ? stats.last_processing_time.toFixed(2) + t('history.stats.seconds') : 'N/A' }}</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 历史记录列表 -->
    <el-card class="history-list">
      <template #header>
        <div class="card-header">
          <span>{{ t('history.recordsList') }}</span>
          <div>
            <el-input
              v-model="searchQuery"
              :placeholder="t('history.searchRecords')"
              prefix-icon="el-icon-search"
              clearable
              style="width: 200px; margin-right: 10px"
            ></el-input>
            <el-button type="primary" @click="fetchRecords">{{ t('common.refresh') }}</el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="filteredRecords"
        style="width: 100%"
        :empty-text="loading ? t('common.loading') : t('history.noRecords')"
      >
        <el-table-column :label="t('history.table.id')" prop="id" width="80"></el-table-column>

        <el-table-column :label="t('history.table.image')" width="120">
          <template #default="scope">
            <el-image
              :src="scope.row.image_path"
              :preview-src-list="[scope.row.image_path]"
              fit="cover"
              style="width: 80px; height: 80px"
            ></el-image>
          </template>
        </el-table-column>

        <el-table-column :label="t('history.table.analysisResult')">
          <template #default="scope">
            <div class="result-preview" v-html="renderMarkdown(scope.row.final_result)"></div>
          </template>
        </el-table-column>

        <el-table-column :label="t('history.table.createdAt')" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>

        <el-table-column :label="t('history.table.tags')" width="150">
          <template #default="scope">
            <div v-if="scope.row.tags && scope.row.tags.length">
              <el-tag v-for="tag in scope.row.tags.slice(0, 2)" :key="tag" size="small" style="margin-right: 5px; margin-bottom: 5px">
                {{ tag }}
              </el-tag>
              <el-tag v-if="scope.row.tags.length > 2" size="small" type="info">+{{ scope.row.tags.length - 2 }}</el-tag>
            </div>
            <span v-else class="no-tags">{{ t('history.noTags') }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="t('history.table.actions')" width="200">
          <template #default="scope">
            <el-button type="text" @click="viewDetail(scope.row)">
              {{ t('history.actions.details') }}
            </el-button>
            <el-popconfirm
              :title="t('history.confirmDelete')"
              @confirm="deleteRecord(scope.row.id)"
            >
              <template #reference>
                <el-button type="text" style="color: #F56C6C">
                  {{ t('history.actions.delete') }}
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="totalRecords"
          :page-size="pageSize"
          :current-page="currentPage"
          @current-change="handlePageChange"
        ></el-pagination>
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="t('history.detailDialog.title')"
      width="80%"
      :before-close="closeDetailDialog"
    >
      <div v-if="selectedRecord" class="history-detail">
        <div class="detail-header">
          <div class="image-section">
            <el-image
              :src="selectedRecord.image_path"
              :preview-src-list="[selectedRecord.image_path]"
              fit="contain"
              style="max-height: 300px; max-width: 100%"
            ></el-image>
          </div>

          <div class="meta-section">
            <el-descriptions :column="1" border>
              <el-descriptions-item :label="t('history.detailDialog.id')">{{ selectedRecord.id }}</el-descriptions-item>
              <el-descriptions-item :label="t('history.detailDialog.createdAt')">{{ formatDate(selectedRecord.created_at) }}</el-descriptions-item>
              <el-descriptions-item :label="t('history.detailDialog.processingTime')">
                {{ selectedRecord.processing_time?.toFixed(2) || 'N/A' }} {{ t('history.stats.seconds') }}
              </el-descriptions-item>
              <el-descriptions-item :label="t('history.detailDialog.tags')">
                <el-tag v-for="tag in selectedRecord.tags" :key="tag" size="small" style="margin-right: 5px">
                  {{ tag }}
                </el-tag>
                <span v-if="!selectedRecord.tags || selectedRecord.tags.length === 0">{{ t('history.noTags') }}</span>
              </el-descriptions-item>
            </el-descriptions>

            <div class="actions">
              <el-button type="danger" @click="deleteAndCloseDialog(selectedRecord.id)">
                {{ t('history.actions.deleteRecord') }}
              </el-button>
              <el-button @click="exportReport(selectedRecord)">
                {{ t('history.actions.exportReport') }}
              </el-button>
            </div>
          </div>
        </div>

        <el-divider></el-divider>

        <el-tabs v-model="activeTab">
          <el-tab-pane :label="t('history.detailDialog.tabs.finalResult')" name="final">
            <div class="markdown-content" v-html="renderMarkdown(selectedRecord.final_result)"></div>
          </el-tab-pane>

          <el-tab-pane :label="t('history.detailDialog.tabs.visionResult')" name="vision">
            <div class="markdown-content" v-html="renderMarkdown(selectedRecord.vision_result?.text || selectedRecord.vision_result)"></div>
          </el-tab-pane>

          <el-tab-pane :label="t('history.detailDialog.tabs.ragResult')" name="rag">
            <div class="markdown-content" v-html="renderMarkdown(selectedRecord.rag_result?.text || selectedRecord.rag_result)"></div>
          </el-tab-pane>


          <el-tab-pane :label="t('history.detailDialog.tabs.analysisSettings')" name="settings" v-if="selectedRecord.settings">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="Temperature">{{ selectedRecord.settings.temperature || t('history.detailDialog.default') }}</el-descriptions-item>
              <el-descriptions-item :label="t('history.detailDialog.settings.minProbability')">
                {{ selectedRecord.settings.min_p || t('history.detailDialog.default') }}
              </el-descriptions-item>
              <el-descriptions-item :label="t('history.detailDialog.settings.maxTokens')">
                {{ selectedRecord.settings.max_tokens || t('history.detailDialog.default') }}
              </el-descriptions-item>
              <el-descriptions-item :label="t('history.detailDialog.settings.topK')">
                {{ selectedRecord.settings.top_k || t('history.detailDialog.default') }}
              </el-descriptions-item>
              <el-descriptions-item :label="t('history.detailDialog.settings.instruction')">
                <div style="white-space: pre-wrap">{{ selectedRecord.settings.instruction || t('history.detailDialog.default') }}</div>
              </el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
  </div>
</template>
<style scoped>
.history-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

h1 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 10px;
}

.page-description {
  color: #606266;
  font-size: 14px;
}

.history-list {
  margin: 20px 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.result-preview {
  max-height: 120px;  /* 你可以根据实际需求调整高度 */
  overflow-y: auto;   /* 启用垂直滚动 */
  padding-right: 8px; /* 给滚动条留点空间 */
}
.result-preview::-webkit-scrollbar {
  width: 6px;
}

.result-preview::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.result-preview::-webkit-scrollbar-track {
  background-color: transparent;
}


.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.stat-card {
  height: 100%;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  text-align: center;
  padding: 10px 0;
}

.no-tags {
  color: #909399;
  font-size: 12px;
}

/* 详情弹窗样式 */
.history-detail {
  padding: 0 20px;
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

.markdown-content {
  background-color: #ecf5ff; /* 与 .final-result 一致 */
  padding: 15px;
  border-radius: 6px;
  border-left: 5px solid #409EFF;
  white-space: normal;
  font-size: 14px;
  line-height: 1.6;
  color: #303133;
  max-height: 400px;
  overflow-y: auto;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

/* 标题美化 */
.markdown-content h1,
.markdown-content h2,
.markdown-content h3 {
  font-weight: 600;
  margin: 1em 0 0.5em;
  color: #2c3e50;
  border-bottom: 1px solid #dcdfe6;
  padding-bottom: 4px;
}

/* 列表美化 */
.markdown-content ul {
  padding-left: 1.5em;
  margin: 0.5em 0;
}

.markdown-content li {
  margin: 0.3em 0;
  list-style: disc;
}

/* 内联代码 */
.markdown-content code {
  background-color: #f4f4f4;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
}

/* 代码块（模仿 .result-content） */
.markdown-content pre {
  background-color: #f7f7f7;
  padding: 15px;
  border-radius: 4px;
  white-space: pre-wrap;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  overflow-x: auto;
  border-left: 3px solid #ccc;
  color: #2d2d2d;
}

.markdown-content::-webkit-scrollbar {
  width: 6px;
}

.markdown-content::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.markdown-content::-webkit-scrollbar-track {
  background-color: transparent;
}


</style>