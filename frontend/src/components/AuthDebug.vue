<!-- src/components/AuthDebug.vue -->
<template>
  <div class="auth-debug">
    <h3>认证调试</h3>
    <div>
      <button @click="testLogin">测试登录</button>
      <button @click="testProfile">测试获取用户资料</button>
      <button @click="clearAuth">清除认证</button>
    </div>
    <pre>{{ debugInfo }}</pre>
  </div>
</template>

<script>
import { ref } from 'vue';
import axios from 'axios';

export default {
  setup() {
    const debugInfo = ref({
      token: localStorage.getItem('token') || '无',
      lastAction: '无',
      lastResponse: null,
      lastError: null
    });

    const testLogin = async () => {
      debugInfo.value.lastAction = '测试登录';
      try {
        const formData = new URLSearchParams();
        formData.append('username', 'test'); // 使用你的测试账号
        formData.append('password', 'test123'); // 使用你的测试密码
        formData.append('grant_type', 'password');
        formData.append('scope', '');

        const response = await axios.post('/api/auth/login', formData, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        });

        debugInfo.value.lastResponse = response.data;

        // 存储token
        const { access_token, token_type } = response.data;
        const fullToken = `${token_type} ${access_token}`;
        localStorage.setItem('token', fullToken);
        debugInfo.value.token = fullToken;
      } catch (error) {
        debugInfo.value.lastError = {
          status: error.response?.status,
          data: error.response?.data
        };
      }
    };

    const testProfile = async () => {
      debugInfo.value.lastAction = '测试获取用户资料';
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/api/auth/me', {
          headers: {
            'Authorization': token
          }
        });
        debugInfo.value.lastResponse = response.data;
      } catch (error) {
        debugInfo.value.lastError = {
          status: error.response?.status,
          data: error.response?.data
        };
      }
    };

    const clearAuth = () => {
      localStorage.removeItem('token');
      debugInfo.value.token = '已清除';
      debugInfo.value.lastAction = '清除认证';
    };

    return {
      debugInfo,
      testLogin,
      testProfile,
      clearAuth
    };
  }
}
</script>

<style scoped>
.auth-debug {
  margin: 20px;
  padding: 10px;
  border: 1px solid #ccc;
  background-color: #f5f5f5;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
pre {
  background-color: #eee;
  padding: 10px;
  overflow: auto;
}
</style>