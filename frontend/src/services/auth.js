import api from './api';

export const login = async (credentials) => {
  return api.post('/auth/login', credentials);
};

export const register = async (userData) => {
  return api.post('/auth/register', userData);
};

export const getUserProfile = async () => {
  return api.get('/auth/me');
};

export const updateUserProfile = async (userData) => {
  return api.put('/auth/me', userData);
};

export const changePassword = async (passwordData) => {
  return api.post('/auth/change-password', passwordData);
};