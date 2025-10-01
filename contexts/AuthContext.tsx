import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Agent, Admin } from '../types';
import { MOCK_AGENTS, MOCK_ADMINS } from '../constants';

export type User = Agent | Admin;

interface AuthContextType {
  user: User | null;
  login: (id: number, type: 'agent' | 'admin') => void;
  logout: () => void;
  refreshUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        return JSON.parse(storedUser);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
    }
    return null;
  });

  const login = (id: number, type: 'agent' | 'admin') => {
    let loggedInUser: User | undefined;
    if (type === 'agent') {
      loggedInUser = MOCK_AGENTS.find(a => a.id === id);
    } else {
      loggedInUser = MOCK_ADMINS.find(a => a.id === id);
    }
    
    if (loggedInUser) {
      localStorage.setItem('user', JSON.stringify(loggedInUser));
      setUser(loggedInUser);
    } else {
        alert('Invalid credentials');
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    // Also clears the offline sync queue on logout
    indexedDB.deleteDatabase('stone-river-offline');
    window.location.hash = '/';
  };

  const refreshUser = (updatedUser: User) => {
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};