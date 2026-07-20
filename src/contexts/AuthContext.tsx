import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';


interface User {
  id: string;
  email: string;
  name: string;
  workspaceId?: string;
  isVerified?: boolean;
  phone?: string;
  company?: string;
  jobTitle?: string;
  country?: string;
  photoURL?: string;
}

interface AuthContextType {
  user: User | null;
  accounts: User[];
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  logoutAll: () => void;
  verifyEmail: (code: string) => Promise<void>;
  verifyEmailByToken: (token: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  setWorkspace: (workspaceId: string) => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  switchAccount: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore session
    const storedUser = localStorage.getItem('civiltrack_user');
    const storedAccounts = localStorage.getItem('civiltrack_accounts');
    
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        if (storedAccounts) {
          setAccounts(JSON.parse(storedAccounts));
        } else {
          setAccounts([parsed]);
          localStorage.setItem('civiltrack_accounts', JSON.stringify([parsed]));
        }
      } catch (e) {
        console.error("Failed to parse stored user", e);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    // Mock login
    const mockUser: User = { id: Date.now().toString(), email, name: email.split('@')[0], isVerified: true };
    setUser(mockUser);
    localStorage.setItem('civiltrack_user', JSON.stringify(mockUser));
    
    setAccounts(prev => {
      const exists = prev.find(a => a.email === email);
      const newAccounts = exists ? prev.map(a => a.email === email ? mockUser : a) : [...prev, mockUser];
      localStorage.setItem('civiltrack_accounts', JSON.stringify(newAccounts));
      return newAccounts;
    });
  };

  const register = async (name: string, email: string, pass: string) => {
    // Mock register
    const mockUser: User = { id: Date.now().toString(), email, name, isVerified: false };
    setUser(mockUser);
    localStorage.setItem('civiltrack_user', JSON.stringify(mockUser));
    
    setAccounts(prev => {
      const exists = prev.find(a => a.email === email);
      const newAccounts = exists ? prev.map(a => a.email === email ? mockUser : a) : [...prev, mockUser];
      localStorage.setItem('civiltrack_accounts', JSON.stringify(newAccounts));
      return newAccounts;
    });

    try {
      await fetch('/api/emails/send-welcome', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      });
    } catch (e) {
      console.error("Failed to send welcome email", e);
    }
  };

  const resendVerificationEmail = async () => {
    if (user) {
      const response = await fetch('/api/emails/send-welcome', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, name: user.name }),
      });
      if (!response.ok) {
        throw new Error('Failed to send email');
      }
    }
  };

  const verifyEmailByToken = async (token: string) => {
    const response = await fetch('/api/emails/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      throw new Error('Verification failed');
    }

    if (user) {
      const updated = { ...user, isVerified: true };
      setUser(updated);
      localStorage.setItem('civiltrack_user', JSON.stringify(updated));
      
      setAccounts(prev => {
        const newAccounts = prev.map(a => a.id === updated.id ? updated : a);
        localStorage.setItem('civiltrack_accounts', JSON.stringify(newAccounts));
        return newAccounts;
      });
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('civiltrack_user');
  };
  
  const logoutAll = () => {
    setUser(null);
    setAccounts([]);
    localStorage.removeItem('civiltrack_user');
    localStorage.removeItem('civiltrack_accounts');
  };

  const verifyEmail = async (code: string) => {
    if (user) {
      const updated = { ...user, isVerified: true };
      setUser(updated);
      localStorage.setItem('civiltrack_user', JSON.stringify(updated));
      
      setAccounts(prev => {
        const newAccounts = prev.map(a => a.id === updated.id ? updated : a);
        localStorage.setItem('civiltrack_accounts', JSON.stringify(newAccounts));
        return newAccounts;
      });
    }
  };

  const resetPassword = async (email: string) => {
    // Mock reset
    try {
      await fetch('/api/emails/send-reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: email.split('@')[0] }),
      });
    } catch (e) {
      console.error("Failed to send reset password email", e);
    }
  };

  const setWorkspace = (workspaceId: string) => {
    if (user) {
      const updated = { ...user, workspaceId };
      setUser(updated);
      localStorage.setItem('civiltrack_user', JSON.stringify(updated));
      
      setAccounts(prev => {
        const newAccounts = prev.map(a => a.id === updated.id ? updated : a);
        localStorage.setItem('civiltrack_accounts', JSON.stringify(newAccounts));
        return newAccounts;
      });
    }
  };
  
  const updateProfile = async (data: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('civiltrack_user', JSON.stringify(updated));
      
      setAccounts(prev => {
        const newAccounts = prev.map(a => a.id === updated.id ? updated : a);
        localStorage.setItem('civiltrack_accounts', JSON.stringify(newAccounts));
        return newAccounts;
      });
    }
  };
  
  const switchAccount = (id: string) => {
    const target = accounts.find(a => a.id === id);
    if (target) {
      setUser(target);
      localStorage.setItem('civiltrack_user', JSON.stringify(target));
    }
  };

  return (
    <AuthContext.Provider value={{ user, accounts, isAuthenticated: !!user, isLoading, login, register, logout, logoutAll, verifyEmail, verifyEmailByToken, resendVerificationEmail, resetPassword, setWorkspace, updateProfile, switchAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
