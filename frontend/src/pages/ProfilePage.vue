<template>
  <div class="profile-container">
    <div class="profile-header">
      <h1 class="profile-title">{{ $t('profile.title') }}</h1>
      <p class="profile-description">{{ $t('profile.description') }}</p>
    </div>

    <el-row :gutter="24">
      <!-- 左侧用户信息卡片 -->
      <el-col :xs="24" :sm="24" :md="8" :lg="8">
        <el-card class="profile-card" :body-style="{ padding: '0px' }" shadow="hover" v-loading="loading">
          <div class="profile-card-header">
            <div class="avatar-container" :class="{ 'is-loading': avatarLoading }">
              <el-avatar :src="avatarUrl" :size="120" class="user-avatar"></el-avatar>
              <div class="avatar-overlay" @click="triggerAvatarUpload">
                <i class="el-icon-camera"></i>
                <span>{{ $t('profile.avatar.change') }}</span>
              </div>
              <input
                type="file"
                id="avatar-upload"
                accept="image/*"
                style="display: none"
                @change="handleAvatarChange"
              />
            </div>
            <h2 class="user-name">{{ userInfo.full_name || userInfo.username }}</h2>
            <p class="user-email">{{ userInfo.email }}</p>
          </div>

          <div class="profile-card-body">
            <div class="info-item">
              <span class="info-label">{{ $t('profile.info.userId') }}</span>
              <span class="info-value">{{ userInfo.id }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ $t('profile.info.username') }}</span>
              <span class="info-value">{{ userInfo.username }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ $t('profile.info.email') }}</span>
              <span class="info-value">{{ userInfo.email }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧信息设置区域 -->
      <el-col :xs="24" :sm="24" :md="16" :lg="16">
        <el-card shadow="hover" class="settings-card">
          <el-tabs v-model="activeTab" type="border-card" class="profile-tabs">
            <!-- 基本信息标签页 -->
            <el-tab-pane :label="$t('profile.tabs.basicInfo')" name="info">
              <div class="tab-content" v-loading="loading">
                <h3 class="section-title">{{ $t('profile.sections.personalInfo.title') }}</h3>
                <p class="section-desc">{{ $t('profile.sections.personalInfo.description') }}</p>

                <el-form label-position="top" class="profile-form">
                  <el-form-item :label="$t('profile.form.username')">
                    <el-input v-model="userInfo.username" disabled>
                      <template #prefix>
                        <i class="el-icon-user"></i>
                      </template>
                    </el-input>
                    <div class="form-hint"><i class="el-icon-info"></i> {{ $t('profile.form.usernameHint') }}</div>
                  </el-form-item>

                  <el-form-item :label="$t('profile.form.email')">
                    <el-input v-model="userInfo.email" disabled>
                      <template #prefix>
                        <i class="el-icon-message"></i>
                      </template>
                    </el-input>
                    <div class="form-hint"><i class="el-icon-info"></i> {{ $t('profile.form.emailHint') }}</div>
                  </el-form-item>

                  <el-form-item :label="$t('profile.form.nickname')">
                    <el-input
                      v-model="editForm.full_name"
                      :placeholder="$t('profile.form.nicknamePlaceholder')"
                      maxlength="50"
                      show-word-limit
                    >
                      <template #prefix>
                        <i class="el-icon-edit"></i>
                      </template>
                    </el-input>
                  </el-form-item>

                  <el-form-item>
                    <el-button
                      type="primary"
                      @click="updateUserInfo"
                      :loading="loading"
                      class="submit-btn"
                    >
                      {{ $t('profile.buttons.save') }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-tab-pane>

            <!-- 修改密码标签页 -->
            <el-tab-pane :label="$t('profile.tabs.changePassword')" name="password">
              <div class="tab-content" v-loading="passwordLoading">
                <h3 class="section-title">{{ $t('profile.sections.password.title') }}</h3>
                <p class="section-desc">{{ $t('profile.sections.password.description') }}</p>

                <el-form
                  ref="passwordFormRef"
                  :model="passwordForm"
                  :rules="passwordRules"
                  label-position="top"
                  class="profile-form"
                >
                  <el-form-item :label="$t('profile.form.currentPassword')" prop="old_password">
                    <el-input
                      v-model="passwordForm.old_password"
                      type="password"
                      :placeholder="$t('profile.form.currentPasswordPlaceholder')"
                      show-password
                    >
                      <template #prefix>
                        <i class="el-icon-lock"></i>
                      </template>
                    </el-input>
                  </el-form-item>

                  <el-form-item :label="$t('profile.form.newPassword')" prop="new_password">
                    <el-input
                      v-model="passwordForm.new_password"
                      type="password"
                      :placeholder="$t('profile.form.newPasswordPlaceholder')"
                      show-password
                    >
                      <template #prefix>
                        <i class="el-icon-key"></i>
                      </template>
                    </el-input>
                    <div class="form-hint">
                      <i class="el-icon-info"></i> {{ $t('profile.form.passwordHint') }}
                    </div>
                  </el-form-item>

                  <el-form-item :label="$t('profile.form.confirmPassword')" prop="confirm_password">
                    <el-input
                      v-model="passwordForm.confirm_password"
                      type="password"
                      :placeholder="$t('profile.form.confirmPasswordPlaceholder')"
                      show-password
                    >
                      <template #prefix>
                        <i class="el-icon-check"></i>
                      </template>
                    </el-input>
                  </el-form-item>

                  <el-form-item>
                    <el-button
                      type="primary"
                      @click="changePassword"
                      :loading="passwordLoading"
                      class="submit-btn"
                    >
                      {{ $t('profile.buttons.changePassword') }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, inject } from 'vue';
import { useAuthStore } from '../store/auth';
import axios from 'axios';
import { ElMessage } from 'element-plus';

export default {
  name: "ProfilePage",
  setup() {
    // 使用i18n
    const i18n = inject('i18n');
    const { t } = i18n || { t: key => key };

    const authStore = useAuthStore();
    const loading = ref(false);
    const passwordLoading = ref(false);
    const avatarLoading = ref(false);

    // 用户信息
    const userInfo = reactive({
      id: '',
      username: '',
      email: '',
      full_name: '',
      avatar_url: null
    });

    // 编辑表单
    const editForm = reactive({
      full_name: ''
    });

    // 密码表单
    const passwordForm = reactive({
      old_password: '',
      new_password: '',
      confirm_password: ''
    });

    // 密码表单引用，用于表单验证
    const passwordFormRef = ref(null);

    // 表单验证规则
    const passwordRules = {
      old_password: [
        { required: true, message: t('profile.validation.required', { field: t('profile.form.currentPassword') }), trigger: 'blur' },
      ],
      new_password: [
        { required: true, message: t('profile.validation.required', { field: t('profile.form.newPassword') }), trigger: 'blur' },
        { min: 8, message: t('profile.validation.minLength', { field: t('profile.form.newPassword'), length: 8 }), trigger: 'blur' }
      ],
      confirm_password: [
        { required: true, message: t('profile.validation.required', { field: t('profile.form.confirmPassword') }), trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            if (value !== passwordForm.new_password) {
              callback(new Error(t('profile.validation.passwordMismatch')));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ]
    };

    // 获取头像URL（带缓存打破参数）
    const avatarUrl = computed(() => {
      // 如果用户有头像，使用带缓存打破的URL
      if (userInfo.avatar_url) {
        const timestamp = new Date().getTime();
        return `${userInfo.avatar_url}?t=${timestamp}`;
      }

      // 否则使用默认头像
      return 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png';
    });

    // 加载用户信息
    const loadUserInfo = async () => {
      loading.value = true;
      try {
        // 使用store中的用户信息
        const user = authStore.currentUser;
        if (user) {
          Object.assign(userInfo, user);
          editForm.full_name = user.full_name || '';
        } else {
          // 如果store中没有用户信息，从API获取
          await fetchUserProfile();
        }
        console.log(t('profile.console.userInfoLoaded'), userInfo);
      } catch (error) {
        console.error(t('profile.console.loadUserInfoFailed'), error);
        ElMessage.error(t('profile.messages.getUserInfoFailed'));
      } finally {
        loading.value = false;
      }
    };

    // 从API获取用户信息
    const fetchUserProfile = async () => {
      try {
        const user = await authStore.fetchUserProfile();
        if (user) {
          Object.assign(userInfo, user);
          editForm.full_name = user.full_name || '';
        }
        return user;
      } catch (error) {
        console.error(t('profile.console.fetchProfileError'), error);
        throw error;
      }
    };

    // 更新用户信息
    const updateUserInfo = async () => {
      loading.value = true;
      try {
        // 尝试使用store方法
        if (typeof authStore.updateUserProfile === 'function') {
          const updatedUser = await authStore.updateUserProfile({ full_name: editForm.full_name });
          if (updatedUser) {
            Object.assign(userInfo, updatedUser);
          }
        } else {
          // 回退到直接使用axios
          const response = await axios.put('/api/auth/me', { full_name: editForm.full_name }, {
            headers: {
              'Authorization': authStore.token
            }
          });

          // 更新本地用户信息
          if (response.status === 200) {
            userInfo.full_name = editForm.full_name;

            // 更新store中的用户信息
            if (response.data) {
              if (typeof authStore.setUser === 'function') {
                authStore.setUser(response.data);
              } else {
                // 如果setUser方法不存在，手动更新
                authStore.user = response.data;
              }
            }
          }
        }

        ElMessage({
          message: t('profile.messages.updateSuccess'),
          type: 'success',
          duration: 2000
        });
      } catch (error) {
        console.error(t('profile.console.updateUserInfoFailed'), error);
        // 检查具体的错误信息
        if (error.response) {
          console.error(t('profile.console.errorResponse'), error.response);
          ElMessage.error(error.response?.data?.detail || t('profile.messages.updateFailed', { status: error.response.status }));
        } else if (error.request) {
          ElMessage.error(t('profile.messages.serverNoResponse'));
        } else {
          ElMessage.error(t('profile.messages.requestError', { message: error.message }));
        }
      } finally {
        loading.value = false;
      }
    };

    // 修改密码
    const changePassword = async () => {
      if (!passwordFormRef.value) return;

      await passwordFormRef.value.validate(async (valid) => {
        if (!valid) {
          return false;
        }

        passwordLoading.value = true;
        try {
          // 尝试使用store方法
          if (typeof authStore.changePassword === 'function') {
            await authStore.changePassword(
              passwordForm.old_password,
              passwordForm.new_password
            );
          } else {
            // 回退到直接使用axios
            await axios.post('/api/auth/change-password', {
              old_password: passwordForm.old_password,
              new_password: passwordForm.new_password
            }, {
              headers: {
                'Authorization': authStore.token
              }
            });
          }

          // 清空密码表单
          passwordForm.old_password = '';
          passwordForm.new_password = '';
          passwordForm.confirm_password = '';

          ElMessage({
            message: t('profile.messages.passwordChangeSuccess'),
            type: 'success',
            duration: 2000
          });

          // 重置表单验证状态
          passwordFormRef.value.resetFields();
        } catch (error) {
          console.error(t('profile.console.changePasswordFailed'), error);
          ElMessage.error(error.response?.data?.detail || t('profile.messages.passwordChangeFailed'));
        } finally {
          passwordLoading.value = false;
        }
      });
    };

    // 选择头像文件
    const handleAvatarChange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        ElMessage.error(t('profile.messages.selectImageFile'));
        return;
      }

      // 验证文件大小（限制为2MB）
      if (file.size > 2 * 1024 * 1024) {
        ElMessage.error(t('profile.messages.imageSizeLimit'));
        return;
      }

      // 上传头像
      uploadAvatar(file);
    };

    // 上传头像
    const uploadAvatar = async (file) => {
      avatarLoading.value = true;
      try {
        console.log(t('profile.console.uploadAvatarStart'));
        // 尝试使用store方法
        if (typeof authStore.uploadAvatar === 'function') {
          const result = await authStore.uploadAvatar(file);
          console.log(t('profile.console.uploadAvatarSuccess'), result);

          // 更新本地用户信息
          if (authStore.user?.avatar_url) {
            userInfo.avatar_url = authStore.user.avatar_url;
          }
        } else {
          // 回退到直接使用axios
          const formData = new FormData();
          formData.append('file', file);

          const response = await axios.post('/api/auth/me/avatar', formData, {
            headers: {
              'Authorization': authStore.token,
              'Content-Type': 'multipart/form-data'
            }
          });

          console.log(t('profile.console.uploadAvatarSuccess'), response.data);

          // 更新头像URL
          if (response.data?.avatar_url) {
            userInfo.avatar_url = response.data.avatar_url;
            // 更新store中的用户信息
            if (authStore.user) {
              authStore.user.avatar_url = response.data.avatar_url;
            }
          }
        }

        // 刷新用户信息，确保获取到最新的头像URL
        await fetchUserProfile();

        ElMessage({
          message: t('profile.messages.avatarUploadSuccess'),
          type: 'success',
          duration: 2000
        });
      } catch (error) {
        console.error(t('profile.console.uploadAvatarFailed'), error);
        ElMessage.error(error.response?.data?.detail || t('profile.messages.avatarUploadFailed'));
      } finally {
        avatarLoading.value = false;
        // 清空文件输入以便重新选择同一文件
        const fileInput = document.getElementById('avatar-upload');
        if (fileInput) fileInput.value = '';
      }
    };

    // 打开文件选择对话框
    const triggerAvatarUpload = () => {
      document.getElementById('avatar-upload').click();
    };

    // 激活的标签页
    const activeTab = ref('info');

    // 生命周期钩子
    onMounted(() => {
      loadUserInfo();
    });

    return {
      userInfo,
      editForm,
      passwordForm,
      passwordRules,
      passwordFormRef,
      loading,
      passwordLoading,
      avatarLoading,
      avatarUrl,
      activeTab,
      updateUserInfo,
      changePassword,
      handleAvatarChange,
      triggerAvatarUpload
    };
  }
};
</script>

<style scoped>
/* 主容器样式 */
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 20px;
}

/* 头部区域 */
.profile-header {
  margin-bottom: 32px;
  text-align: center;
}

.profile-title {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
  position: relative;
  display: inline-block;
}

.profile-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 3px;
  background: linear-gradient(90deg, #1e3c72, #2a5298);
  border-radius: 3px;
}

.profile-description {
  color: #606266;
  font-size: 16px;
}

/* 卡片样式 */
.profile-card {
  height: 100%;
  overflow: hidden;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.profile-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-5px);
}

.profile-card-header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  padding: 30px 20px;
  text-align: center;
  color: white;
}

.avatar-container {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto 20px;
  border-radius: 60px;
  overflow: hidden;
}

.user-avatar {
  border: 4px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s ease;
  cursor: pointer;
}

.avatar-overlay i {
  font-size: 24px;
  margin-bottom: 5px;
}

.avatar-container:hover .avatar-overlay {
  opacity: 1;
}

.avatar-container.is-loading::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 1;
}

.user-name {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 5px;
}

.user-email {
  font-size: 14px;
  opacity: 0.8;
  margin: 0;
}

.profile-card-body {
  padding: 20px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  color: #909399;
  font-size: 14px;
}

.info-value {
  font-weight: 500;
  color: #303133;
}

/* 设置卡片样式 */
.settings-card {
  height: 100%;
  border-radius: 8px;
}

.profile-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.profile-tabs :deep(.el-tabs__nav) {
  border-radius: 8px 8px 0 0;
}

.profile-tabs :deep(.el-tabs__item) {
  height: 50px;
  line-height: 50px;
  font-size: 15px;
}

.profile-tabs :deep(.el-tabs__item.is-active) {
  font-weight: 600;
  color: #1e3c72;
}

.tab-content {
  padding: 24px;
}

.section-title {
  font-size: 18px;
  color: #303133;
  margin: 0 0 5px;
}

.section-desc {
  font-size: 14px;
  color: #909399;
  margin: 0 0 24px;
}

/* 表单样式 */
.profile-form {
  max-width: 600px;
}

.profile-form :deep(.el-form-item__label) {
  font-weight: 500;
  padding-bottom: 5px;
}

.profile-form :deep(.el-input__inner) {
  height: 42px;
}

.profile-form :deep(.el-input__prefix) {
  color: #909399;
}

.form-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
  display: flex;
  align-items: center;
}

.form-hint i {
  margin-right: 5px;
  font-size: 14px;
}

.submit-btn {
  min-width: 120px;
  height: 40px;
  font-size: 15px;
  border-radius: 20px;
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.submit-btn i {
  margin-right: 5px;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
}

/* 确保Element Plus的按钮内容居中 */
.el-button :deep(span) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* 响应式调整 */
@media (max-width: 991px) {
  .profile-container {
    padding: 20px 15px;
  }

  .profile-card {
    margin-bottom: 24px;
  }
}

@media (max-width: 767px) {
  .profile-header {
    margin-bottom: 24px;
  }

  .profile-title {
    font-size: 24px;
  }

  .profile-description {
    font-size: 14px;
  }

  .user-name {
    font-size: 20px;
  }

  .tab-content {
    padding: 20px 15px;
  }
}
</style>