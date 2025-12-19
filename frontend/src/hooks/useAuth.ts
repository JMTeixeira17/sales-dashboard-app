import { useState, useCallback, useEffect } from 'react';
import api, { setAccessToken, clearAccessToken, getAccessToken } from '../api/axios';

interface User {
  id: number;
  email: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const checkAuth = async () => {
      const token = getAccessToken();
      
      if (!token) {
        try {
          const response = await api.post('/auth/refresh');
          setAccessToken(response.data.accessToken);
          
          setAuthState({
            user: { id: 0, email: 'usuario@example.com' },
            isAuthenticated: true,
            isLoading: false,
          });
        } catch {
          setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      } else {
        setAuthState(prev => ({
          ...prev,
          isAuthenticated: true,
          isLoading: false,
        }));
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    
    setAccessToken(response.data.accessToken);
    setAuthState({
      user: response.data.user,
      isAuthenticated: true,
      isLoading: false,
    });

    return response.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
    } finally {
      clearAccessToken();
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  }, []);

  return {
    ...authState,
    login,
    logout,
  };
}
