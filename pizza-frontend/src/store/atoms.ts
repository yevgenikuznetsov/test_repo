import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import type { CartItem, OrderUpdate } from '../types';

// Cart state (persisted in localStorage)
export const cartAtom = atomWithStorage<CartItem[]>('cart', []);

// Derived atom for cart total
export const cartTotalAtom = atom((get) => {
  const cart = get(cartAtom);
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
});

// Derived atom for cart item count
export const cartItemCountAtom = atom((get) => {
  const cart = get(cartAtom);
  return cart.reduce((count, item) => count + item.quantity, 0);
});

// WebSocket connection state
export const isWebSocketConnectedAtom = atom<boolean>(false);

// Real-time order updates
export const orderUpdatesAtom = atom<OrderUpdate[]>([]);

// Customer info for order form
export const customerInfoAtom = atom({
  customerName: '',
  customerPhone: '',
  customerAddress: ''
});

// Admin panel active tab
export const adminActiveTabAtom = atom<string>('orders');

// Order tracking state
export const trackingPhoneAtom = atom<string>('');
export const trackingSearchPerformedAtom = atom<boolean>(false);

// Notification settings
export const notificationsEnabledAtom = atom<boolean>(true);

// Loading states for various operations
export const loadingStatesAtom = atom<{
  creatingOrder: boolean;
  updatingOrderStatus: boolean;
  connectingWebSocket: boolean;
}>({
  creatingOrder: false,
  updatingOrderStatus: false,
  connectingWebSocket: false
});

// Cart actions (write-only atoms)
export const addToCartAtom = atom(
  null,
  (get, set, item: CartItem) => {
    const cart = get(cartAtom);
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
      set(cartAtom, cart.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
          : cartItem
      ));
    } else {
      set(cartAtom, [...cart, item]);
    }
  }
);

export const removeFromCartAtom = atom(
  null,
  (get, set, itemId: number) => {
    const cart = get(cartAtom);
    const existingItem = cart.find(item => item.id === itemId);
    
    if (existingItem && existingItem.quantity > 1) {
      set(cartAtom, cart.map(item =>
        item.id === itemId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ));
    } else {
      set(cartAtom, cart.filter(item => item.id !== itemId));
    }
  }
);

export const clearCartAtom = atom(
  null,
  (get, set) => {
    set(cartAtom, []);
  }
);

export const updateCartItemQuantityAtom = atom(
  null,
  (get, set, { itemId, quantity }: { itemId: number; quantity: number }) => {
    const cart = get(cartAtom);
    
    if (quantity <= 0) {
      set(cartAtom, cart.filter(item => item.id !== itemId));
    } else {
      set(cartAtom, cart.map(item =>
        item.id === itemId
          ? { ...item, quantity }
          : item
      ));
    }
  }
);