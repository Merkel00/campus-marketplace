import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/api';
import { clearStoredAuth, getStoredToken, getStoredUser, setStoredAuth } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken());
  const [user, setUser] = useState(getStoredUser());
  const [isLoading, setIsLoading] = useState(Boolean(getStoredToken()));

  useEffect(() => {
    async function loadCurrentUser() {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await apiRequest('/auth/me');
        setUser(data.user);
        setStoredAuth(token, data.user);
      } catch (_error) {
        clearStoredAuth();
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadCurrentUser();
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isLoading,
      async login(credentials) {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify(credentials),
        });
        setToken(data.token);
        setUser(data.user);
        setStoredAuth(data.token, data.user);
        return data;
      },
      async register(payload) {
        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        // Registration now requires email verification first
        // Return email for verification page
        return { email: data.email, fullName: data.fullName };
      },
      logout() {
        clearStoredAuth();
        setToken(null);
        setUser(null);
      },
      refreshUser(nextUser) {
        setUser(nextUser);
        if (token) {
          setStoredAuth(token, nextUser);
        }
      },
    }),
    [token, user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}
