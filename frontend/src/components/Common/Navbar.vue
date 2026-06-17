<template>
  <div class="app-header">
    <!-- 顶部LOGO区域 -->
    <div class="brand-section">
      <img src="@/assets/logo.png" alt="Logo" class="brand-logo" />
      <h1 class="brand-name">{{ $t('navbar.appTitle') }}</h1>
    </div>

    <!-- 主导航区域 -->
    <nav class="main-nav">
      <router-link to="/dashboard" class="nav-link" :class="{ active: isActive('/dashboard') }">
        <i class="el-icon-monitor"></i>
        <span>{{ $t('navbar.dashboard') }}</span>
      </router-link>

      <router-link to="/analysis" class="nav-link" :class="{ active: isActive('/analysis') }">
        <i class="el-icon-picture"></i>
        <span>{{ $t('navbar.analysis') }}</span>
      </router-link>

      <router-link to="/history" class="nav-link" :class="{ active: isActive('/history') }">
        <i class="el-icon-document"></i>
        <span>{{ $t('navbar.history') }}</span>
      </router-link>

      <router-link to="/profile" class="nav-link" :class="{ active: isActive('/profile') }">
        <i class="el-icon-user"></i>
        <span>{{ $t('navbar.profile') }}</span>
      </router-link>
    </nav>

    <!-- 用户信息区域 -->
    <div class="user-section">
      <el-dropdown @command="handleLanguageChange" class="language-dropdown">
        <span class="language-selector">

          {{ currentLanguageLabel }}
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="zh-CN">{{ $t('language.chinese') }}</el-dropdown-item>
            <el-dropdown-item command="en-US">{{ $t('language.english') }}</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <div class="user-info">
        <el-avatar :size="32" :src="avatarUrl" class="user-avatar"></el-avatar>
        <span class="username">{{ username }}</span>
      </div>

      <el-button class="logout-button" @click="handleLogout">
        <i class="el-icon-switch-button"></i>
        {{ $t('navbar.logout') }}
      </el-button>
    </div>
  </div>
</template>

<script>
import { useAuthStore } from '../../store/auth';
import { ElMessageBox, ElMessage } from 'element-plus';
import { t, getLocale, setLocale } from '@/utils/i18n';

export default {
  name: 'AppHeader',
  data() {
    return {
      currentLanguage: getLocale()
    };
  },
  computed: {
    authStore() {
      return useAuthStore();
    },
    token() {
      return this.authStore.token;
    },
    user() {
      return this.authStore.user;
    },
    username() {
      const user = this.authStore.currentUser;
      return user ? (user.full_name || user.username) : this.$t('common.user');
    },
    avatarUrl() {
      const user = this.authStore.currentUser;
      if (user?.avatar_url) {
        const timestamp = new Date().getTime();
        return `${user.avatar_url}?t=${timestamp}`;
      }
      return null;
    },
    currentLanguageLabel() {
      return this.currentLanguage === 'zh-CN'
        ? this.$t('language.chinese')
        : this.$t('language.english');
    }
  },
  methods: {
    isActive(path) {
      return this.$route.path === path;
    },
    handleLanguageChange(lang) {
      setLocale(lang);
      this.currentLanguage = lang;
      window.location.reload();
    },
    handleLogout() {
      ElMessageBox.confirm(
        this.$t('navbar.logoutConfirm'),
        this.$t('common.tip'),
        {
          confirmButtonText: this.$t('common.confirm'),
          cancelButtonText: this.$t('common.cancel'),
          type: 'warning'
        }
      ).then(() => {
        this.authStore.logout();
        this.$router.push('/login');
        ElMessage({
          type: 'success',
          message: this.$t('navbar.logoutSuccess')
        });
      }).catch(() => {
        // 取消登出
      });
    }
  }
}
</script>
<style scoped>
/* 主容器样式 */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 64px;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  position: sticky;
  top: 0;
  z-index: 1000;
}

/* 品牌区域样式 */
.brand-section {
  display: flex;
  align-items: center;
  height: 100%;
}

.brand-logo {
  height: 32px;
  width: auto;
  margin-right: 12px;
}

.brand-name {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin: 0;
  white-space: nowrap;
}

/* 主导航区域样式 */
.main-nav {
  display: flex;
  height: 100%;
  margin: 0 auto;
}

.nav-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.85);
  padding: 0 20px;
  height: 100%;
  position: relative;
  transition: all 0.3s ease;
}

.nav-link:hover {
  color: white;
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  color: white;
  font-weight: 600;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background-color: white;
}

.nav-link i {
  font-size: 16px;
  margin-right: 6px;
}

/* 用户区域样式 */
.user-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  color: white;
}

.user-avatar {
  margin-right: 8px;
}

.username {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 120px;
}

.logout-button {
  height: 32px;
  border-radius: 4px;
  font-size: 14px;
  background-color: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.logout-button:hover {
  background-color: rgba(255, 255, 255, 0.25);
}

.language-dropdown {
  margin-right: 12px;
  position: relative;
}

.language-selector {
  display: flex;
  align-items: center;
  color: white;
  cursor: pointer;
  padding: 0 12px;
  height: 32px;
  border-radius: 6px;
  background-color: rgba(255, 255, 255, 0.12);
  font-weight: 500;
  font-size: 14px;
  transition: background-color 0.3s, box-shadow 0.3s;
}

.language-selector:hover {
  background-color: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 4px rgba(255, 255, 255, 0.3);
}

.language-selector i {
  margin-right: 6px;
  font-size: 16px;
}


/* 响应式设计 */
@media (max-width: 768px) {
  .app-header {
    padding: 0 16px;
  }

  .nav-link {
    padding: 0 15px;
  }

  .brand-name {
    font-size: 16px;
  }

  .username {
    max-width: 80px;
  }

  .language-dropdown {
    margin-right: 12px;
  }
}

@media (max-width: 576px) {
  .app-header {
    padding: 0 10px;
  }

  .brand-name {
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .nav-link {
    padding: 0 10px;
  }

  .username {
    display: none;
  }

  .logout-button span {
    display: none;
  }

  .logout-button {
    padding: 0 8px;
  }

  .language-selector {
    padding: 0 4px;
  }

  .language-selector span {
    display: none;
  }
}
</style>