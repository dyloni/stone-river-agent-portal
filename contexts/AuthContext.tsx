import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Agent, Admin } from '../types';
import * as firebaseService from '../utils/firebaseService';

export type User = Agent | Admin;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This simulates onAuthStateChanged
    const unsubscribe = firebaseService.onAuthStateChanged((loggedInUser) => {
      setUser(loggedInUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    await firebaseService.signInWithEmailAndPassword(email, password);
    // The onAuthStateChanged listener will handle setting the user state
  };

  const logout = () => {
    firebaseService.signOut();
    // The onAuthStateChanged listener will handle clearing the user state
    window.location.hash = '/';
  };

  const refreshUser = (updatedUser: User) => {
      // In a real app, this might not be needed if all user updates come from the backend.
      // For the simulation, this keeps the local user object in sync with profile updates.
      setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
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