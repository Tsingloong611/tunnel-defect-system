<template>
  <div class="history-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>历史分析记录</span>
          <div>
            <el-input
              v-model="searchQuery"
              placeholder="搜索记录"
              prefix-icon="el-icon-search"
              clearable
              style="width: 200px; margin-right: 10px"
            ></el-input>
            <el-button type="primary" @click="fetchRecords">刷新</el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="filteredRecords"
        style="width: 100%"
        :empty-text="loading ? '加载中...' : '暂无历史记录'"
      >
        <el-table-column label="ID" prop="id" width="80"></el-table-column>

        <el-table-column label="图片" width="120">
          <template #default="scope">
            <el-image
              :src="scope.row.image_path"
              :preview-src-list="[scope.row.image_path]"
              fit="cover"
              style="width: 80px; height: 80px"
            ></el-image>
          </template>
        </el-table-column>

        <el-table-column label="分析结果">
          <template #default="scope">
            <div class="result-preview">
              {{ truncateText(scope.row.final_result, 150) }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="text" @click="viewDetail(scope.row)">
              详情
            </el-button>
            <el-popconfirm
              title="确定删除此记录吗？"
              @confirm="deleteRecord(scope.row.id)"
            >
              <template #reference>
                <el-button type="text" style="color: #F56C6C">
                  删除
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

    <!-- Detail Dialog -->
    <el-dialog
      v-model="detailDialogVisible"
      title="分析详情"
      width="80%"
      :before-close="closeDetailDialog"
    >
      <HistoryDetail
        v-if="selectedRecord"
        :record="selectedRecord"
        @delete="deleteAndCloseDialog"
        @reanalyze="reanalyzeAndCloseDialog"
      />
    </el-dialog>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useDefectsStore } from '../../store/defects';
import HistoryDetail from './HistoryDetail.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';

export default {
  name: 'HistoryList',
  components: {
    HistoryDetail
  },
  setup() {
    const defectsStore = useDefectsStore();
    const router = useRouter();

    // State
    const records = ref([]);
    const loading = ref(false);
    const searchQuery = ref('');
    const currentPage = ref(1);
    const pageSize = ref(10);
    const totalRecords = ref(0);

    // Detail dialog
    const detailDialogVisible = ref(false);
    const selectedRecord = ref(null);

    // Computed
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

    // Methods
    const fetchRecords = async () => {
      loading.value = true;
      try {
        const skip = (currentPage.value - 1) * pageSize.value;
        const result = await defectsStore.getHistory(skip, pageSize.value);
        records.value = result.records;
        totalRecords.value = result.total;
      } catch (error) {
        ElMessage.error('获取历史记录失败');
        console.error('Failed to fetch history:', error);
      } finally {
        loading.value = false;
      }
    };

    const handlePageChange = (page) => {
      currentPage.value = page;
      fetchRecords();
    };

    const truncateText = (text, maxLength) => {
      if (!text) return '';
      return text.length > maxLength
        ? text.substring(0, maxLength) + '...'
        : text;
    };

    const formatDate = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleString();
    };

    const viewDetail = (record) => {
      selectedRecord.value = record;
      detailDialogVisible.value = true;
    };

    const closeDetailDialog = () => {
      detailDialogVisible.value = false;
      selectedRecord.value = null;
    };

    const deleteRecord = async (id) => {
      try {
        await defectsStore.deleteHistoryRecord(id);
        ElMessage.success('记录已删除');
        fetchRecords();
      } catch (error) {
        ElMessage.error('删除失败');
        console.error('Failed to delete record:', error);
      }
    };

    const deleteAndCloseDialog = (id) => {
      deleteRecord(id);
      closeDetailDialog();
    };

    const reanalyze = (record) => {
      router.push({
        name: 'Analysis',
        params: { recordId: record.id }
      });
    };

    const reanalyzeAndCloseDialog = (record) => {
      reanalyze(record);
      closeDetailDialog();
    };

    // Lifecycle
    onMounted(() => {
      fetchRecords();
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
      fetchRecords,
      handlePageChange,
      truncateText,
      formatDate,
      viewDetail,
      closeDetailDialog,
      deleteRecord,
      deleteAndCloseDialog,
      reanalyze,
      reanalyzeAndCloseDialog
    };
  }
}
</script>

<style scoped>
.history-list {
  margin: 20px 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.result-preview {
  max-height: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #606266;
  font-size: 14px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>