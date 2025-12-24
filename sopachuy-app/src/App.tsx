// React import not required with the new JSX transform
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { MenuManagement } from './pages/MenuManagement'
import { OrderManagement } from './pages/OrderManagement'
import { ActiveOrders } from './pages/ActiveOrders'
import { OrderHistory } from './pages/OrderHistory'
import { UserManagement } from './pages/UserManagement'
import { Sidebar } from './components/navigation/Sidebar'
import Header from './components/navigation/Header'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app min-h-screen bg-gray-50">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/*" element={<MainLayout />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

const MainLayout = () => (
  <div className="flex h-screen bg-gray-50">
    <Sidebar />
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/menu" element={<MenuManagement />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/orders" element={<OrderManagement />} />
          <Route path="/active-orders" element={<ActiveOrders />} />
          <Route path="/history" element={<OrderHistory />} />
        </Routes>
      </main>
    </div>
  </div>
)

export default App