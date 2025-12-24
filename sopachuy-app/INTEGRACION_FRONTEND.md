# 🎨 Guía de Integración Frontend

## Cómo usar las mejoras en tu código React

---

## 1. Proteger Rutas con ProtectedRoute

### Importar el componente

```tsx
import { ProtectedRoute } from './components/ProtectedRoute';
```

### Uso básico (solo usuarios autenticados)

```tsx
<Route 
  path="/dashboard" 
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  } 
/>
```

### Proteger por roles específicos

```tsx
// Solo administradores
<Route 
  path="/admin" 
  element={
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminPanel />
    </ProtectedRoute>
  } 
/>

// Administradores y cajeros
<Route 
  path="/reports" 
  element={
    <ProtectedRoute allowedRoles={['admin', 'cashier']}>
      <Reports />
    </ProtectedRoute>
  } 
/>

// Administradores y meseros
<Route 
  path="/orders" 
  element={
    <ProtectedRoute allowedRoles={['admin', 'waiter']}>
      <OrderManagement />
    </ProtectedRoute>
  } 
/>
```

### Ejemplo completo en App.tsx

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<Login />} />
        
        {/* Rutas protegidas - cualquier usuario autenticado */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          
          {/* Solo admin */}
          <Route 
            path="menu" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MenuManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin y meseros */}
          <Route 
            path="orders" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'waiter']}>
                <OrderManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin y cajeros */}
          <Route 
            path="reports" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'cashier']}>
                <Reports />
              </ProtectedRoute>
            } 
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 2. Manejo de Errores con ApiError

### Importar la clase

```typescript
import { ApiError } from './services/api';
```

### Uso en componentes

```tsx
import { useState } from 'react';
import { ApiError } from './services/api';
import { orderService } from './services/orderService';

function CreateOrder() {
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (orderData) => {
    setLoading(true);
    setError('');
    
    try {
      await orderService.createOrder(orderData);
      // Éxito
      alert('Pedido creado exitosamente');
    } catch (err) {
      if (err instanceof ApiError) {
        // Error de API
        switch (err.status) {
          case 400:
            // Error de validación
            setError('Datos inválidos: ' + err.message);
            if (err.details) {
              console.log('Detalles:', err.details);
            }
            break;
          case 401:
            // No autenticado (ya redirige automáticamente)
            setError('Sesión expirada');
            break;
          case 403:
            // Sin permisos
            setError('No tienes permisos para esta acción');
            break;
          case 429:
            // Rate limit excedido
            setError('Demasiadas solicitudes, espera un momento');
            break;
          default:
            setError('Error al crear pedido: ' + err.message);
        }
      } else {
        // Error de red u otro
        setError('Error de conexión');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && <div className="error">{error}</div>}
      <button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Creando...' : 'Crear Pedido'}
      </button>
    </div>
  );
}
```

### Manejo global de errores

```tsx
// ErrorBoundary.tsx
import { Component, ReactNode } from 'react';
import { ApiError } from './services/api';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    if (error instanceof ApiError) {
      console.error('API Error:', {
        status: error.status,
        message: error.message,
        details: error.details
      });
    } else {
      console.error('Error:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-page">
          <h1>Algo salió mal</h1>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Recargar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

## 3. Actualizar Login para usar nuevos tokens

### Antes

```tsx
const handleLogin = async (credentials) => {
  const response = await authService.login(credentials);
  // response.token
  // response.user
};
```

### Después

```tsx
const handleLogin = async (credentials) => {
  try {
    const response = await authService.login(credentials);
    // response.accessToken
    // response.refreshToken
    // response.user
    
    // Los tokens se guardan automáticamente
    navigate('/dashboard');
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 429) {
        setError('Demasiados intentos. Espera 15 minutos.');
      } else {
        setError('Credenciales inválidas');
      }
    }
  }
};
```

---

## 4. Actualizar Logout

### Antes

```tsx
const handleLogout = () => {
  authService.logout();
  navigate('/login');
};
```

### Después

```tsx
const handleLogout = async () => {
  try {
    await authService.logout(); // Ahora es async
    navigate('/login');
  } catch (error) {
    // Incluso si falla, limpia el storage local
    console.error('Error en logout:', error);
    navigate('/login');
  }
};
```

---

## 5. Validación de Formularios

### Validación de contraseñas

```tsx
const validatePassword = (password: string): string | null => {
  if (password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres';
  }
  
  if (!/[a-z]/.test(password)) {
    return 'La contraseña debe contener al menos una minúscula';
  }
  
  if (!/[A-Z]/.test(password)) {
    return 'La contraseña debe contener al menos una mayúscula';
  }
  
  if (!/\d/.test(password)) {
    return 'La contraseña debe contener al menos un número';
  }
  
  return null; // Válida
};

// Uso en componente
const [passwordError, setPasswordError] = useState('');

const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const password = e.target.value;
  const error = validatePassword(password);
  setPasswordError(error || '');
};
```

### Indicador de fortaleza de contraseña

```tsx
function PasswordStrength({ password }: { password: string }) {
  const getStrength = () => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
  };

  const strength = getStrength();
  const colors = ['red', 'orange', 'yellow', 'lightgreen', 'green'];
  const labels = ['Muy débil', 'Débil', 'Regular', 'Fuerte', 'Muy fuerte'];

  return (
    <div>
      <div 
        style={{ 
          width: `${strength * 20}%`, 
          backgroundColor: colors[strength - 1],
          height: '4px',
          transition: 'all 0.3s'
        }} 
      />
      <span>{labels[strength - 1]}</span>
    </div>
  );
}
```

---

## 6. Mostrar Mensajes de Rate Limiting

```tsx
function LoginForm() {
  const [rateLimitError, setRateLimitError] = useState<number | null>(null);

  useEffect(() => {
    if (rateLimitError) {
      const timer = setInterval(() => {
        setRateLimitError(prev => prev ? prev - 1 : null);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [rateLimitError]);

  const handleLogin = async (credentials) => {
    try {
      await authService.login(credentials);
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        setRateLimitError(900); // 15 minutos en segundos
      }
    }
  };

  return (
    <div>
      {rateLimitError && (
        <div className="alert alert-warning">
          Demasiados intentos. Espera {Math.floor(rateLimitError / 60)} minutos
        </div>
      )}
      {/* Formulario */}
    </div>
  );
}
```

---

## 7. Hook personalizado para autenticación

```tsx
// useAuth.ts
import { useState, useEffect } from 'react';
import { authService } from './services/authService';
import { User } from './types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const hasRole = (roles: string[]) => {
    return user ? roles.includes(user.role) : false;
  };

  return {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    hasRole
  };
}

// Uso en componente
function MyComponent() {
  const { user, isAuthenticated, hasRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div>
      <h1>Bienvenido {user.name}</h1>
      {hasRole(['admin']) && (
        <button>Panel de Admin</button>
      )}
    </div>
  );
}
```

---

## 8. Componente de Loading durante renovación de token

```tsx
// TokenRefreshIndicator.tsx
import { useState, useEffect } from 'react';

export function TokenRefreshIndicator() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Escuchar evento personalizado de renovación
    const handleRefreshStart = () => setIsRefreshing(true);
    const handleRefreshEnd = () => setIsRefreshing(false);

    window.addEventListener('token-refresh-start', handleRefreshStart);
    window.addEventListener('token-refresh-end', handleRefreshEnd);

    return () => {
      window.removeEventListener('token-refresh-start', handleRefreshStart);
      window.removeEventListener('token-refresh-end', handleRefreshEnd);
    };
  }, []);

  if (!isRefreshing) return null;

  return (
    <div className="token-refresh-indicator">
      Renovando sesión...
    </div>
  );
}
```

---

## 9. Checklist de Integración

```
□ Importar ProtectedRoute en App.tsx
□ Envolver rutas protegidas con ProtectedRoute
□ Configurar allowedRoles para cada ruta
□ Actualizar handleLogin para ser async
□ Actualizar handleLogout para ser async
□ Agregar manejo de ApiError en formularios
□ Implementar validación de contraseñas
□ Agregar indicador de fortaleza de contraseña
□ Manejar errores de rate limiting
□ Probar flujo completo de autenticación
□ Probar renovación automática de tokens
□ Probar redirección en sesión expirada
```

---

## 10. Testing

```tsx
// Ejemplo de test con las nuevas mejoras
import { render, screen, waitFor } from '@testing-library/react';
import { ApiError } from './services/api';
import { CreateOrder } from './components/CreateOrder';

describe('CreateOrder', () => {
  it('muestra error de validación', async () => {
    // Mock del servicio que lanza ApiError
    jest.spyOn(orderService, 'createOrder').mockRejectedValue(
      new ApiError('Datos inválidos', 400, [
        { field: 'table_number', message: 'Requerido' }
      ])
    );

    render(<CreateOrder />);
    
    // Simular submit
    const button = screen.getByText('Crear Pedido');
    button.click();

    // Verificar que se muestra el error
    await waitFor(() => {
      expect(screen.getByText(/Datos inválidos/)).toBeInTheDocument();
    });
  });
});
```

---

## 📚 Recursos Adicionales

- **Componente ProtectedRoute**: `src/components/ProtectedRoute.tsx`
- **Clase ApiError**: `src/services/api.ts`
- **Auth Service**: `src/services/authService.ts`
- **Tipos**: `src/types/index.d.ts`

---

## 🎉 ¡Listo!

Tu frontend ahora está integrado con todas las mejoras de seguridad.
