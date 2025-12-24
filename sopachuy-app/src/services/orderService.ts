import { Order, CreateOrderRequest, OrderStatus, Product } from '../types';
import { menuService } from './menuService';
import { apiService } from './api';

const STORAGE_KEY = 'sopachuy_orders';

const getOrders = async (): Promise<Order[]> => {
  try {
    const apiOrders = await apiService.get('/orders') as Order[];
    const storedStr = localStorage.getItem(STORAGE_KEY);
    const stored: Order[] = storedStr ? JSON.parse(storedStr) : [];
    const byId = new Map<string, Order>();
    stored.forEach(o => byId.set(o.id, o));
    apiOrders.forEach(o => byId.set(o.id, o));
    const merged = Array.from(byId.values()).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch (e: any) {
    await new Promise(resolve => setTimeout(resolve, 300));
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }
};

const createOrder = async (request: CreateOrderRequest): Promise<Order> => {
  // Try API first
  try {
    const payload = {
      tableNumber: request.tableNumber,
      items: request.items.map(i => ({
        productId: i.productId,
        quantity: i.quantity,
        specialInstructions: i.specialInstructions
      })),
      notes: request.notes,
      orderType: request.orderType
    };
    const created = await apiService.post('/orders', payload);
    // Mirror to localStorage
    const orders = await getOrders();
    orders.unshift(created);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return created as Order;
  } catch (apiErr) {
    // Fallback to local calculation
    await new Promise(resolve => setTimeout(resolve, 300));
    const orders = await getOrders();
    const products = await menuService.getProducts();
    let total = 0;
    const orderItems = request.items.map(item => {
      const product = products.find(p => p.id === item.productId);
      const price = product ? product.price : 0;
      total += price * item.quantity;
      return {
        id: Math.random().toString(36).substr(2, 9),
        productId: item.productId,
        product,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions,
        isTakeaway: item.isTakeaway || false,
        price
      };
    });
    const today = new Date();
    const ymd = `${today.getFullYear()}${(today.getMonth()+1).toString().padStart(2,'0')}${today.getDate().toString().padStart(2,'0')}`;
    const counterKey = `sopachuy_daily_counter_${ymd}`;
    const last = parseInt(localStorage.getItem(counterKey) || '0', 10) + 1;
    localStorage.setItem(counterKey, String(last));

    const newOrder: Order = {
      id: generateOrderId(orders),
      tableNumber: request.tableNumber,
      waiterId: request.waiterId,
      waiterName: request.waiterName,
      items: orderItems,
      status: 'pending',
      total,
      notes: request.notes,
      paymentMethod: request.paymentMethod,
      amountPaid: request.amountPaid,
      change: request.change,
      orderType: request.orderType,
      dailyOrderNumber: last,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    orders.unshift(newOrder);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return newOrder;
  }
};

const updateOrderStatus = async (id: string, status: OrderStatus): Promise<Order> => {
  try {
    const updated = await apiService.put(`/orders/${id}/status`, { status });
    // Mirror local storage
    const orders = await getOrders();
    const index = orders.findIndex(o => o.id === id);
    if (index !== -1) {
      orders[index] = { ...orders[index], ...updated };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    }
    return updated as Order;
  } catch (apiErr) {
    await new Promise(resolve => setTimeout(resolve, 300));
    const orders = await getOrders();
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) throw new Error('Order not found');
    const updatedOrder = { 
      ...orders[index], 
      status, 
      updatedAt: new Date().toISOString() 
    };
    orders[index] = updatedOrder;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return updatedOrder;
  }
};

const generateOrderId = (orders: Order[]): string => {
  const today = new Date();
  const ymd = `${today.getFullYear()}${(today.getMonth()+1).toString().padStart(2,'0')}${today.getDate().toString().padStart(2,'0')}`;
  const key = `sopachuy_daily_counter_${ymd}`;
  const current = parseInt(localStorage.getItem(key) || '0', 10) + 1;
  localStorage.setItem(key, String(current));
  return `${ymd}-${current.toString().padStart(3,'0')}`;
};

export const orderService = {
  getOrders,
  createOrder,
  updateOrderStatus
};
