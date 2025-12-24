import React from 'react'
import { Order } from '../../types'

interface RecentOrdersProps {
  orders: Order[]
}

export const RecentOrders: React.FC<RecentOrdersProps> = ({ orders }) => {
  const recent = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-3">Pedidos Recientes</h3>
      <div className="space-y-2">
        {recent.map(o => (
          <div key={o.id} className="flex items-center justify-between">
            <div>
              <p className="font-medium">Mesa {o.tableNumber} — Bs. {o.total.toFixed(2)}</p>
              <p className="text-sm text-gray-500">{o.items.length} items — {new Date(o.createdAt).toLocaleString()}</p>
            </div>
            <span className={`px-2 py-1 rounded-full text-sm ${o.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
              {o.status}
            </span>
          </div>
        ))}
        {recent.length === 0 && <p className="text-gray-500">No hay pedidos recientes</p>}
      </div>
    </div>
  )
}

export default RecentOrders
