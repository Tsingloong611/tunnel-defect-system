import api from './api';

export const getHistory = async (skip = 0, limit = 10) => {
  return api.get(`/history?skip=${skip}&limit=${limit}`);
};

export const getHistoryDetail = async (recordId) => {
  return api.get(`/history/${recordId}`);
};

export const deleteHistory = async (recordId) => {
  return api.delete(`/history/${recordId}`);
};

export const getHistoryStats = async () => {
  return api.get('/history/stats');
};