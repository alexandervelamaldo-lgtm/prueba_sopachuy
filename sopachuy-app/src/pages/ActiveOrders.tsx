import React, { useMemo, useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { OrderStatus } from '../types';

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 border-yellow-300 text-yellow-800',
  preparing: 'bg-blue-100 border-blue-300 text-blue-800',
  ready: 'bg-green-100 border-green-300 text-green-800',
  completed: 'bg-gray-100 border-gray-300 text-gray-800',
  cancelled: 'bg-red-100 border-red-300 text-red-800',
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  preparing: 'Preparando',
  ready: 'Listo para servir',
  completed: 'Completado',
  cancelled: 'Cancelado',
};

export const ActiveOrders: React.FC = () => {
  const { orders, loading, updateStatus } = useOrders();
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');

  const activeOrders = useMemo(() => (
    orders
      .filter(o => ['pending', 'preparing', 'ready'].includes(o.status))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  ), [orders]);

  const displayedOrders = useMemo(() => (
    activeOrders.filter(o => (filter === 'all' ? true : o.status === filter))
  ), [activeOrders, filter]);

  if (loading) return <div className="p-6">Cargando pedidos...</div>;

  return (
    <div className="p-6 h-full flex flex-col">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Pedidos Activos</h1>
      <p className="text-gray-600 mb-4">Gestión de pedidos en cocina y barra</p>

      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-3 rounded-full font-bold text-lg shadow-sm border transition-colors ${filter === 'all' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-700 border-gray-300'}`}
        >
          Todos
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-4 py-3 rounded-full font-bold text-lg shadow-sm border transition-colors ${filter === 'pending' ? 'bg-yellow-500 text-white border-yellow-500' : 'bg-white text-gray-700 border-gray-300'}`}
        >
          Pendientes
        </button>
        <button
          onClick={() => setFilter('preparing')}
          className={`px-4 py-3 rounded-full font-bold text-lg shadow-sm border transition-colors ${filter === 'preparing' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
        >
          Preparando
        </button>
        <button
          onClick={() => setFilter('ready')}
          className={`px-4 py-3 rounded-full font-bold text-lg shadow-sm border transition-colors ${filter === 'ready' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300'}`}
        >
          Listos
        </button>
      </div>

      {displayedOrders.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-xl">
          No hay pedidos activos en este momento
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 overflow-y-auto pb-10">
          {displayedOrders.map(order => (
            <div 
              key={order.id} 
              className={`border-l-4 rounded-2xl shadow bg-white p-5 flex flex-col justify-between ${
                order.status === 'pending' ? 'border-yellow-400' :
                order.status === 'preparing' ? 'border-blue-400' :
                'border-green-400'
              }`}
            >
              <div>
                  <div className="flex justify-between items-center mb-3">
                    {order.orderType === 'takeaway' ? (
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-red-600">🥡 Para Llevar</span>
                        <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded-full font-bold">#{order.dailyOrderNumber ?? '-'}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-3xl font-extrabold text-gray-900">{order.tableNumber > 0 ? `Mesa ${order.tableNumber}` : 'Mesa xx'}</span>
                        {order.dailyOrderNumber !== undefined && (
                          <span className="text-sm bg-gray-100 text-gray-800 px-2 py-1 rounded-full font-bold">#{order.dailyOrderNumber}</span>
                        )}
                      </div>
                    )}
                    <span className="text-base text-gray-500">{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                
                <div className={`inline-block px-3 py-1.5 rounded text-sm font-semibold mb-4 ${STATUS_COLORS[order.status]}`}>
                  {STATUS_LABELS[order.status]}
                </div>

                <div className="space-y-3 mb-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-base border-b border-gray-100 last:border-0 pb-2">
                      <div>
                        <span className="font-bold mr-2 text-lg">{item.quantity}x</span>
                        <span className="font-medium">{item.product?.name || 'Producto'}</span>
                      </div>
                      {item.specialInstructions && (
                        <div className="text-red-600 text-sm italic w-full pl-6">
                          * {item.specialInstructions}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {order.notes && (
                  <div className="bg-yellow-50 p-3 rounded text-base text-gray-700 mb-4 italic">
                    Nota: "{order.notes}"
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 mt-auto">
                {order.status === 'pending' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'preparing')}
                    className="w-full py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-bold text-lg active:scale-95"
                  >
                    Marcar Preparando
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'ready')}
                    className="w-full py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-bold text-lg active:scale-95"
                  >
                    Marcar Listo
                  </button>
                )}
                {order.status === 'ready' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'completed')}
                    className="w-full py-4 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition-colors font-bold text-lg active:scale-95"
                  >
                    Finalizar / Entregar
                  </button>
                )}
                
                <button 
                  onClick={() => updateStatus(order.id, 'cancelled')}
                  className="w-full py-3 text-red-600 hover:bg-red-50 rounded-xl text-base transition-colors font-semibold active:scale-95"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
