import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const menuItems = [
  { path: '/', icon: 'dashboard', label: 'Dashboard' },
  { path: '/menu', icon: 'menu', label: 'Menú' },
  { path: '/orders', icon: 'order', label: 'Nuevo Pedido' },
  { path: '/active-orders', icon: 'active', label: 'Pedidos Activos' },
  { path: '/history', icon: 'history', label: 'Historial' },
]

const Icon = ({ name, className = 'w-6 h-6' }: { name: string; className?: string }) => {
  const common: React.SVGProps<SVGSVGElement> = { className, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (name) {
    case 'dashboard':
      return (
        <svg {...common} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="7" height="8" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="13" width="7" height="6" rx="1" />
        </svg>
      )
    case 'menu':
      return (
        <svg {...common} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      )
    case 'order':
      return (
        <svg {...common} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
          <circle cx="10" cy="20" r="1" />
          <circle cx="18" cy="20" r="1" />
        </svg>
      )
    case 'active':
      return (
        <svg {...common} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 6v6l4 2" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      )
    case 'history':
      return (
        <svg {...common} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7h18M6 7v10a3 3 0 003 3h6a3 3 0 003-3V7" />
          <path d="M9 3v4M15 3v4" />
        </svg>
      )
    case 'users':
      return (
        <svg {...common} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      )
    default:
      return <svg {...common} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /></svg>
  }
}

export const Sidebar: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState<boolean>(false)

  useEffect(() => {
    const saved = localStorage.getItem('sopachuy_sidebar_collapsed')
    if (saved) setCollapsed(saved === '1')
  }, [])

  useEffect(() => {
    localStorage.setItem('sopachuy_sidebar_collapsed', collapsed ? '1' : '0')
  }, [collapsed])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const filteredMenuItems = menuItems.filter(item => {
    if (user?.role === 'admin') return true;
    
    // Waiter permissions
    if (user?.role === 'waiter') {
      return ['/', '/orders', '/active-orders'].includes(item.path);
    }
    
    // Cashier permissions
    if (user?.role === 'cashier') {
      return ['/', '/orders', '/active-orders', '/history'].includes(item.path);
    }
    
    return false;
  });

  // Add Users menu for admin
  const finalMenuItems = user?.role === 'admin' 
    ? [...filteredMenuItems, { path: '/users', icon: 'users', label: 'Usuarios' }] 
    : filteredMenuItems;

  return (
    <div className={`${collapsed ? 'w-20' : 'w-64'} bg-red-800 text-white h-screen flex flex-col transition-all duration-200 flex-shrink-0`}>
      {/* Logo */}
      <div className="p-4 border-b border-red-700 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold">S</span>
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-2xl font-bold text-white font-display">Sopachuy</h1>
              <p className="text-red-200 text-sm">Churrasquería</p>
            </div>
          )}
        </div>
        <button
          aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          onClick={() => setCollapsed(prev => !prev)}
          className="p-2 rounded hover:bg-red-700/40 focus:outline-none"
        >
          <span className="text-lg">{collapsed ? '➡️' : '⬅️'}</span>
        </button>
      </div>

      {/* Menú Navigation */}
      <nav className="flex-1 px-2 py-4">
        <ul className="space-y-2">
          {finalMenuItems.map(item => {
            const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  title={item.label}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors text-sm ${
                    active ? 'bg-red-700 text-white shadow-inner' : 'text-red-100 hover:bg-red-700 hover:text-white'
                  }`}
                >
                  <span className="w-8 text-center text-red-100">
                    <Icon name={item.icon} className="w-5 h-5" />
                  </span>
                  <span className={`font-medium truncate ${collapsed ? 'hidden' : 'block'}`}>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Info */}
      <div className="p-3 border-t border-red-700">
        <div className={`flex items-center justify-between ${collapsed ? 'flex-col gap-2' : ''}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
            </div>
            {!collapsed && (
              <div>
                <p className="text-sm font-medium">{user?.name}</p>
                <span className="inline-block mt-1 text-xs px-2 py-1 rounded-full bg-red-700/30 text-red-100">
                  {user?.role === 'admin' ? 'ADMIN' : user?.role === 'cashier' ? 'CASHIER' : 'MOZO'}
                </span>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="text-red-200 hover:text-white p-2 rounded transition-colors"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <span className="text-lg">🚪</span>
          </button>
        </div>
      </div>
    </div>
  )
}
