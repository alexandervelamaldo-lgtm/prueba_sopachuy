import React, { createContext, useContext, useState, useEffect } from 'react'
import { User, LoginCredentials } from '../types'
import { authService } from '../services/authService'

interface AuthContextType {
  user: User | null
  login: (credentials: LoginCredentials) => Promise<boolean>
  logout: () => void
  refresh: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    const response = await authService.login(credentials);
    setUser(response.user);
    return true;
  }

  const logout = () => {
    authService.logout();
    setUser(null)
  }

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, [])

  const refresh = () => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
