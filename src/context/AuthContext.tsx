import { createContext, useContext, type ReactNode } from 'react';
import type { User } from '@/types';

// Default guest user for all students
const guestUser: User = {
  id: 'guest-student',
  username: 'Student',
  email: 'student@studentgpt.local',
  passwordHash: '',
  createdAt: new Date().toISOString(),
};

interface AuthContextType {
  user: User;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <AuthContext.Provider value={{ user: guestUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
