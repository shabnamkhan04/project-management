import React, { createContext, useEffect, useState } from 'react';
import { connectSocket, getSocket } from '../services/socket';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('accessToken'));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('refreshToken'));

  useEffect(() => {
    if (user && accessToken) connectSocket(accessToken);
    else { const s = getSocket(); if (s) s.disconnect(); }
  }, [user, accessToken]);

  const login = (authResponse) => {
    setUser(authResponse.user);
    setAccessToken(authResponse.accessToken);
    setRefreshToken(authResponse.refreshToken);
    localStorage.setItem('user', JSON.stringify(authResponse.user));
    localStorage.setItem('accessToken', authResponse.accessToken);
    localStorage.setItem('refreshToken', authResponse.refreshToken);
    connectSocket(authResponse.accessToken);
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.clear();
    const s = getSocket(); if (s) s.disconnect();
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, refreshToken, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
