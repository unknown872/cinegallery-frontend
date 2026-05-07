import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { favoritesApi } from '../api/favorites';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  // Charger les favoris au login / au montage
  const loadFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavorites([]);
      return;
    }
    setLoading(true);
    try {
      const data = await favoritesApi.getAll();
      setFavorites(data);
    } catch (err) {
      console.error('Erreur chargement favoris:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  // Vérifier si une série est en favoris
  const isFavorite = useCallback(
    (serieId) => favorites.some((fav) => fav._id === serieId),
    [favorites]
  );

  // Toggle favori (avec optimistic update)
  const toggleFavorite = useCallback(
    async (serie) => {
      if (!isAuthenticated) {
        throw new Error('Vous devez être connecté');
      }

      const isFav = isFavorite(serie._id);

      // Optimistic update : on met à jour l'UI avant la réponse serveur
      if (isFav) {
        setFavorites((prev) => prev.filter((f) => f._id !== serie._id));
      } else {
        setFavorites((prev) => [...prev, serie]);
      }

      try {
        if (isFav) {
          await favoritesApi.remove(serie._id);
        } else {
          await favoritesApi.add(serie._id);
        }
      } catch (err) {
        // Rollback en cas d'erreur
        if (isFav) {
          setFavorites((prev) => [...prev, serie]);
        } else {
          setFavorites((prev) => prev.filter((f) => f._id !== serie._id));
        }
        throw err;
      }
    },
    [isAuthenticated, isFavorite]
  );

  return (
    <FavoritesContext.Provider
      value={{ favorites, loading, isFavorite, toggleFavorite, loadFavorites }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites doit être utilisé dans un FavoritesProvider');
  }
  return context;
};