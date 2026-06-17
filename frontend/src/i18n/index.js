import { createI18n } from 'vue-i18n';

// 内联定义翻译（不依赖外部文件）
const messages = {
  'zh-CN': {
    navbar: {
      appTitle: '隧道缺陷分析系统',
      dashboard: '控制台',
      analysis: '图片分析',
      history: '历史记录',
      profile: '个人资料',
      logout: '退出登录',
      logoutConfirm: '确定要退出登录吗?',
      logoutSuccess: '已成功退出登录'
    },
    common: {
      user: '用户',
      tip: '提示',
      confirm: '确定',
      cancel: '取消'
    },
    language: {
      chinese: '中文',
      english: 'English'
    }
  },
  'en-US': {
    navbar: {
      appTitle: 'Tunnel Defect Analysis System',
      dashboard: 'Dashboard',
      analysis: 'Image Analysis',
      history: 'History Records',
      profile: 'Profile',
      logout: 'Logout',
      logoutConfirm: 'Are you sure you want to logout?',
      logoutSuccess: 'Successfully logged out'
    },
    common: {
      user: 'User',
      tip: 'Tip',
      confirm: 'Confirm',
      cancel: 'Cancel'
    },
    language: {
      chinese: '中文',
      english: 'English'
    }
  }
};

// 创建i18n实例
const i18n = createI18n({
  legacy: true,               // 使用传统模式以确保兼容性
  globalInjection: true,      // 全局注入$t方法
  locale: localStorage.getItem('locale') || 'zh-CN',
  fallbackLocale: 'zh-CN',
  messages
});

export default i18n;