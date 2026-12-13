import { useState } from 'react';
import { authApi } from '../api/authApi.js';
import { storageService } from '../services/storageService';
import { useShop } from '../context/ShopContext.jsx';

export function useAuth() {
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const { syncCart } = useShop();

  const login = async (email, password) => {
    setIsAuthLoading(true);
    try {
      const data = await authApi.login({ email, password });

      if (data.success) {
        storageService.setAuth(data.token, {
          name: data.name,
          email: data.email,
        });
        await syncCart();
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
        storageService.setAuth(data.token, {
          name: data.name,
          email: data.email,
        });
        await syncCart();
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
    syncCart();
  };

  return { login, signup, logout, isAuthLoading };
}
