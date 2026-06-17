<template>
  <div class="register-page">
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

    <el-card class="register-card">
      <div class="logo-container">
        <img src="../assets/logo.png" alt="Logo" class="logo" />
        <h2>{{ $t('register.title') }}</h2>
      </div>

      <el-form
        ref="registerForm"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="handleRegister"
      >
        <el-form-item :label="$t('register.username')" prop="username">
          <el-input
            v-model="form.username"
            prefix-icon="el-icon-user"
            :placeholder="$t('register.usernamePlaceholder')"
          />
        </el-form-item>

        <el-form-item :label="$t('register.email')" prop="email">
          <el-input
            v-model="form.email"
            prefix-icon="el-icon-message"
            :placeholder="$t('register.emailPlaceholder')"
          />
        </el-form-item>

        <el-form-item :label="$t('register.fullName')" prop="full_name">
          <el-input
            v-model="form.full_name"
            prefix-icon="el-icon-user"
            :placeholder="$t('register.fullNamePlaceholder')"
          />
        </el-form-item>

        <el-form-item :label="$t('register.password')" prop="password">
          <el-input
            v-model="form.password"
            prefix-icon="el-icon-lock"
            type="password"
            :placeholder="$t('register.passwordPlaceholder')"
            show-password
          />
        </el-form-item>

        <el-form-item :label="$t('register.confirmPassword')" prop="confirmPassword">
          <el-input
            v-model="form.confirmPassword"
            prefix-icon="el-icon-lock"
            type="password"
            :placeholder="$t('register.confirmPasswordPlaceholder')"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            @click="handleRegister"
            style="width: 100%"
          >
            {{ $t('register.registerButton') }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-link">
        {{ $t('register.haveAccount') }} <el-button type="text" @click="goToLogin">{{ $t('register.backToLogin') }}</el-button>
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </el-card>
  </div>
</template>

<script>
import { ref, reactive, computed, inject } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import { ElMessage } from 'element-plus';
import { setLocale, getLocale } from '../utils/i18n'; // 使用您指定的路径
import { ArrowDown } from '@element-plus/icons-vue';

export default {
  name: 'RegisterPage',
  components: {
    ArrowDown
  },
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();

    // 注入i18n
    const i18n = inject('i18n');
    const { t } = i18n || { t: key => key };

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
        window.location.reload();
      }
    };

    // Form state
    const form = reactive({
      username: '',
      email: '',
      full_name: '',
      password: '',
      confirmPassword: ''
    });

    const loading = computed(() => authStore.loading);
    const error = computed(() => authStore.error);

    // Form validation rules
    const validatePass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error(t('register.validation.passwordRequired')));
      } else {
        if (form.confirmPassword !== '') {
          registerForm.value.validateField('confirmPassword');
        }
        callback();
      }
    };

    const validatePass2 = (rule, value, callback) => {
      if (value === '') {
        callback(new Error(t('register.validation.confirmPasswordRequired')));
      } else if (value !== form.password) {
        callback(new Error(t('register.validation.passwordMismatch')));
      } else {
        callback();
      }
    };

    // 使用ref来保存规则，以便更新
    const rulesRef = ref({
      username: [
        { required: true, message: t('register.validation.usernameRequired'), trigger: 'blur' },
        { min: 3, max: 20, message: t('register.validation.usernameLength'), trigger: 'blur' }
      ],
      email: [
        { required: true, message: t('register.validation.emailRequired'), trigger: 'blur' },
        { type: 'email', message: t('register.validation.emailFormat'), trigger: 'blur' }
      ],
      full_name: [
        { required: true, message: t('register.validation.fullNameRequired'), trigger: 'blur' }
      ],
      password: [
        { required: true, message: t('register.validation.passwordRequired'), trigger: 'blur' },
        { min: 6, message: t('register.validation.passwordLength'), trigger: 'blur' },
        { validator: validatePass, trigger: 'blur' }
      ],
      confirmPassword: [
        { required: true, message: t('register.validation.confirmPasswordRequired'), trigger: 'blur' },
        { validator: validatePass2, trigger: 'blur' }
      ]
    });

    // 计算属性，获取当前规则
    const rules = computed(() => rulesRef.value);

    // 更新规则中的文本内容
    const updateRules = () => {
      rulesRef.value = {
        username: [
          { required: true, message: t('register.validation.usernameRequired'), trigger: 'blur' },
          { min: 3, max: 20, message: t('register.validation.usernameLength'), trigger: 'blur' }
        ],
        email: [
          { required: true, message: t('register.validation.emailRequired'), trigger: 'blur' },
          { type: 'email', message: t('register.validation.emailFormat'), trigger: 'blur' }
        ],
        full_name: [
          { required: true, message: t('register.validation.fullNameRequired'), trigger: 'blur' }
        ],
        password: [
          { required: true, message: t('register.validation.passwordRequired'), trigger: 'blur' },
          { min: 6, message: t('register.validation.passwordLength'), trigger: 'blur' },
          { validator: validatePass, trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: t('register.validation.confirmPasswordRequired'), trigger: 'blur' },
          { validator: validatePass2, trigger: 'blur' }
        ]
      };
    };

    // Form reference for validation
    const registerForm = ref(null);

    // Methods
    const handleRegister = async () => {
      if (!registerForm.value) return;

      await registerForm.value.validate(async (valid) => {
        if (valid) {
          try {
            await authStore.registerUser({
              username: form.username,
              email: form.email,
              full_name: form.full_name,
              password: form.password
            });

            ElMessage.success(t('register.messages.registerSuccess'));
            router.push('/login');
          } catch (error) {
            console.error(t('register.console.registerError'), error);
          }
        }
      });
    };

    const goToLogin = () => {
      router.push('/login');
    };

    return {
      form,
      rules,
      registerForm,
      loading,
      error,
      handleRegister,
      goToLogin,
      currentLocale,
      currentLanguageLabel,
      handleLanguageChange
    };
  }
}
</script>

<style scoped>
.register-page {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
  position: relative;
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

.register-card {
  width: 400px;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.logo-container {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  width: 80px;
  height: 80px;
  margin-bottom: 10px;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  color: #606266;
}

.error-message {
  margin-top: 20px;
  padding: 10px;
  background-color: #fef0f0;
  color: #f56c6c;
  border-radius: 4px;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .register-card {
    width: 90%;
    max-width: 380px;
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

/* 暗黑模式支持 */
@media (prefers-color-scheme: dark) {
  .register-page {
    background-color: #1a1a1a;
  }

  .register-card {
    background-color: #2c2c2c;
    color: #e6e6e6;
  }

  .language-dropdown-link {
    background-color: rgba(40, 44, 52, 0.9);
    color: #409EFF;
  }

  .language-dropdown-link:hover {
    background-color: rgba(50, 54, 62, 1);
  }

  .login-link {
    color: #c0c4cc;
  }
}
</style>