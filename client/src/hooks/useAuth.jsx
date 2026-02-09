import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { login as loginRequest } from '../services/api.js';
import { clearSession, getStoredToken, getStoredUser, storeSession } from '../services/authService.js';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isAuthenticated = useMemo(() => Boolean(user && token), [user, token]);

  const login = async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const response = await loginRequest(credentials);
      const { token: fetchedToken, user: fetchedUser } = response.data;
      setUser(fetchedUser);
      setToken(fetchedToken);
      storeSession(fetchedToken, fetchedUser);
      return fetchedUser;
    } catch (err) {
      setError(err.response?.data?.message || 'Giriş yapılamadı.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    clearSession();
  };

  useEffect(() => {
    const storedToken = getStoredToken();
    const storedUser = getStoredUser();
    if (storedToken && storedUser) {
      setUser(storedUser);
      setToken(storedToken);
    }
  }, []);

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    error,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
