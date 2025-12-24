import React, { createContext, useContext, useState, useEffect } from 'react'

interface User {
  id: string
  name: string
  role: 'admin' | 'waiter' | 'cashier'
}

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)

  const login = async (username: string, password: string): Promise<boolean> => {
    // Simulación de login - en producción conectar con backend
    const users = [
      { username: 'admin', password: 'admin', user: { id: '1', name: 'Administrador', role: 'admin' as const }},
      { username: 'mozo', password: 'mozo123', user: { id: '2', name: 'Juan Pérez', role: 'waiter' as const }},
    ]
    
    const foundUser = users.find(u => u.username === username && u.password === password)
    if (foundUser) {
      setUser(foundUser.user)
      localStorage.setItem('sopachuy_user', JSON.stringify(foundUser.user))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('sopachuy_user')
  }

  useEffect(() => {
    const savedUser = localStorage.getItem('sopachuy_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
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