// src/main.js
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import en from 'element-plus/es/locale/lang/en';
import App from './App.vue';
import router from './router';
import axios from 'axios';
import i18n from './utils/i18n'; // 使用我们自己的i18n工具

import './assets/main.css';
const app = createApp(App);
const pinia = createPinia();

// 当前语言
const locale = localStorage.getItem('locale') || 'zh-CN';

// Element Plus语言配置
const elementLocale = locale === 'zh-CN' ? zhCn : en;

app.use(pinia);
app.use(router);
app.use(ElementPlus, { locale: elementLocale });
app.use(i18n); // 使用我们自己的i18n插件

// Axios拦截器
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      const authStore = useAuthStore();
      authStore.logout();
    }
    return Promise.reject(error);
  }
);

app.mount('#app');