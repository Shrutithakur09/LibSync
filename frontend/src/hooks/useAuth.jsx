import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';

const AuthContext = createContext(null);
const AUTH_KEY = 'smart_library_token';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem(AUTH_KEY) || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('smart_library_user');

    if (token && stored) {
      const userData = JSON.parse(stored);
      setUser(userData);

      // Reconnect socket after refresh
      const socket = io('http://localhost:5000');

      socket.emit('join', {
        id: userData.id,
        role: userData.role,
      });

      window.socket = socket;
    }

    setLoading(false);

    return () => {
      if (window.socket) {
        window.socket.disconnect();
      }
    };
  }, [token]);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);

    localStorage.setItem(AUTH_KEY, authToken);
    localStorage.setItem('smart_library_user', JSON.stringify(userData));

    // Connect socket after login
    const socket = io('http://localhost:5000');

    socket.emit('join', {
      id: userData.id,
      role: userData.role,
    });

    window.socket = socket;
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('smart_library_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    if (window.socket) {
      window.socket.disconnect();
    }

    setUser(null);
    setToken('');

    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem('smart_library_user');
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      updateUser,
      logout,
    }),
    [user, token, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};