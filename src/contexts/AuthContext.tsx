import React, { createContext, useContext, useState, useCallback } from 'react';
import { mockUser, type User } from '@/lib/mockData';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateBudget: (budget: number) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (_email: string, _password: string) => {
    // Simulated auth — in production, call backend API
    await new Promise(r => setTimeout(r, 800));
    setUser(mockUser);
    return true;
  }, []);

  const register = useCallback(async (name: string, email: string, _password: string) => {
    await new Promise(r => setTimeout(r, 800));
    setUser({ ...mockUser, name, email });
    return true;
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const updateBudget = useCallback((budget: number) => {
    setUser(prev => prev ? { ...prev, monthlyBudget: budget } : null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, updateBudget }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
