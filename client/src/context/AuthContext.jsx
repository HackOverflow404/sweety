import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getToken, setToken, setUnauthorizedHandler } from '../api/client.js';
import { authApi } from '../api/endpoints.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "checking" if there's a saved token to verify.
  const [checkingSession, setCheckingSession] = useState(() => Boolean(getToken()));

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  useEffect(() => {
    if (!getToken()) return;
    authApi
      .me()
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => logout())
      .finally(() => setCheckingSession(false));
  }, [logout]);

  const startSession = useCallback(({ user: sessionUser, token }) => {
    setToken(token);
    setUser(sessionUser);
    return sessionUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      checkingSession,
      login: async (credentials) => startSession(await authApi.login(credentials)),
      register: async (details) => startSession(await authApi.register(details)),
      logout,
    }),
    [user, checkingSession, startSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
