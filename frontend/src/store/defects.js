import { defineStore } from 'pinia';
import { analyzeDefect, getSettings, saveSettings } from '../services/defects';
import { getHistory, getHistoryDetail, deleteHistory, getHistoryStats } from '../services/history';

export const useDefectsStore = defineStore('defects', {
  state: () => ({
    loading: false,
    error: null,
    currentAnalysis: null,
    settings: null
  }),

  actions: {
    async analyzeDefect({ file, settings }) {
      this.loading = true;
      this.error = null;

      try {
        // Create FormData
        const formData = new FormData();
        formData.append('file', file);

        // Add settings as JSON string
        if (settings) {
          formData.append('settings_json', JSON.stringify(settings));
        }

        const result = await analyzeDefect(formData);
        this.currentAnalysis = result;
        return result;
      } catch (error) {
        this.error = error.response?.data?.detail || 'Analysis failed';
        console.error('Analysis error:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async getSettings() {
      this.loading = true;

      try {
        const settings = await getSettings();
        this.settings = settings;
        return settings;
      } catch (error) {
        console.error('Failed to get settings:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async saveSettings(settings) {
      this.loading = true;

      try {
        await saveSettings(settings);
        this.settings = settings;
      } catch (error) {
        console.error('Failed to save settings:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async getHistory(skip = 0, limit = 10) {
      this.loading = true;

      try {
        const records = await getHistory(skip, limit);
        return {
          records,
          total: records.length + skip // This is a placeholder; actual API should return total count
        };
      } catch (error) {
        console.error('Failed to get history:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async getHistoryDetail(recordId) {
      this.loading = true;

      try {
        return await getHistoryDetail(recordId);
      } catch (error) {
        console.error('Failed to get history detail:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async deleteHistoryRecord(recordId) {
      this.loading = true;

      try {
        await deleteHistory(recordId);
      } catch (error) {
        console.error('Failed to delete history record:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async getHistoryStats() {
      this.loading = true;

      try {
        return await getHistoryStats();
      } catch (error) {
        console.error('Failed to get history stats:', error);
        // Return default values if API fails
        return {
          total_records: 0,
          today_records: 0,
          week_records: 0,
          unique_tags: 0
        };
      } finally {
        this.loading = false;
      }
    }
  }
});