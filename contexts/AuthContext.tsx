import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { UserProfile } from '../types';
import { mockApi } from '../services/mockApi';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (username: string, pass: string) => Promise<void>;
  signup: (username: string, email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  updateAvatar: (avatarUrl: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      setLoading(true);
      // In a real app, you'd get the session from Supabase
      const { user } = await mockApi.getSession();
      setUser(user ?? null);
    } catch (error) {
      console.error('Error fetching session:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (username: string, pass: string) => {
    const { user } = await mockApi.login(username, pass);
    setUser(user);
  };

  const signup = async (username: string, email: string, pass: string) => {
    const { user } = await mockApi.signup(username, email, pass);
    setUser(user);
  };

  const logout = async () => {
    await mockApi.logout();
    setUser(null);
  };
  
  const updateAvatar = async (avatarUrl: string) => {
      if (!user) throw new Error("User not authenticated");
      const updatedUser = await mockApi.updateUserProfile(user.id, { avatarUrl });
      setUser(updatedUser);
  };

  const value = { user, loading, login, signup, logout, updateAvatar };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};