import { createRouter, createWebHistory } from 'vue-router';
import LoginPage from '../pages/LoginPage.vue';
import RegisterPage from '../pages/RegisterPage.vue';
import DashboardPage from '../pages/DashboardPage.vue';
import AnalysisPage from '../pages/AnalysisPage.vue';
import HistoryPage from '../pages/HistoryPage.vue';
import ProfilePage from "@/pages/ProfilePage.vue";

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterPage,
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/analysis',
    name: 'Analysis',
    component: AnalysisPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/history',
    name: 'History',
    component: HistoryPage,
    meta: { requiresAuth: true }
  },
  {
  path: '/profile',
  name: 'Profile',
  component: ProfilePage,
  meta: { requiresAuth: true }
}
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token');
  const isAuthenticated = !!token;

  // 添加一些调试日志
  console.log('Navigation to:', to.path);
  console.log('Is authenticated:', isAuthenticated);

  // 需要认证的页面
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);

  if (requiresAuth && !isAuthenticated) {
    console.log('Redirecting to login because auth is required');
    next('/login');
  } else if (to.path === '/login' && isAuthenticated) {
    console.log('Already logged in, redirecting to dashboard');
    next('/dashboard');
  } else {
    next();
  }
});

export default router;