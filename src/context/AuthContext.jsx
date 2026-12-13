import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/authApi.js';
import { storageService } from '../services/storageService.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storageService.getUser());
  const [token, setToken] = useState(() => storageService.getToken());
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const isAuthenticated = Boolean(token);

  const login = async (email, password) => {
    setIsAuthLoading(true);
    try {
      const data = await authApi.login({ email, password });

      if (data.success) {
        const userData = { name: data.name, email: data.email };
        storageService.setAuth(data.token, userData);
        setToken(data.token);
        setUser(userData);
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: err.message };
    } finally {
      setIsAuthLoading(false);
    }
  };

  const signup = async (userData) => {
    setIsAuthLoading(true);
    try {
      const data = await authApi.signup(userData);

      if (data.success) {
        const savedUser = { name: data.name, email: data.email };
        storageService.setAuth(data.token, savedUser);
        setToken(data.token);
        setUser(savedUser);
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: err.message };
    } finally {
      setIsAuthLoading(false);
    }
  };

  const logout = () => {
    storageService.clearAuth();
    storageService.saveCart([]);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAuthLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* eslint-disable react-refresh/only-export-components */
export function useAuth() {
  return useContext(AuthContext);
}
/* eslint-enable react-refresh/only-export-components */
