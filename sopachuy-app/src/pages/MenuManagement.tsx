import React, { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { Product, ProductCategory } from '../types';

export const MenuManagement: React.FC = () => {
  const { products, loading, addProduct, editProduct, removeProduct } = useProducts();
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct.name || !currentProduct.price || !currentProduct.category) {
      alert('Por favor completa el nombre, precio y categoría');
      return;
    }

    try {
      if (currentProduct.id) {
        await editProduct(currentProduct.id, currentProduct);
      } else {
        await addProduct(currentProduct as Omit<Product, 'id'>);
      }
      setIsEditing(false);
      setCurrentProduct({});
      alert('Producto guardado exitosamente');
    } catch (error: any) {
      console.error('Error completo:', error);
      const errorMessage = error?.message || error?.error || 'Error al guardar producto';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleEdit = (product: Product) => {
    setCurrentProduct(product);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      await removeProduct(id);
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setCurrentProduct({});
  };

  if (loading) return <div className="p-6">Cargando menú...</div>;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simulate upload by converting to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        setCurrentProduct({ ...currentProduct, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Gestión de Menú</h1>
          <p className="text-gray-600">Administra los platos y bebidas disponibles</p>
        </div>
        <button 
          onClick={() => setIsEditing(true)}
          className="btn-primary"
        >
          + Nuevo Producto
        </button>
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white p-6 rounded-lg w-full max-w-md my-8">
            <h2 className="text-xl font-bold mb-4">{currentProduct.id ? 'Editar Producto' : 'Nuevo Producto'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Imagen del Producto</label>
                <div className="flex flex-col items-center gap-4 p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  {currentProduct.image ? (
                    <div className="relative w-full h-48">
                      <img 
                        src={currentProduct.image} 
                        alt="Preview" 
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentProduct({ ...currentProduct, image: undefined })}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <span className="text-4xl">📷</span>
                      <p className="text-sm mt-2">Subir imagen (PNG, JPG, WebP)</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleImageUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
                  />
                  <p className="text-xs text-gray-400">Simulación: Se guardará en local (Base64)</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Nombre</label>
                <input
                  type="text"
                  value={currentProduct.name || ''}
                  onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})}
                  className="input-field w-full border p-2 rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Precio (Bs.)</label>
                <input
                  type="number"
                  step="0.5"
                  value={currentProduct.price || ''}
                  onChange={e => setCurrentProduct({...currentProduct, price: e.target.value ? parseFloat(e.target.value) : 0})}
                  className="input-field w-full border p-2 rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Categoría</label>
                <select
                  value={currentProduct.category || 'plato'}
                  onChange={e => setCurrentProduct({...currentProduct, category: e.target.value as ProductCategory})}
                  className="input-field w-full border p-2 rounded"
                >
                  <option value="plato">Plato Principal</option>
                  <option value="bebida">Bebida</option>
                  <option value="extra">Extra</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Descripción (Opcional)</label>
                <textarea
                  value={currentProduct.description || ''}
                  onChange={e => setCurrentProduct({...currentProduct, description: e.target.value})}
                  className="input-field w-full border p-2 rounded"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={cancelEdit} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map(product => (
          <div key={product.id} className="card group relative hover:shadow-md transition-shadow overflow-hidden">
            {product.image && (
              <div className="h-48 overflow-hidden -mx-4 -mt-4 mb-4">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg">{product.name}</h3>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 uppercase">
                  {product.category}
                </span>
              </div>
              <span className="font-bold text-red-600">Bs. {product.price.toFixed(2)}</span>
            </div>
            {product.description && (
              <p className="text-gray-500 text-sm mt-2">{product.description}</p>
            )}
            <div className="mt-4 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => handleEdit(product)}
                className="text-blue-600 hover:bg-blue-50 p-2 rounded"
              >
                Editar
              </button>
              <button 
                onClick={() => handleDelete(product.id)}
                className="text-red-600 hover:bg-red-50 p-2 rounded"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
