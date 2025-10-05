import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '../types/user';
import { USER_TYPE } from '../utils/constants';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (registerData: any) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
  isRegisteredUser: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isAdmin = user?.userType === USER_TYPE.ADMIN;
  const isRegisteredUser = user?.userType === USER_TYPE.REGISTERED;

  const login = async (email: string, password: string): Promise<boolean> => {
    const response = await authService.login({ email, password });
    
    if (response.isSuccess && response.user) {
      setUser(response.user);
      setIsAuthenticated(true);
      return true;
    } else {
      throw new Error(response.message || 'Neispravni podaci za prijavu');
    }
  };

  const register = async (registerData: any): Promise<boolean> => {
    const response = await authService.register(registerData);
    
    if (response.isSuccess && response.user) {
      setUser(response.user);
      setIsAuthenticated(true);
      return true;
    } else {
      throw new Error(response.message || 'Registracija neuspješna');
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const refreshUser = async () => {
    try {
      const response = await authService.getCurrentUser();
      if (response && response.isSuccess && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Refresh user error:', error);
      logout();
    }
  };

  const checkAuthStatus = () => {
    const token = authService.getToken();
    const userData = authService.getUser();
    
    if (token && userData) {
      setUser(userData);
      setIsAuthenticated(true);

      refreshUser();
    } else {
      setUser(null);
      setIsAuthenticated(false);
    }
    
    setIsLoading(false);
  };

  useEffect(() => {
    checkAuthStatus();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'authToken' || e.key === 'user') {
        checkAuthStatus();
      }
    };

    const handleAuthChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authChanged', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authChanged', handleAuthChange);
    };
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
    isAdmin,
    isRegisteredUser,
  };

  return (
    <AuthContext value={value}>
      {children}
    </AuthContext>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};