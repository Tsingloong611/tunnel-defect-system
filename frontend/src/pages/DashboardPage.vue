<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h1 class="dashboard-title">{{ t('dashboard.title') }}</h1>
    </div>

    <!-- 错误提示 - 优化样式和交互 -->
    <el-alert
      v-if="error"
      :title="t('common.error')"
      type="error"
      show-icon
      class="dashboard-alert"
      :closable="true"
    >
      <template #default>
        <span class="error-message">{{ error }}</span>
        <el-button @click="retryFetch" type="primary" size="small" class="retry-btn">
          <el-icon><Refresh /></el-icon> {{ t('common.retry') }}
        </el-button>
      </template>
    </el-alert>

    <!-- 优化的数据卡片区域 -->
    <div class="stat-cards-container">
      <el-row :gutter="20" class="stat-cards-row">
        <el-col :xs="24" :sm="12" :md="6" v-for="(card, index) in statCards" :key="card.title">
          <div
            class="stat-card"
            :class="[card.class, {'animate-card': animateCards}]"
            :style="{'animation-delay': `${index * 0.1}s`}"
          >
            <div class="stat-card-content">
              <div class="stat-card-body">
                <div class="stat-card-value">{{ card.value }}</div>
                <div class="stat-card-title">{{ card.title }}</div>
                <div v-if="card.subvalue" class="stat-card-subvalue">{{ card.subvalue }}</div>
              </div>

              <div class="stat-card-icon" :class="card.iconClass">
                <el-icon><component :is="card.icon" /></el-icon>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 快速操作区域 - 增强视觉吸引力 -->
    <el-row :gutter="24" class="dashboard-section">
      <el-col :span="24">
        <el-card shadow="hover" class="action-card">
          <template #header>
            <div class="card-header">
              <span class="header-title">
                <el-icon><Lightning /></el-icon> {{ t('dashboard.quickActions') }}
              </span>
            </div>
          </template>

          <div class="quick-actions">
            <el-button type="primary" @click="goToAnalysis" class="action-button">
              <el-icon><Upload /></el-icon> {{ t('dashboard.actions.imageAnalysis') }}
            </el-button>
            <el-button type="info" @click="goToHistory" class="action-button">
              <el-icon><Document /></el-icon> {{ t('dashboard.actions.history') }}
            </el-button>
            <el-button type="success" @click="goToSettings" class="action-button">
              <el-icon><Setting /></el-icon> {{ t('dashboard.actions.profile') }}
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近分析区域 - 优化表格显示和空状态 -->
    <el-row :gutter="24" class="dashboard-section">
      <el-col :span="24">
        <el-card shadow="hover" class="recent-records-card">
          <template #header>
            <div class="card-header">
              <span class="header-title">
                <el-icon><Timer /></el-icon> {{ t('dashboard.recentAnalysis') }}
              </span>
              <el-button type="text" @click="goToHistory" class="view-all-btn">
                {{ t('dashboard.viewAll') }} <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>

          <div v-loading="loading" class="recent-records-content">
            <!-- 空状态优化 -->
            <div v-if="recentRecords.length === 0 && !loading" class="empty-state">
              <el-icon class="empty-icon"><Document /></el-icon>
              <p class="empty-text">{{ t('dashboard.noRecentRecords') }}</p>
              <el-button type="primary" @click="goToAnalysis" size="small">
                {{ t('dashboard.startAnalysis') }}
              </el-button>
            </div>

            <el-table
              v-else
              :data="recentRecords"
              style="width: 100%"
              :header-cell-style="{background:'#f5f7fa'}"
              border
              stripe
              highlight-current-row
              @row-click="(row) => viewDetail(row.id)"
              class="records-table"
            >
              <el-table-column :label="t('dashboard.table.id')" prop="id" width="80" align="center"></el-table-column>

              <el-table-column :label="t('dashboard.table.image')" width="120" align="center">
                <template #default="scope">
                  <el-image
                    :src="scope.row.image_path"
                    :preview-src-list="[scope.row.image_path]"
                    fit="cover"
                    class="record-thumbnail"
                  />
                </template>
              </el-table-column>

              <el-table-column :label="t('dashboard.table.analysisResult')">
                <template #default="scope">
                  <div class="result-preview markdown" v-html="renderMarkdown(scope.row.final_result)"></div>
                </template>
              </el-table-column>


              <el-table-column :label="t('dashboard.table.createdAt')" width="180" align="center">
                <template #default="scope">
                  <div class="time-display">
                    <el-icon><Timer /></el-icon>
                    <span>{{ formatDate(scope.row.created_at) }}</span>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDefectsStore } from '../store/defects';
import { useAuthStore } from '../store/auth';
import axios from 'axios';
import {t, tFormat} from '@/utils/i18n'; // 导入t函数
import { marked } from 'marked';

import {
  DataAnalysis,
  Calendar,
  Document,
  Upload,
  Setting,
  Collection,
  Timer,
  Lightning,
  Warning,
  Refresh,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  PieChart
} from '@element-plus/icons-vue';

export default {
  name: 'DashboardPage',
  components: {
    DataAnalysis,
    Calendar,
    Document,
    Upload,
    Setting,
    Collection,
    Timer,
    Lightning,
    Warning,
    Refresh,
    ArrowUp,
    ArrowDown,
    ArrowRight,
    PieChart
  },
  setup() {
    const router = useRouter();
    const defectsStore = useDefectsStore();
    const authStore = useAuthStore();

    // State
    const loading = ref(false);
    const error = ref(null);
    const animateCards = ref(false);
    const stats = ref({
      total_records: 0,
      today_records: 0,
      week_records: 0,
      unique_tags: 0,
      top_tags: [],
      change_percentage: {
        total: 0,
        today: 0,
        week: 0,
        tags: 0
      }
    });
    const recentRecords = ref([]);
    const renderMarkdown = (markdownText) => {
      if (!markdownText) return '';
      return marked.parse(markdownText);  // 或 marked(markdownText)
    };

    // Computed
    const statCards = computed(() => [
      {
        title: t('dashboard.stats.totalAnalysis'),
        value: formatNumber(stats.value.total_records),
        icon: 'DataAnalysis',
        iconClass: 'blue-icon',
        class: 'blue-card'
      },
      {
        title: t('dashboard.stats.todayAnalysis'),
        value: formatNumber(stats.value.today_records),
        icon: 'Calendar',
        iconClass: 'green-icon',
        class: 'green-card'
      },
      {
        title: t('dashboard.stats.weekAnalysis'),
        value: formatNumber(stats.value.week_records),
        icon: 'PieChart',
        iconClass: 'purple-icon',
        class: 'purple-card'
      },
      {
        title: t('dashboard.stats.mostFrequentDefect'),
        value: stats.value.top_tags?.[0]?.tag || t('dashboard.stats.noData'),
        icon: 'Collection',
        iconClass: 'orange-icon',
        class: 'orange-card',
        subvalue: stats.value.top_tags?.[0]?.count ? tFormat('dashboard.stats.occurrences', { count: stats.value.top_tags[0].count }) : ''
      }
    ]);

    // Methods
    const formatNumber = (num) => {
      if (num === undefined || num === null) return '0';

      // 添加千位分隔符
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    };

    const fetchDashboardData = async () => {
      loading.value = true;
      error.value = null;

      try {
        console.log('开始加载仪表盘数据');

        // 先验证当前token是否有效
        try {
          const token = localStorage.getItem('token');
          console.log('当前token:', token);

          if (!token) {
            throw new Error(t('dashboard.errors.noToken'));
          }

          // 直接调用API验证token
          await axios.get('/api/auth/me', {
            headers: {
              'Authorization': token
            }
          });

          console.log('认证验证成功');
        } catch (authError) {
          console.error('认证验证失败:', authError);
          error.value = t('dashboard.errors.authFailed');
          router.push('/login');
          return;
        }

        // 使用Promise.all并行加载数据提高效率
        const [statsResponse, historyResponse] = await Promise.all([
          // 加载统计数据
          axios.get('/api/history/stats', {
            headers: { 'Authorization': localStorage.getItem('token') }
          }).catch(error => {
            console.error('加载统计数据失败:', error);
            return { data: {
              total_records: 0,
              today_records: 0,
              week_records: 0,
              unique_tags: 0,
              top_tags: []
              // 注意：后端可能不会返回change_percentage字段
            }};
          }),

          // 加载最近记录
          axios.get('/api/history/', {
            params: { skip: 0, limit: 5 },
            headers: { 'Authorization': localStorage.getItem('token') }
          }).catch(error => {
            console.error('加载历史记录失败:', error);
            return { data: [] };
          })
        ]);

        stats.value = statsResponse.data;
        recentRecords.value = historyResponse.data;

        // 添加卡片动画
        setTimeout(() => {
          animateCards.value = true;
        }, 100);

        console.log('仪表盘数据加载完成');
      } catch (error) {
        console.error('加载仪表盘数据失败:', error);
        error.value = t('dashboard.errors.loadFailed');
      } finally {
        loading.value = false;
      }
    };

    const goToAnalysis = () => {
      router.push('/analysis');
    };

    const goToHistory = () => {
      router.push('/history');
    };

    const goToSettings = () => {
      router.push('/profile');
    };

    const viewDetail = (id) => {
      router.push(`/dashboard`);
    };

    const truncateText = (text, maxLength) => {
      if (!text) return t('dashboard.noContent');
      return text.length > maxLength
        ? text.substring(0, maxLength) + '...'
        : text;
    };

    const formatDate = (dateString) => {
      if (!dateString) return t('dashboard.unknownTime');

      try {
        const date = new Date(dateString);

        // 根据当前语言决定使用哪种日期格式
        const locale = localStorage.getItem('locale') || 'zh-CN';

        return new Intl.DateTimeFormat(locale === 'zh-CN' ? 'zh-CN' : 'en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }).format(date);
      } catch (e) {
        return dateString;
      }
    };

    // 检查认证状态
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.log('未找到token，重定向到登录页');
          router.push('/login');
          return false;
        }

        return true;
      } catch (error) {
        console.error('检查认证状态失败:', error);
        router.push('/login');
        return false;
      }
    };

    // Lifecycle
    onMounted(async () => {
      const isAuthenticated = await checkAuth();
      if (isAuthenticated) {
        fetchDashboardData();
      }
    });

    return {
      loading,
      error,
      stats,
      recentRecords,
      statCards,
      animateCards,
      goToAnalysis,
      goToHistory,
      goToSettings,
      viewDetail,
      truncateText,
      formatDate,
      retryFetch: fetchDashboardData,
      t,// 导出t函数用于模板,
      tFormat,
      renderMarkdown
    };
  }
}
</script>


<style scoped>
.dashboard-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.dashboard-header {
  margin-bottom: 32px;
  text-align: center;
}

.dashboard-title {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  position: relative;
  display: inline-block;
}

.dashboard-title::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #409EFF, #67C23A);
  border-radius: 3px;
}

.dashboard-alert {
  margin-bottom: 24px;
}

.error-message {
  margin-right: 10px;
}

.retry-btn {
  margin-left: 10px;
}

/* 优化的统计卡片样式 */
.stat-cards-container {
  margin-bottom: 32px;
}

.stat-cards-row {
  margin: 0 -10px;
}

.stat-card {
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  transition: all 0.4s ease;
  transform: translateY(20px);
  opacity: 0;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
}

.animate-card {
  animation: slideUp 0.5s forwards;
}

@keyframes slideUp {
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.stat-card:hover {
  transform: translateY(0) scale(1.03);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  z-index: 2;
}

.blue-card {
  background: linear-gradient(135deg, #ffffff 0%, #ffffff 80%, #ecf5ff 100%);
  border-top: 4px solid #409EFF;
}

.green-card {
  background: linear-gradient(135deg, #ffffff 0%, #ffffff 80%, #f0f9eb 100%);
  border-top: 4px solid #67C23A;
}

.purple-card {
  background: linear-gradient(135deg, #ffffff 0%, #ffffff 80%, #f5f0ff 100%);
  border-top: 4px solid #8e44ad;
}

.orange-card {
  background: linear-gradient(135deg, #ffffff 0%, #ffffff 80%, #fdf6ec 100%);
  border-top: 4px solid #E6A23C;
}

.stat-card-content {
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

.stat-card-body {
  flex: 1;
}

.stat-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 12px;
  font-size: 24px;
  margin-left: 15px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.blue-icon {
  background: linear-gradient(135deg, #409EFF, #64b5ff);
  color: white;
}

.green-icon {
  background: linear-gradient(135deg, #67C23A, #85ce61);
  color: white;
}

.purple-icon {
  background: linear-gradient(135deg, #8e44ad, #9b59b6);
  color: white;
}

.orange-icon {
  background: linear-gradient(135deg, #E6A23C, #f1c40f);
  color: white;
}

.stat-card-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-card-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
  font-weight: 500;
}

.stat-card-subvalue {
  font-size: 12px;
  color: #606266;
  margin-top: 5px;
  font-weight: 500;
}

/* 以下是快速操作和最近分析部分的样式 */
.dashboard-section {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 5px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  color: #303133;
}

.header-title .el-icon {
  margin-right: 8px;
  font-size: 20px;
}

.view-all-btn {
  display: flex;
  align-items: center;
  color: #409EFF;
  font-size: 14px;
}

.view-all-btn .el-icon {
  margin-left: 5px;
  font-size: 12px;
}

.quick-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 24px;
  padding: 24px 0;
}

.action-button {
  min-width: 140px;
  height: 48px;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.action-button .el-icon {
  font-size: 18px;
}

.action-button:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
}

.action-card, .recent-records-card {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05) !important;
  transition: all 0.3s;
}

.action-card:hover, .recent-records-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08) !important;
}

.records-table {
  border-radius: 8px;
  overflow: hidden;
}

.recent-records-content {
  min-height: 300px;
}

.record-thumbnail {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.record-thumbnail:hover {
  transform: scale(1.1);
}

.result-preview {
  max-height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
  padding: 8px 0;
}

.time-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #606266;
}

.time-display .el-icon {
  font-size: 14px;
  color: #909399;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  margin-bottom: 20px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .dashboard-container {
    padding: 16px;
  }

  .quick-actions {
    flex-direction: column;
    gap: 16px;
  }

  .action-button {
    width: 100%;
  }

  .stat-card {
    height: 110px;
    margin-bottom: 15px;
  }

  .stat-card-content {
    padding: 15px;
  }

  .stat-card-icon {
    width: 40px;
    height: 40px;
    font-size: 18px;
  }

  .stat-card-value {
    font-size: 24px;
  }

  .dashboard-title {
    font-size: 24px;
  }

  .header-title {
    font-size: 16px;
  }

  .header-title .el-icon {
    font-size: 18px;
  }
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .dashboard-container {
    background-color: #1e1e1e;
  }

  .dashboard-title {
    color: #e6e6e6;
  }

  .stat-card {
    background: #283142;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  }

  .blue-card {
    background: linear-gradient(135deg, #283142 0%, #283142 80%, #213453 100%);
  }

  .green-card {
    background: linear-gradient(135deg, #283142 0%, #283142 80%, #1e4620 100%);
  }

  .purple-card {
    background: linear-gradient(135deg, #283142 0%, #283142 80%, #3a1a47 100%);
  }

  .orange-card {
    background: linear-gradient(135deg, #283142 0%, #283142 80%, #433118 100%);
  }

  .stat-card-value {
    color: #e6e6e6;
  }

  .stat-card-title {
    color: #a0a7b4;
  }

  .progress-text {
    color: #a0a7b4;
  }

  .progress-percentage {
    color: #e6e6e6;
  }

  .stat-card-footer {
    border-top: 1px solid #374151;
    background-color: #202836;
  }

  .stat-period {
    color: #a0a7b4;
  }

  .action-card,
  .recent-records-card {
    background-color: #283142;
  }

  .header-title {
    color: #e6e6e6;
  }

  .result-preview {
    color: #a0a7b4;
  }

  .empty-state {
    color: #a0a7b4;
  }

  :deep(.el-table) {
    background-color: #283142;
    color: #e6e6e6;
  }

  :deep(.el-table th) {
    background-color: #202836 !important;
  }

  :deep(.el-table tr) {
    background-color: #283142;
  }

  :deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
    background-color: #202836;
  }

  :deep(.el-table td, .el-table th.is-leaf) {
    border-color: #374151;
  }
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

</style>