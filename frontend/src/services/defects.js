import api from './api';

export const analyzeDefect = async (formData) => {
  return api.post('/defects/analyze', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const getSettings = async () => {
  return api.get('/defects/settings');
};

export const saveSettings = async (settings) => {
  return api.post('/defects/settings', settings);
};