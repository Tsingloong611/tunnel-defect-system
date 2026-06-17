// src/store/auth.js
import { defineStore } from 'pinia';
import axios from 'axios';
import router from "@/router";
import { t, tFormat } from '../utils/i18n'; // 导入翻译函数和带参数的翻译函数

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.user
  },

  actions: {
    async loginUser({ username, password }) {
      this.loading = true;
      this.error = null;

      try {
        // 使用表单数据格式
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);
        formData.append('grant_type', 'password');
        formData.append('scope', '');

        console.log(t('auth.console.loginAttempt'), username);

        const response = await axios.post('/api/auth/login', formData, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        });

        console.log(t('auth.console.loginResponse'), response.data);

        // 保存token - 确保格式正确
        const { access_token, token_type } = response.data;
        const fullToken = `${token_type} ${access_token}`;
        this.token = fullToken;
        localStorage.setItem('token', fullToken);

        // 获取用户信息
        await this.fetchUserProfile();

        return true;
      } catch (error) {
        console.error(t('auth.console.loginError'), error.response?.data || error.message);

        // 关键修复：使用t函数处理错误消息
        if (error.response?.data?.detail) {
          // 如果有API返回的详细错误信息
          this.error = error.response.data.detail;
        } else {
          // 否则使用翻译的通用错误消息
          this.error = t('auth.errors.loginFailed');
        }

        throw error;
      } finally {
        this.loading = false;
      }
    },

    async fetchUserProfile() {
      try {
        console.log(t('auth.console.fetchProfileWithToken'), this.token);

        const response = await axios.get('/api/auth/me', {
          headers: {
            'Authorization': this.token
          }
        });

        console.log(t('auth.console.profileResponse'), response.data);
        this.user = response.data;
        return this.user;
      } catch (error) {
        console.error(t('auth.console.fetchProfileError'), error.response?.data || error.message);
        return null;
      }
    },

    setToken(token) {
      this.token = token;
      localStorage.setItem('token', token);
      this.fetchUserProfile(); // 自动加载用户资料
    },

    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('rememberMe');
      if (window.location.pathname !== '/login') {
        router.push('/login');
      }
    },

    async registerUser(userData) {
      this.loading = true;
      this.error = null;

      try {
        const response = await axios.post('/api/auth/register', userData);
        console.log(t('auth.console.registerSuccess'), response.data);
        return response.data;
      } catch (error) {
        console.error(t('auth.console.registerError'), error.response?.data || error.message);

        // 处理错误消息
        if (error.response?.data?.detail) {
          this.error = error.response.data.detail;
        } else {
          this.error = t('auth.errors.registerFailed');
        }

        throw error;
      } finally {
        this.loading = false;
      }
    },

    async updateUserProfile(profileData) {
      this.loading = true;
      this.error = null;

      try {
        const response = await axios.put('/api/auth/me', profileData, {
          headers: {
            'Authorization': this.token
          }
        });

        // 更新本地用户数据
        this.user = response.data;

        return response.data;
      } catch (error) {
        console.error(t('auth.console.updateProfileError'), error.response?.data || error.message);

        // 处理错误消息
        if (error.response?.data?.detail) {
          this.error = error.response.data.detail;
        } else {
          this.error = t('auth.errors.updateProfileFailed');
        }

        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 修改密码
    async changePassword(oldPassword, newPassword) {
      this.loading = true;
      this.error = null;

      try {
        const response = await axios.post('/api/auth/change-password', {
          old_password: oldPassword,
          new_password: newPassword
        }, {
          headers: {
            'Authorization': this.token
          }
        });

        return response.data;
      } catch (error) {
        console.error(t('auth.console.changePasswordError'), error.response?.data || error.message);

        // 处理错误消息
        if (error.response?.data?.detail) {
          this.error = error.response.data.detail;
        } else {
          this.error = t('auth.errors.changePasswordFailed');
        }

        throw error;
      } finally {
        this.loading = false;
      }
    },

    async uploadAvatar(file) {
      this.loading = true;
      this.error = null;

      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await axios.post('/api/auth/me/avatar', formData, {
          headers: {
            'Authorization': this.token,
            'Content-Type': 'multipart/form-data'
          }
        });

        // 更新用户头像URL
        if (this.user) {
          this.user.avatar_url = response.data.avatar_url;

          // 由于我们更新了头像，也应该重新获取一次用户信息，确保所有数据都是最新的
          await this.fetchUserProfile();
        }

        return response.data;
      } catch (error) {
        console.error(t('auth.console.uploadAvatarError'), error.response?.data || error.message);

        // 处理错误消息
        if (error.response?.data?.detail) {
          this.error = error.response.data.detail;
        } else {
          this.error = t('auth.errors.uploadAvatarFailed');
        }

        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 获取头像URL（带缓存打破参数）
    getAvatarUrl() {
      if (!this.user?.avatar_url) {
        return null;
      }

      // 添加时间戳参数，确保图片更新时浏览器不会使用缓存
      const timestamp = new Date().getTime();

      // 使用API路径访问头像
      return `${this.user.avatar_url}?t=${timestamp}`;
    }
  }
});