import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { 
  fetchPizzas, 
  fetchPizzaById, 
  fetchOrders, 
  fetchOrdersByPhone, 
  createOrder, 
  updateOrderStatus,
  healthCheck
} from '../services/api';
import type { Pizza, Order, OrderRequest } from '../types';

// Query Keys
export const queryKeys = {
  pizzas: ['pizzas'] as const,
  pizza: (id: number) => ['pizza', id] as const,
  orders: ['orders'] as const,
  ordersByPhone: (phone: string) => ['orders', 'phone', phone] as const,
  health: ['health'] as const,
} as const;

// Pizza Queries
export const usePizzas = (options?: UseQueryOptions<Pizza[], Error, Pizza[], string[]>) => {
  return useQuery<Pizza[], Error, Pizza[], string[]>({
    queryKey: queryKeys.pizzas,
    queryFn: fetchPizzas,
    staleTime: 10 * 60 * 1000,
    ...options,
  });
};

export const usePizza = (
  id: number, 
  options?: Omit<UseQueryOptions<Pizza, Error>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.pizza(id),
    queryFn: () => fetchPizzaById(id),
    enabled: !!id,
    ...options,
  });
};

// Order Queries
export const useOrders = (options?: Omit<UseQueryOptions<Order[], Error>, 'queryKey' | 'queryFn'>) => {
  return useQuery({
    queryKey: queryKeys.orders,
    queryFn: fetchOrders,
    refetchInterval: 30000, // Refetch every 30 seconds for admin panel
    ...options,
  });
};

export const useOrdersByPhone = (
  phone: string,
  options?: Omit<UseQueryOptions<Order[], Error>, 'queryKey' | 'queryFn' | 'enabled'>
) => {
  return useQuery({
    queryKey: queryKeys.ordersByPhone(phone),
    queryFn: () => fetchOrdersByPhone(phone),
    enabled: !!phone && phone.length > 0,
    staleTime: 1 * 60 * 1000, // 1 minute
    ...options,
  });
};

// Health Check Query
export const useHealthCheck = (options?: Omit<UseQueryOptions<any, Error>, 'queryKey' | 'queryFn'>) => {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: healthCheck,
    refetchInterval: 60000, // Check every minute
    retry: 3,
    ...options,
  });
};

// Mutation Hooks
export const useCreateOrder = (
  options?: UseMutationOptions<Order, Error, OrderRequest>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: (data) => {
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      
      toast.success(`Order #${data.id} created successfully! 🍕`);
      
      // Call custom success handler if provided
      options?.onSuccess?.(data, undefined as any, undefined as any);
    },
    onError: (error) => {
      console.error('Order creation failed:', error);
      toast.error('Failed to create order. Please try again.');
      
      // Call custom error handler if provided
      options?.onError?.(error, undefined as any, undefined as any);
    },
    ...options,
  });
};

export const useUpdateOrderStatus = (
  options?: UseMutationOptions<Order, Error, { orderId: number; status: string }>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, status }) => updateOrderStatus(orderId, status),
    onMutate: async ({ orderId, status }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.orders });

      // Snapshot the previous value
      const previousOrders = queryClient.getQueryData<Order[]>(queryKeys.orders);

      // Optimistically update the cache
      if (previousOrders) {
        queryClient.setQueryData<Order[]>(
          queryKeys.orders,
          previousOrders.map(order =>
            order.id === orderId
              ? { ...order, status: status as any, updatedAt: new Date().toISOString() }
              : order
          )
        );
      }

      return { previousOrders };
    },
    onSuccess: (data, variables) => {
      toast.success(`Order #${variables.orderId} status updated to ${variables.status}`);
      
      // Call custom success handler if provided
      options?.onSuccess?.(data, variables, undefined as any);
    },
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousOrders) {
        queryClient.setQueryData(queryKeys.orders, context.previousOrders);
      }
      
      console.error('Status update failed:', error);
      toast.error('Failed to update order status. Please try again.');
      
      // Call custom error handler if provided
      options?.onError?.(error, variables, context);
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
    },
    ...options,
  });
};

// Prefetch hooks for performance
export const usePrefetchPizzas = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.pizzas,
      queryFn: fetchPizzas,
      staleTime: 10 * 60 * 1000,
    });
  };
};

export const usePrefetchOrders = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.orders,
      queryFn: fetchOrders,
      staleTime: 5 * 60 * 1000,
    });
  };
};