import axios, { AxiosResponse } from 'axios';
import { Pizza, Order, OrderRequest } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`Response from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    console.error('Response error:', error.response || error);
    if (error.response?.status === 404) {
      console.warn('Resource not found');
    } else if (error.response?.status >= 500) {
      console.error('Server error');
    }
    return Promise.reject(error);
  }
);

// Pizza API functions
export const fetchPizzas = async (): Promise<Pizza[]> => {
  try {
    const response: AxiosResponse<Pizza[]> = await api.get('/pizzas');
    return response.data;
  } catch (error) {
    console.error('Error fetching pizzas:', error);
    throw error;
  }
};

export const fetchPizzaById = async (id: number): Promise<Pizza> => {
  try {
    const response: AxiosResponse<Pizza> = await api.get(`/pizzas/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching pizza:', error);
    throw error;
  }
};

export const searchPizzas = async (name: string): Promise<Pizza[]> => {
  try {
    const response: AxiosResponse<Pizza[]> = await api.get(`/pizzas/search?name=${encodeURIComponent(name)}`);
    return response.data;
  } catch (error) {
    console.error('Error searching pizzas:', error);
    throw error;
  }
};

// Order API functions
export const fetchOrders = async (): Promise<Order[]> => {
  try {
    const response: AxiosResponse<Order[]> = await api.get('/orders');
    return response.data;
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw error;
  }
};

export const fetchOrderById = async (id: number): Promise<Order> => {
  try {
    const response: AxiosResponse<Order> = await api.get(`/orders/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
};

export const fetchOrdersByPhone = async (phone: string): Promise<Order[]> => {
  try {
    const response: AxiosResponse<Order[]> = await api.get(`/orders/customer/${encodeURIComponent(phone)}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching orders by phone:', error);
    throw error;
  }
};

export const createOrder = async (orderData: OrderRequest): Promise<Order> => {
  try {
    console.log('Creating order with data:', orderData);
    const response: AxiosResponse<Order> = await api.post('/orders', orderData);
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

export const updateOrderStatus = async (orderId: number, status: string): Promise<Order> => {
  try {
    console.log(`Updating order ${orderId} status to: ${status}`);
    const response: AxiosResponse<Order> = await api.put(`/orders/${orderId}/status`, { status });
    return response.data;
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

export const deleteOrder = async (id: number): Promise<{ message: string }> => {
  try {
    const response: AxiosResponse<{ message: string }> = await api.delete(`/orders/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting order:', error);
    throw error;
  }
};

// Health check
export const healthCheck = async (): Promise<{ status: string; service: string; timestamp: string }> => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw error;
  }
};