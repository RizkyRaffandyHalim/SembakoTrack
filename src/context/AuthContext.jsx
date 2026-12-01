import { useCallback, useEffect, useState } from 'react';
import { getMeRequest, loginRequest, logoutRequest } from '../api/authApi';
import {
  clearStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../api/client';
import { AuthContext } from './authContextStore';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const resetAuth = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setStore(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const data = await getMeRequest();
      setUser(data?.user || null);
      setStore(data?.store || null);
      return true;
    } catch {
      resetAuth();
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [resetAuth]);

  useEffect(() => {
    let isMounted = true;
    setUnauthorizedHandler(resetAuth);

    getMeRequest()
      .then((data) => {
        if (!isMounted) return;
        setUser(data?.user || null);
        setStore(data?.store || null);
      })
      .catch(() => {
        if (!isMounted) return;
        resetAuth();
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
      setUnauthorizedHandler(null);
    };
  }, [resetAuth]);

  const login = useCallback(async ({ username, password, rememberMe = true }) => {
    const data = await loginRequest({ username, password, rememberMe });
    if (data?.token) {
      setStoredToken(data.token, rememberMe);
    }
    setUser(data?.user || null);
    setStore(data?.store || null);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Tetap bersihkan sesi lokal meskipun server tidak terjangkau
    } finally {
      resetAuth();
    }
  }, [resetAuth]);

  const value = {
    user,
    store,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
