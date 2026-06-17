import axios from 'axios';

// 创建axios实例并配置
const api = axios.create({
  // 使用 process.env 而不是 import.meta.env
  baseURL: process.env.VUE_APP_API_BASE_URL || 'http://localhost:5000',
  timeout: 10000
});

// 配置axios拦截器
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      console.log(`设置请求头 [${config.url}]:`, { Authorization: token });
      config.headers['Authorization'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    console.log(`API响应成功 [${response.config.url}]:`, response.status);
    return response;
  },
  (error) => {
    console.error(`API响应错误 [${error.config?.url}]:`, {
      status: error.response?.status,
      data: error.response?.data
    });

    // 处理401错误
    if (error.response?.status === 401 &&
        !error.config?.url.includes('/api/auth/login')) {
      console.log('未授权访问，重定向到登录页');
      authStore.logout();

      if (window.location.pathname !== '/login') {
        router.push('/login');
      }
    }

    return Promise.reject(error);
  }
);

export default api;