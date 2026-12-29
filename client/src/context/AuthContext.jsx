import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authRequest, fetchMe } from '../data/api';

const AuthContext = createContext(null);
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => load('vegam_user', null));
  const [token, setToken] = useState(() => localStorage.getItem('vegam_token') || '');

  useEffect(() => {
    if (token) localStorage.setItem('vegam_token', token); else localStorage.removeItem('vegam_token');
  }, [token]);
  useEffect(() => {
    if (user) localStorage.setItem('vegam_user', JSON.stringify(user)); else localStorage.removeItem('vegam_user');
  }, [user]);

  // Validate a saved session on load; clear it if the server rejects it.
  useEffect(() => {
    if (!token) return;
    fetchMe(token).then((me) => setUser(me)).catch(() => { setToken(''); setUser(null); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    const data = await authRequest('/api/auth/login', { email, password });
    setToken(data.token); setUser(data.user);
    return data.user;
  };
  const signup = async (payload) => {
    const data = await authRequest('/api/auth/signup', payload);
    setToken(data.token); setUser(data.user);
    return data.user;
  };
  const logout = () => { setToken(''); setUser(null); };

  const value = useMemo(() => ({ user, token, login, signup, logout, isAdmin: user?.role === 'admin' }), [user, token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
