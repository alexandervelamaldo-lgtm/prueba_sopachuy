export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: 'admin' | 'waiter' | 'cashier';
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  description?: string;
  image?: string;
}

export type ProductCategory = 'plato' | 'bebida' | 'extra';

export interface OrderItem {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  specialInstructions?: string;
  isTakeaway?: boolean;
  price: number;
}

export interface Order {
  id: string;
  tableNumber: number;
  waiterId?: string;
  waiterName?: string;
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  notes?: string;
  paymentMethod?: 'qr' | 'cash';
  amountPaid?: number;
  change?: number;
  orderType?: 'takeaway' | 'table';
  dailyOrderNumber?: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreateOrderRequest {
  tableNumber: number;
  waiterId: string;
  waiterName: string;
  items: {
    productId: string;
    quantity: number;
    specialInstructions?: string;
    isTakeaway?: boolean;
  }[];
  notes?: string;
  paymentMethod?: 'qr' | 'cash';
  amountPaid?: number;
  change?: number;
  orderType?: 'takeaway' | 'table';
}
