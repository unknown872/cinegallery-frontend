import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth';
import { decodeToken, isTokenExpired } from '../utils/jwt';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Au montage : si token valide, on récupère le profil complet
  useEffect(() => {
    const init = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      if (isTokenExpired(token)) {
        localStorage.removeItem('token');
        setToken(null);
        setLoading(false);
        return;
      }
      try {
        const profile = await authApi.me();
        setUser(profile);
      } catch (err) {
        // Token invalide côté serveur
        localStorage.removeItem('token');
        setToken(null);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [token]);

  const login = useCallback(async (credentials) => {
    const { token: newToken } = await authApi.login(credentials);
    localStorage.setItem('token', newToken);
    setToken(newToken);
    // Le useEffect se déclenchera et chargera le profil
    return newToken;
  }, []);

  const register = useCallback(async (data) => {
    await authApi.register(data);
    return login({ email: data.email, password: data.password });
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  // Méthode pour rafraîchir le profil (utile après modif)
  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const profile = await authApi.me();
      setUser(profile);
    } catch (err) {
      console.error('Erreur refresh user:', err);
    }
  }, [token]);

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};