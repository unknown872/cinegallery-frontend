import apiClient from './client';

export const authApi = {
  register: async ({ nom, prenom, email, password }) => {
    const { data } = await apiClient.post('/auth/register', {
      nom,
      prenom,
      email,
      password,
    });
    return data;
  },

  login: async ({ email, password }) => {
    const { data } = await apiClient.post('/auth/login', {
      email,
      password,
    });
    return data; // { token }
  },

  me: async () => {
    const { data } = await apiClient.get('/auth/me');
    return data; // { _id, nom, prenom, email, favoris, createdAt, ... }
  },
};