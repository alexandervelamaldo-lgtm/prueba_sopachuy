import React, { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import { User } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const UserManagement: React.FC = () => {
  const { user: currentUser, refresh } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    setUsers(userService.getUsers());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const editedId = formData.id;
      if (editedId) {
        const updates: Partial<User> = { ...formData };
        if (!updates.password || String(updates.password).trim() === '') {
          delete (updates as any).password;
        }
        const updated = userService.updateUser(editedId, updates);
        if (currentUser && updated.id === currentUser.id) {
          localStorage.setItem('sopachuy_user', JSON.stringify(updated));
          localStorage.setItem('sopachuy_active_user', JSON.stringify(updated));
        }
      } else {
        if (!formData.username || !formData.password || !formData.name || !formData.role) return;
        userService.createUser(formData as Omit<User, 'id'>);
      }
      setIsEditing(false);
      setFormData({});
      loadUsers();
      if (currentUser && editedId === currentUser.id) {
        refresh();
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Eliminar usuario?')) {
      try {
        userService.deleteUser(id);
        loadUsers();
      } catch (error: any) {
        alert(error.message);
      }
    }
  };

  if (currentUser?.role !== 'admin') {
    return <div className="p-6 text-red-600">Acceso denegado. Solo administradores.</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Gestión de Usuarios</h1>
          <p className="text-gray-600">Administra el personal del restaurante</p>
        </div>
        <button onClick={() => setIsEditing(true)} className="btn-primary">
          + Nuevo Usuario
        </button>
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{formData.id ? 'Editar' : 'Nuevo'} Usuario</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium">Nombre Completo</label>
                <input 
                  className="input-field w-full border p-2 rounded" 
                  value={formData.name || ''} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Usuario (Login)</label>
                <input 
                  className="input-field w-full border p-2 rounded" 
                  value={formData.username || ''} 
                  onChange={e => setFormData({...formData, username: e.target.value})}
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Contraseña</label>
                <input 
                  type="password"
                  className="input-field w-full border p-2 rounded" 
                  value={formData.password || ''} 
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  required={!formData.id}
                  placeholder={formData.id ? '(Dejar en blanco para no cambiar)' : ''}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Rol</label>
                <select 
                  className="input-field w-full border p-2 rounded"
                  value={formData.role || 'waiter'}
                  onChange={e => setFormData({...formData, role: e.target.value as any})}
                >
                  <option value="waiter">Mozo / Mesero</option>
                  <option value="cashier">Cajero</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border rounded">Cancelar</button>
                <button type="submit" className="btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(user => (
          <div key={user.id} className="bg-white p-4 rounded-lg shadow border flex justify-between items-center">
            <div>
              <h3 className="font-bold">{user.name}</h3>
              <p className="text-sm text-gray-500">@{user.username}</p>
              <span className={`text-xs px-2 py-1 rounded-full uppercase font-bold mt-1 inline-block ${
                user.role === 'admin' ? 'bg-red-100 text-red-800' : 
                user.role === 'waiter' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
              }`}>
                {user.role}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={() => { setFormData(user); setIsEditing(true); }} className="text-blue-600 text-sm">Editar</button>
              <button onClick={() => handleDelete(user.id)} className="text-red-600 text-sm">Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
