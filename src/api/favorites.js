import apiClient from './client';

export const favoritesApi = {
  // Récupérer les favoris de l'utilisateur connecté
  getAll: async () => {
    const { data } = await apiClient.get('/favorites');
    return data;
  },

  // Ajouter une série aux favoris
  add: async (serieId) => {
    const { data } = await apiClient.post(`/favorites/${serieId}`);
    return data;
  },

  // Retirer une série des favoris
  remove: async (serieId) => {
    const { data } = await apiClient.delete(`/favorites/${serieId}`);
    return data;
  },
};