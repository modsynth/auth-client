import { useState, useEffect } from 'react';
import { AuthClient } from './index';

export const useAuth = (authClient: AuthClient) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await authClient.refresh();
        setIsAuthenticated(true);
      } catch {
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, [authClient]);

  const login = async (email: string, password: string) => {
    await authClient.login(email, password);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await authClient.logout();
    setIsAuthenticated(false);
  };

  return { isAuthenticated, isLoading, login, logout };
};
