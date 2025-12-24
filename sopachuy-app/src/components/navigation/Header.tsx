import React from 'react'
import { useAuth } from '../../contexts/AuthContext'

export const Header: React.FC = () => {
  const { user } = useAuth();

  const initials = (name?: string) => {
    if (!name) return 'US';
    const parts = name.trim().split(/\s+/);
    const first = parts[0]?.[0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] || '' : '';
    return (first + last).toUpperCase();
  };

  const roleLabel = (role?: string) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'cashier': return 'Cajero';
      case 'waiter': return 'Mesero';
      default: return '';
    }
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b">
      <div className="flex items-center space-x-4">
        <button className="text-gray-600 hover:text-gray-800 lg:hidden">☰</button>
        <h2 className="text-xl font-semibold text-gray-800">Sopachuy</h2>
        <span className="text-sm text-gray-500">Panel de control</span>
      </div>

      <div className="flex items-center space-x-4">
        <input
          type="search"
          placeholder="Buscar..."
          className="hidden md:block border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring"
        />
        <div className="flex items-center space-x-3">
          <button className="p-2 rounded-full hover:bg-gray-100">🔔</button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
              {initials(user?.name)}
            </div>
            <span className="text-sm text-gray-700">{user?.name || 'Usuario'}</span>
            {user?.role && (
              <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">{roleLabel(user.role)}</span>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
