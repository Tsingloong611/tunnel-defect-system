<template>
  <div class="login-page">
    <div class="background-shapes">
      <div class="shape shape-1"></div>
      <div class="shape shape-2"></div>
      <div class="shape shape-3"></div>
      <div class="shape shape-4"></div>
    </div>

    <!-- 语言切换按钮 -->
    <div class="language-switcher">
      <el-dropdown @command="handleLanguageChange">
        <span class="language-dropdown-link">
          {{ currentLanguageLabel }} <el-icon class="el-icon--right"><arrow-down /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="zh-CN">中文</el-dropdown-item>
            <el-dropdown-item command="en-US">English</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <el-card class="login-card">
      <div class="logo-container">
        <img src="../assets/logo.png" alt="Logo" class="logo fade-in" />
        <h2 class="system-title fade-in-up">{{ $t('login.systemTitle') }}</h2>
        <div class="title-underline"></div>
      </div>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-position="top"
        @submit.prevent="handleLogin"
        class="login-form fade-in"
      >
        <el-form-item :label="$t('login.username')" prop="username">
          <el-input
            v-model="formData.username"
            :placeholder="$t('login.usernamePlaceholder')"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item :label="$t('login.password')" prop="password">
          <el-input
            v-model="formData.password"
            type="password"
            :placeholder="$t('login.passwordPlaceholder')"
            show-password
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item>
          <div class="remember-forgot">
            <el-checkbox v-model="rememberMe">
              <span class="remember-text">{{ $t('login.rememberMe') }}</span>
            </el-checkbox>
            <el-button type="text" class="forgot-password">{{ $t('login.forgotPassword') }}</el-button>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            @click="handleLogin"
            class="login-button"
          >
            <span v-if="!loading">{{ $t('login.loginButton') }}</span>
            <span v-else>{{ $t('login.loggingIn') }}</span>
          </el-button>
        </el-form-item>
      </el-form>

      <div class="register-link fade-in">
        {{ $t('login.noAccount') }} <el-button type="text" @click="goToRegister" class="register-button">{{ $t('login.registerNow') }}</el-button>
      </div>

      <transition name="fade">
        <div v-if="error" class="error-message shake-animation">
          <el-icon><WarningFilled /></el-icon>
          <span>{{ error }}</span>
        </div>
      </transition>
    </el-card>

    <!-- 添加调试组件 -->
    <auth-debug v-if="showDebug" />

    <div class="footer">
      <p>© 2025 {{ $t('login.systemTitle') }}</p>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, inject } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import AuthDebug from '../components/AuthDebug.vue';
import { User, Lock, WarningFilled, ArrowDown } from '@element-plus/icons-vue';
import { setLocale, getLocale } from '../utils/i18n'; // 导入 i18n 功能

export default {
  name: 'LoginPage',
  components: {
    User,
    Lock,
    WarningFilled,
    ArrowDown,
    AuthDebug
  },
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();

    // 注入i18n
    const i18n = inject('i18n');
    const { t } = i18n || { t: key => key };

    const formData = reactive({
      username: '',
      password: ''
    });

    const formRef = ref(null);
    const rememberMe = ref(false);
    const loading = computed(() => authStore.loading);
    const error = computed(() => authStore.error);

    // 当前语言及标签
    const currentLocale = ref(getLocale());
    const currentLanguageLabel = computed(() => {
      return currentLocale.value === 'zh-CN' ? '中文' : 'English';
    });

    // 处理语言切换
    const handleLanguageChange = (lang) => {
      if (setLocale(lang)) {
        currentLocale.value = lang;
        // 更新验证规则中的提示文本
        updateRules();
        // 刷新
        window.location.reload();
      }
    };

    // 定义验证规则
    const rulesRef = ref({
      username: [
        { required: true, message: t('login.validation.usernameRequired'), trigger: 'blur' },
        { min: 3, max: 20, message: t('login.validation.usernameLength'), trigger: 'blur' }
      ],
      password: [
        { required: true, message: t('login.validation.passwordRequired'), trigger: 'blur' },
        { min: 6, message: t('login.validation.passwordLength'), trigger: 'blur' }
      ]
    });

    // 计算属性返回当前规则
    const rules = computed(() => rulesRef.value);

    // 更新验证规则中的提示文本
    const updateRules = () => {
      rulesRef.value = {
        username: [
          { required: true, message: t('login.validation.usernameRequired'), trigger: 'blur' },
          { min: 3, max: 20, message: t('login.validation.usernameLength'), trigger: 'blur' }
        ],
        password: [
          { required: true, message: t('login.validation.passwordRequired'), trigger: 'blur' },
          { min: 6, message: t('login.validation.passwordLength'), trigger: 'blur' }
        ]
      };
    };

    const handleLogin = async () => {
      if (!formRef.value) return;

      await formRef.value.validate(async (valid) => {
        if (valid) {
          try {
            console.log(t('login.console.loginPrepare'));
            await authStore.loginUser({
              username: formData.username,
              password: formData.password
            });

            console.log(t('login.console.loginSuccess'));
            router.push('/dashboard');
          } catch (err) {
            console.error(t('login.console.loginFailed'), err.response?.data || err.message);
          }
        }
      });
    };

    const goToRegister = () => {
      router.push('/register');
    };

    // 开发环境为true，生产环境改为false
    const showDebug = ref(false);
    // const showDebug = ref(process.env.NODE_ENV === 'development');

    return {
      formRef,
      formData,
      rules,
      rememberMe,
      loading,
      error,
      handleLogin,
      goToRegister,
      showDebug,
      currentLocale,
      currentLanguageLabel,
      handleLanguageChange
    };
  }
}
</script>

<style scoped>
/* 导入字体 */
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;700&display=swap');

.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  font-family: 'Noto Sans SC', sans-serif;
  position: relative;
  overflow: hidden;
}

/* 语言切换按钮 */
.language-switcher {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
}

.language-dropdown-link {
  cursor: pointer;
  color: #409EFF;
  display: flex;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.9);
  padding: 8px 16px;
  border-radius: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.language-dropdown-link:hover {
  background-color: rgba(255, 255, 255, 1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 背景动画形状 */
.background-shapes {
  position: absolute;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.2;
}

.shape-1 {
  background: linear-gradient(45deg, #4169E1, #6495ED);
  width: 300px;
  height: 300px;
  top: -100px;
  right: -50px;
  animation: float 15s infinite ease-in-out;
}

.shape-2 {
  background: linear-gradient(45deg, #1E90FF, #00BFFF);
  width: 200px;
  height: 200px;
  bottom: -50px;
  left: -50px;
  animation: float 20s infinite ease-in-out reverse;
}

.shape-3 {
  background: linear-gradient(45deg, #4682B4, #87CEEB);
  width: 150px;
  height: 150px;
  top: 20%;
  left: 10%;
  animation: float 25s infinite ease-in-out;
}

.shape-4 {
  background: linear-gradient(45deg, #B0C4DE, #ADD8E6);
  width: 100px;
  height: 100px;
  bottom: 20%;
  right: 10%;
  animation: float 30s infinite ease-in-out reverse;
}

@keyframes float {
  0% {
    transform: translateY(0) rotate(0);
  }
  50% {
    transform: translateY(-20px) rotate(10deg);
  }
  100% {
    transform: translateY(0) rotate(0);
  }
}

.login-card {
  width: 420px;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1), 0 5px 15px rgba(0, 0, 0, 0.07);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  z-index: 1;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12), 0 8px 20px rgba(0, 0, 0, 0.08);
}

.logo-container {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  width: 90px;
  height: 90px;
  object-fit: contain;
  margin-bottom: 15px;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1));
  transition: transform 0.5s ease;
}

.logo:hover {
  transform: scale(1.05) rotate(5deg);
}

.system-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 10px;
  letter-spacing: 1px;
}

.title-underline {
  height: 3px;
  width: 60px;
  background: linear-gradient(90deg, #409EFF 0%, #59c2ff 100%);
  margin: 0 auto;
  border-radius: 3px;
}

.login-form {
  margin-top: 30px;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.remember-text {
  font-size: 14px;
  color: #606266;
}

.forgot-password {
  font-size: 14px;
  color: #409EFF;
  padding: 0;
  transition: all 0.3s;
}

.forgot-password:hover {
  color: #66b1ff;
  text-decoration: underline;
}

.login-button {
  width: 100%;
  height: 44px;
  font-size: 16px;
  letter-spacing: 1px;
  border-radius: 22px;
  background: linear-gradient(135deg, #409EFF 0%, #59c2ff 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
  transition: all 0.3s ease;
}

.login-button:hover {
  background: linear-gradient(135deg, #66b1ff 0%, #79d0ff 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.5);
}

.login-button:active {
  transform: translateY(1px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

/* 密码和用户名输入框设置 */
:deep(.el-input__wrapper) {
  border-radius: 8px;
  height: 44px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #409EFF;
}

:deep(.el-input__inner) {
  height: 44px;
  font-size: 15px;
}

:deep(.el-input__prefix) {
  color: #909399;
  margin-right: 10px;
}

.register-link {
  text-align: center;
  margin-top: 30px;
  color: #606266;
  font-size: 14px;
}

.register-button {
  color: #409EFF;
  font-weight: 500;
  padding: 0;
  transition: all 0.3s;
  font-size: 14px;
}

.register-button:hover {
  color: #66b1ff;
  text-decoration: underline;
}

.error-message {
  margin-top: 20px;
  padding: 12px;
  background-color: #fff0f0;
  color: #f56c6c;
  border-radius: 8px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-left: 3px solid #f56c6c;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* 自定义动画效果 */
.fade-in {
  animation: fadeIn 0.8s ease forwards;
}

.fade-in-up {
  animation: fadeInUp 0.8s ease forwards;
}

.shake-animation {
  animation: shake 0.82s cubic-bezier(.36,.07,.19,.97) both;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes shake {
  10%, 90% {
    transform: translateX(-1px);
  }
  20%, 80% {
    transform: translateX(2px);
  }
  30%, 50%, 70% {
    transform: translateX(-4px);
  }
  40%, 60% {
    transform: translateX(4px);
  }
}

.footer {
  margin-top: 30px;
  text-align: center;
  color: #909399;
  font-size: 12px;
  width: 100%;
  z-index: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-card {
    width: 90%;
    max-width: 380px;
    padding: 20px;
  }

  .logo {
    width: 70px;
    height: 70px;
  }

  .system-title {
    font-size: 20px;
  }

  .language-switcher {
    top: 10px;
    right: 10px;
  }

  .language-dropdown-link {
    padding: 6px 12px;
    font-size: 14px;
  }
}

/* 黑暗模式支持 */
@media (prefers-color-scheme: dark) {
  .login-page {
    background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
  }

  .login-card {
    background: rgba(40, 44, 52, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .language-dropdown-link {
    background-color: rgba(40, 44, 52, 0.9);
    color: #409EFF;
  }

  .language-dropdown-link:hover {
    background-color: rgba(50, 54, 62, 1);
  }

  .system-title {
    color: #e6e6e6;
  }

  :deep(.el-input__wrapper) {
    background-color: rgba(60, 65, 75, 0.5);
  }

  :deep(.el-input__inner) {
    color: #e6e6e6;
  }

  .remember-text {
    color: #c0c4cc;
  }

  .register-link {
    color: #c0c4cc;
  }

  .footer {
    color: #909399;
  }
}
</style>