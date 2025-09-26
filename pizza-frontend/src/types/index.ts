export interface Pizza {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  createdAt: string;
}

export interface OrderItem {
  id?: number;
  pizza: Pizza;
  quantity: number;
  price: number;
}

export interface CartItem extends Pizza {
  quantity: number;
}

export interface OrderItemRequest {
  pizzaId: number;
  quantity: number;
  price: number;
}

export interface OrderRequest {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  totalAmount: number;
  orderItems: OrderItemRequest[];
}

export const OrderStatus = {
  PENDING: 'PENDING',
  PREPARING: 'PREPARING',
  READY: 'READY',
  DELIVERED: 'DELIVERED',
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export interface Order {
  id: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  totalAmount: number;
  status: OrderStatus;
  orderItems?: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface OrderUpdate {
  orderId: number;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  totalAmount: number;
  message: string;
  timestamp: number;
}

export interface HealthCheck {
  status: string;
  service: string;
  timestamp: string;
}