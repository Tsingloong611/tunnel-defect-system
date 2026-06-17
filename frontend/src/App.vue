<template>
  <div id="app">
    <Navbar v-if="isAuthenticated" />
    <div class="container mt-4">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup>
import Navbar from './components/Common/Navbar.vue';
import { onMounted } from 'vue';
import { useAuthStore } from './store/auth';
import { storeToRefs } from 'pinia';

// 初始化 store
const authStore = useAuthStore();
const { isAuthenticated } = storeToRefs(authStore);

// 初始化时恢复 token
onMounted(() => {
  const token = localStorage.getItem('token');
  if (token) {
    authStore.setToken(token);
    authStore.fetchUserProfile();
  }
});
</script>

<style>
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}
</style>