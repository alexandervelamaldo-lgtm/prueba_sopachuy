import React, { useState, useMemo } from 'react';
import { useProducts } from '../hooks/useProducts';
import { Product, OrderItem, ProductCategory } from '../types';
import { orderService } from '../services/orderService';
import { printOrder } from '../utils/printers';

export const OrderManagement: React.FC = () => {
  const { products } = useProducts();
  const [tableNumber, setTableNumber] = useState<number>(0);
  const [isTakeaway, setIsTakeaway] = useState(false);
  const [isTableService, setIsTableService] = useState(false);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'cash' | null>(null);
  const [amountReceived, setAmountReceived] = useState<string>('');

  const groupedProducts = useMemo(() => {
    const groups: Record<ProductCategory, Product[]> = {
      plato: [],
      bebida: [],
      extra: []
    };
    products.forEach(p => {
      if (groups[p.category]) groups[p.category].push(p);
      else {
         // Fallback for products with unknown category
         if (!groups['extra']) groups['extra'] = [];
         groups['extra'].push(p);
      }
    });
    return groups;
  }, [products]);

  const addProductToOrder = (product: Product) => {
    const existingItem = orderItems.find(item => item.productId === product.id);
    
    if (existingItem) {
      setOrderItems(prev => 
        prev.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      const newItem: OrderItem = {
        id: `temp_${Date.now()}_${Math.random()}`,
        productId: product.id,
        product: product,
        quantity: 1,
        price: product.price
      };
      setOrderItems(prev => [...prev, newItem]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeProductFromOrder(productId);
      return;
    }
    
    setOrderItems(prev =>
      prev.map(item =>
        item.productId === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const removeProductFromOrder = (productId: string) => {
    setOrderItems(prev => prev.filter(item => item.productId !== productId));
  };

  const getTotal = () => {
    return orderItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleInitiatePayment = () => {
    if (orderItems.length === 0) {
      alert('Agrega al menos un producto al pedido');
      return;
    }
    setIsPaymentModalOpen(true);
    setPaymentMethod(null);
    setAmountReceived('');
  };

  const handleConfirmPayment = async () => {
    if (!paymentMethod) return;
    
    const total = getTotal();
    const paid = paymentMethod === 'cash' ? parseFloat(amountReceived) : total;
    const change = paymentMethod === 'cash' ? paid - total : 0;

    if (paymentMethod === 'cash' && (isNaN(paid) || paid < total)) {
      alert('El monto recibido debe ser mayor o igual al total');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData = {
        tableNumber,
        orderType: isTakeaway ? 'takeaway' as const : 'table' as const,
        items: orderItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions
        })),
        notes,
        paymentMethod,
        amountPaid: paid,
        change: change
      };

      const created = await orderService.createOrder(orderData);

      // Imprimir comanda con el tipo correcto
      try {
        printOrder({...created, orderType: orderData.orderType}, products);
      } catch (e) {
        console.warn('Print helper failed', e);
      }

      // Reset y Feedback
      setIsPaymentModalOpen(false);
      setOrderItems([]);
      setNotes('');
      setTableNumber(1);
      setIsTakeaway(false);
      setIsTableService(false);
      setPaymentMethod(null);
      setAmountReceived('');

      alert('¡Pedido cobrado correctamente!');
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Error al crear el pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sectionTitles: Record<ProductCategory, string> = {
    plato: 'Platos Principales',
    bebida: 'Bebidas',
    extra: 'Extras'
  };

  const sectionIcons: Record<ProductCategory, string> = {
    plato: '🍖',
    bebida: '🥤',
    extra: '🍟'
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col lg:flex-row bg-gray-100 overflow-hidden">
      
      {/* Left: Product Grid (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="max-w-5xl mx-auto space-y-8">
          {(Object.keys(groupedProducts) as ProductCategory[]).map(category => (
            groupedProducts[category] && groupedProducts[category].length > 0 && (
              <div key={category}>
                <h2 className="flex items-center text-2xl font-bold text-gray-800 mb-4 sticky top-0 bg-gray-100 py-2 z-10">
                  <span className="mr-3 text-3xl">{sectionIcons[category]}</span>
                  {sectionTitles[category]}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {groupedProducts[category].map(product => (
                    <div
                      key={product.id}
                      onClick={() => addProductToOrder(product)}
                      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md hover:border-red-300 transition-all active:scale-95"
                    >
                      <div className="h-32 bg-gray-200 relative">
                         {product.image ? (
                           <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                         ) : (
                           <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">
                             {sectionIcons[category]}
                           </div>
                         )}
                         <div className="absolute bottom-2 right-2 bg-white px-2 py-1 rounded-lg shadow text-sm font-bold text-red-600">
                           Bs. {product.price.toFixed(2)}
                         </div>
                      </div>
                      <div className="p-3">
                        <h3 className="font-bold text-gray-800 leading-tight mb-2 line-clamp-2 h-10">{product.name}</h3>
                        <button className="w-full bg-red-100 text-red-700 py-2 rounded-lg font-bold hover:bg-red-200 transition-colors">
                          AGREGAR
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      {/* Right: Order Sidebar (Fixed width) */}
      <div className="w-full lg:w-96 bg-white shadow-xl z-20 flex flex-col border-l border-gray-200">
        {/* Header del Pedido */}
        <div className="p-4 border-b bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">Nuevo Pedido</h2>
            <div className="flex flex-col gap-2">
              <label className="flex items-center cursor-pointer bg-red-50 px-3 py-1 rounded-full border border-red-100">
                <input 
                  type="checkbox" 
                  checked={isTakeaway} 
                  onChange={(e) => {
                    setIsTakeaway(e.target.checked);
                    if (e.target.checked) {
                      setTableNumber(0);
                      setIsTableService(false);
                    } else {
                      setTableNumber(0);
                    }
                  }}
                  className="w-4 h-4 text-red-600 rounded focus:ring-red-500 border-gray-300"
                />
                <span className="ml-2 text-red-700 font-bold text-sm">Para Llevar</span>
              </label>
              <label className="flex items-center cursor-pointer bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                <input 
                  type="checkbox" 
                  checked={isTableService} 
                  onChange={(e) => {
                    setIsTableService(e.target.checked);
                    if (e.target.checked) {
                      setIsTakeaway(false);
                      setTableNumber(0);
                    }
                  }}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-blue-700 font-bold text-sm">Para Mesa</span>
              </label>
              {isTableService && (
                <span className="ml-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-xs">
                  {tableNumber > 0 ? `Mesa ${tableNumber}` : 'Mesa xx'}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Mesa</label>
              <select
                value={tableNumber}
                onChange={(e) => setTableNumber(Number(e.target.value))}
                disabled={isTakeaway}
                className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 disabled:bg-gray-100 disabled:text-gray-400"
              >
                {isTakeaway ? (
                   <option value={0}>Barra / Llevar</option>
                ) : (
                  <>
                    <option value={0}>Mesa xx</option>
                    {Array.from({ length: 20 }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>Mesa {num}</option>
                    ))}
                  </>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Items (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {orderItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-2">🛒</span>
              <p>El pedido está vacío</p>
            </div>
          ) : (
            orderItems.map(item => (
              <div key={item.id} className="flex gap-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-gray-800">{item.product?.name}</h4>
                    <span className="font-medium text-gray-600">{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center bg-white rounded border border-gray-200">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="w-8 h-8 hover:bg-gray-100 text-gray-600 font-bold">-</button>
                      <span className="w-8 text-center font-bold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="w-8 h-8 hover:bg-gray-100 text-gray-600 font-bold">+</button>
                    </div>
                    <button onClick={() => removeProductFromOrder(item.productId)} className="text-red-400 hover:text-red-600">
                      <span className="sr-only">Eliminar</span>🗑️
                    </button>
                  </div>
                  <input 
                    type="text"
                    placeholder="Nota (ej. sin sal)..."
                    className="w-full mt-2 text-xs bg-transparent border-b border-gray-300 focus:border-red-500 outline-none py-1"
                    value={item.specialInstructions || ''}
                    onChange={(e) => {
                       const val = e.target.value;
                       setOrderItems(prev => prev.map(i => i.id === item.id ? {...i, specialInstructions: val} : i))
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totales y Botón */}
        <div className="p-4 bg-white border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <div className="flex justify-between items-end mb-4">
            <span className="text-gray-500 font-medium">Total a Pagar</span>
            <span className="text-3xl font-bold text-gray-900">Bs. {getTotal().toFixed(2)}</span>
          </div>
          <button
            onClick={handleInitiatePayment}
            disabled={orderItems.length === 0 || isSubmitting}
            className="w-full py-4 bg-red-600 text-white rounded-xl font-bold text-lg shadow-lg hover:bg-red-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <span>💳</span> PAGAR / COBRAR
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">Seleccionar Método de Pago</h3>
              <button onClick={() => setIsPaymentModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            
            <div className="p-6">
              <div className="text-center mb-8">
                <span className="text-gray-500 text-sm uppercase tracking-wide">Total a Cobrar</span>
                <div className="text-4xl font-black text-gray-900 mt-1">Bs. {getTotal().toFixed(2)}</div>
              </div>

              {!paymentMethod ? (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setPaymentMethod('qr')}
                    className="flex flex-col items-center justify-center p-6 border-2 border-gray-200 rounded-xl hover:border-red-500 hover:bg-red-50 transition-all group"
                  >
                    <span className="text-4xl mb-2 group-hover:scale-110 transition-transform">📱</span>
                    <span className="font-bold text-gray-700 group-hover:text-red-700">Pago con QR</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className="flex flex-col items-center justify-center p-6 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all group"
                  >
                    <span className="text-4xl mb-2 group-hover:scale-110 transition-transform">💵</span>
                    <span className="font-bold text-gray-700 group-hover:text-green-700">Efectivo</span>
                  </button>
                </div>
              ) : (
                <div className="animate-in slide-in-from-right duration-300">
                  {paymentMethod === 'qr' && (
                    <div className="text-center">
                      <p className="text-gray-600 mb-4">Escanee el código QR para realizar el pago</p>
                      <div className="bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 p-1 inline-block rounded-2xl mb-6">
                        <div className="bg-white p-3 rounded-xl">
                          <img 
                            src="/qr-payment.png" 
                            alt="QR Code de Pago" 
                            className="w-64 h-64 object-contain"
                            onError={(e) => {
                              // Si la imagen no existe, usar un QR generado dinámicamente
                              e.currentTarget.src = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=Sopachuy-Pago-Bs${getTotal().toFixed(2)}&bgcolor=ffffff&margin=10`;
                            }}
                          />
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mb-4">Total: Bs. {getTotal().toFixed(2)}</p>
                      <div className="flex gap-3">
                        <button onClick={() => setPaymentMethod(null)} className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50">Atrás</button>
                        <button onClick={handleConfirmPayment} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700">Confirmar Pago QR</button>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'cash' && (
                    <div>
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Monto Recibido (Bs.)</label>
                        <input
                          type="number"
                          autoFocus
                          value={amountReceived}
                          onChange={(e) => setAmountReceived(e.target.value)}
                          className="w-full text-3xl p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-center font-bold"
                          placeholder="0.00"
                        />
                      </div>
                      
                      {parseFloat(amountReceived) >= getTotal() && (
                         <div className="bg-green-50 p-4 rounded-xl border border-green-200 mb-6 flex justify-between items-center">
                           <span className="text-green-800 font-bold">CAMBIO A DEVOLVER:</span>
                           <span className="text-2xl font-black text-green-700">Bs. {(parseFloat(amountReceived) - getTotal()).toFixed(2)}</span>
                         </div>
                      )}

                      <div className="flex gap-3">
                        <button onClick={() => setPaymentMethod(null)} className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50">Atrás</button>
                        <button 
                          onClick={handleConfirmPayment} 
                          disabled={!amountReceived || parseFloat(amountReceived) < getTotal()}
                          className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Confirmar Cobro
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
