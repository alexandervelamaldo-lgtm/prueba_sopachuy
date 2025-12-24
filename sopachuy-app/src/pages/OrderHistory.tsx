import React, { useMemo, useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { useAuth } from '../contexts/AuthContext';

export const OrderHistory: React.FC = () => {
  const { orders, loading } = useOrders();
  const { user } = useAuth();

  const todayYmd = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const [selectedDate, setSelectedDate] = useState<string>(todayYmd);
  const canPickDate = user?.role === 'admin';

  const formatYmd = (value: Date | string) => {
    const d = new Date(value);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const [query, setQuery] = useState('');
  const filteredByDate = orders.filter(o => formatYmd(o.createdAt) === selectedDate);

  const matchesQuery = (o: any) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    const ficha = (o.dailyOrderNumber !== undefined ? String(o.dailyOrderNumber) : '').toLowerCase();
    const id = (o.id || '').toLowerCase();
    const tipoTexto = o.tableNumber > 0
      ? `mesa ${o.tableNumber}`
      : (o.orderType === 'takeaway' ? 'para llevar' : 'mesa xx');
    const mesa = String(o.tableNumber || '').toLowerCase();
    const productos = (o.items || []).map((i: any) => i.product?.name || '').join(' ').toLowerCase();
    return (
      ficha.includes(q) ||
      id.includes(q) ||
      mesa.includes(q) ||
      tipoTexto.includes(q) ||
      productos.includes(q)
    );
  };

  const historyOrders = filteredByDate.filter(o =>
    ['completed', 'cancelled'].includes(o.status)
  ).filter(matchesQuery)
   .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalSales = historyOrders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + o.total, 0);

  if (loading) return <div className="p-6">Cargando historial...</div>;

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8">
        <div className="flex flex-col md:flex-row md:items-end md:gap-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Historial de Pedidos</h1>
            <p className="text-gray-600">Registro de ventas y pedidos cancelados</p>
          </div>
          {user && (
            <span className="inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-semibold">
              {user.role === 'admin' ? 'Admin' : user.role === 'cashier' ? 'Cajero' : 'Mesero'}
            </span>
          )}
          <div className="mt-4 md:mt-0 flex items-center gap-4">
            {canPickDate ? (
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Fecha</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="border border-gray-300 rounded px-2 py-1 text-sm"
                />
              </div>
            ) : (
              <span className="inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-semibold">Hoy</span>
            )}
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Buscar</label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ficha, mesa o producto"
                className="border border-gray-300 rounded px-2 py-1 text-sm w-52"
              />
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mt-4 md:mt-0">
          <span className="text-gray-500 text-sm uppercase tracking-wider">Ventas Totales</span>
          <div className="text-2xl font-bold text-green-600">Bs. {totalSales.toFixed(2)}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número de Ficha</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha / Hora</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detalles</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {historyOrders.map(order => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {order.dailyOrderNumber !== undefined ? `#${order.dailyOrderNumber}` : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.tableNumber > 0 ? `Mesa ${order.tableNumber}` : (order.orderType === 'takeaway' ? 'Para Llevar' : 'Mesa xx')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(order.createdAt).toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                  Bs. {order.total.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    order.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {order.status === 'completed' ? 'Completado' : 'Cancelado'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  <div className="max-w-xs truncate">
                    {order.items.map(i => `${i.quantity}x ${i.product?.name}`).join(', ')}
                  </div>
                </td>
              </tr>
            ))}
            {historyOrders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                  No hay historial de pedidos aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
