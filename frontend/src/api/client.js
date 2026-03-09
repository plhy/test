import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' }
});

export const getStatus = () => api.get('/status');
export const getSettings = () => api.get('/settings');
export const postSettings = (data) => api.post('/settings', data);
export const getPredict = () => api.get('/predict');
export const postPredict = () => api.post('/predict');
export const getHistory = () => api.get('/history');
export const postHistory = (data) => api.post('/history', data);
export const importFile = (formData) =>
  api.post('/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export default api;
