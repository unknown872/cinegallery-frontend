import apiClient from './client';

export const genresApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/genres');
    return data;
  },
};