import apiClient from './client';

export const seriesApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/series');
    return data;
  },

  getMine: async () => {
    const { data } = await apiClient.get('/series/me');
    return data;
  },

  getOne: async (id) => {
    const { data } = await apiClient.get(`/series/${id}`);
    return data;
  },

  create: async (formData) => {
    const { data } = await apiClient.post('/series', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  update: async (id, formData) => {
    const { data } = await apiClient.put(`/series/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  remove: async (id) => {
    const { data } = await apiClient.delete(`/series/${id}`);
    return data;
  },
};