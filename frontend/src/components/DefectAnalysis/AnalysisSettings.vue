<template>
  <div class="analysis-settings">
    <el-card class="settings-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">高级分析设置</span>
          <div class="header-actions">
            <el-tooltip content="保存为默认设置" placement="top">
              <el-button circle size="small" type="primary" plain icon="el-icon-check" @click="saveSettings" />
            </el-tooltip>
            <el-tooltip content="重置为默认值" placement="top">
              <el-button circle size="small" type="warning" plain icon="el-icon-refresh" @click="resetSettings" />
            </el-tooltip>
          </div>
        </div>
      </template>

      <el-form label-position="top" class="settings-form">
        <el-form-item label="生成温度">
          <el-slider v-model="settings.temperature" :min="0" :max="2" :step="0.1" show-input />
          <div class="setting-description">控制结果的随机性，值越高越多样，值越低越确定</div>
        </el-form-item>

        <el-form-item label="Min P">
          <el-slider v-model="settings.min_p" :min="0" :max="1" :step="0.01" show-input />
          <div class="setting-description">避免生成低概率词，提升信息质量</div>
        </el-form-item>

        <el-form-item label="最大生成长度">
          <el-slider v-model="settings.max_tokens" :min="256" :max="4096" :step="128" show-input />
          <div class="setting-description">限制输出最大字数，防止过长响应</div>
        </el-form-item>

        <el-form-item label="Top K">
          <el-slider v-model="settings.top_k" :min="1" :max="40" :step="1" show-input />
          <div class="setting-description">每步采样中只考虑前K个高概率词</div>
        </el-form-item>

        <el-form-item label="分析提示词">
          <el-input
            v-model="settings.instruction"
            type="textarea"
            :rows="4"
            placeholder="请输入用于指导模型分析的提示词"
          />
          <div class="setting-description">该提示词将影响模型关注哪些特征</div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { ref, reactive, watch, onMounted } from 'vue';
import { useDefectsStore } from '../../store/defects';
import { ElMessage } from 'element-plus';

export default {
  name: 'AnalysisSettings',
  props: {
    defaultSettings: {
      type: Object,
      default: () => ({
        temperature: 1.0,
        min_p: 0.1,
        max_tokens: 1024,
        top_k: 10,
        instruction: "你是一位土木工程领域的专家，拥有丰富的一线公路隧道维护和运营经验。请根据以下图片，对隧道缺陷进行专业评估，指出缺陷类型、特征、位置及严重程度，给出专业意见。"
      })
    }
  },
  emits: ['update:settings', 'save'],
  setup(props, { emit }) {
    const defectsStore = useDefectsStore();

    // Clone default settings to avoid mutating props
    const settings = reactive({
      temperature: 1.0,
      min_p: 0.1,
      max_tokens: 1024,
      top_k: 10,
      instruction: "你是一位土木工程领域的专家，拥有丰富的一线公路隧道维护和运营经验。请根据以下图片，对隧道缺陷进行专业评估，指出缺陷类型、特征、位置及严重程度，给出专业意见。"
    });

    // Initialize settings
    onMounted(() => {
      // Apply default settings if available
      if (props.defaultSettings) {
        Object.keys(settings).forEach(key => {
          if (props.defaultSettings[key] !== undefined) {
            settings[key] = props.defaultSettings[key];
          }
        });
      }
    });

    // Watch for changes in defaultSettings
    watch(() => props.defaultSettings, (newDefaults) => {
      // Only update if we have valid defaults
      if (newDefaults) {
        Object.keys(settings).forEach(key => {
          if (newDefaults[key] !== undefined) {
            settings[key] = newDefaults[key];
          }
        });
      }
    }, { deep: true });

    // Emit changes to parent
    watch(settings, (newSettings) => {
      emit('update:settings', { ...newSettings });
    }, { deep: true });

    // Methods
    const saveSettings = async () => {
      try {
        await defectsStore.saveSettings({ ...settings });
        ElMessage.success('设置已保存');
        emit('save', { ...settings });
      } catch (error) {
        ElMessage.error('保存设置失败');
      }
    };

    const resetSettings = () => {
      // Reset to app defaults if no user defaults available
      const defaults = props.defaultSettings || {
        temperature: 1.0,
        min_p: 0.1,
        max_tokens: 1024,
        top_k: 10,
        instruction: "你是一位土木工程领域的专家，拥有丰富的一线公路隧道维护和运营经验。请根据以下图片，对隧道缺陷进行专业评估，指出缺陷类型、特征、位置及严重程度，给出专业意见。"
      };

      Object.keys(settings).forEach(key => {
        if (defaults[key] !== undefined) {
          settings[key] = defaults[key];
        }
      });

      ElMessage.info('设置已重置');
    };

    return {
      settings,
      saveSettings,
      resetSettings
    };
  }
}
</script>

<style scoped>
.analysis-settings {
  margin-top: 24px;
}

.settings-card {
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.settings-form {
  padding: 10px 0;
}

.el-form-item {
  margin-bottom: 24px;
}

.el-form-item__label {
  font-weight: 500;
  color: #606266;
}

.setting-description {
  font-size: 12px;
  color: #a0a0a0;
  margin-top: 4px;
}
</style>
