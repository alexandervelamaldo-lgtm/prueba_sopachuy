import React from 'react'
import { Product } from '../../types'

interface ProductCardProps {
  product: Product
  onEdit: () => void
  onDelete: () => void
  onAddToOrder?: (product: Product) => void
  showActions?: boolean
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  onEdit, 
  onDelete, 
  onAddToOrder,
  showActions = true 
}) => {
  const getCategoryColor = (category: string) => {
    const colors = {
      'plato': 'bg-orange-100 text-orange-800 border-orange-200',
      'bebida': 'bg-blue-100 text-blue-800 border-blue-200',
      'extra': 'bg-green-100 text-green-800 border-green-200'
    }
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getCategoryIcon = (category: string) => {
    const icons = {
      'plato': '🍖',
      'bebida': '🥤',
      'extra': '🍟'
    }
    return icons[category as keyof typeof icons] || '📦'
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow border">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-start space-x-3">
          <span className="text-2xl">{getCategoryIcon(product.category)}</span>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
            {product.description && (
              <p className="text-gray-600 text-sm mt-1">{product.description}</p>
            )}
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(product.category)}`}>
          {product.category}
        </span>
      </div>
      
      <div className="flex justify-between items-center mt-4">
        <p className="text-2xl font-bold text-red-600">
          Bs. {product.price.toFixed(2)}
        </p>
        
        <div className="flex gap-2">
          {onAddToOrder && (
            <button
              onClick={() => onAddToOrder(product)}
              className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors"
              title="Agregar al pedido"
            >
              <span className="text-lg">+</span>
            </button>
          )}
          
          {showActions && (
            <>
              <button
                onClick={onEdit}
                className="bg-yellow-500 text-white p-2 rounded-lg hover:bg-yellow-600 transition-colors"
                title="Editar producto"
              >
                <span className="text-lg">✏️</span>
              </button>
              <button
                onClick={onDelete}
                className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                title="Eliminar producto"
              >
                <span className="text-lg">🗑️</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}