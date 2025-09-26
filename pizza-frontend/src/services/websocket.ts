import SockJS from 'sockjs-client';
import Stomp, { Client, Message } from 'stompjs';

const WS_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const connectWebSocket = (onMessageReceived: (message: Message) => void): Client | null => {
  try {
    console.log('Connecting to WebSocket...');
    
    const socket = new SockJS(`${WS_BASE_URL}/ws`);
    const stompClient = Stomp.over(socket);
    
    // Disable console logging from Stomp
    stompClient.debug = () => {};
    
    stompClient.connect(
      {},
      (frame: string) => {
        console.log('Connected to WebSocket:', frame);
        
        // Subscribe to order updates
        stompClient.subscribe('/topic/orders', onMessageReceived);
      },
      (error: string | Error) => {
        console.error('WebSocket connection error:', error);
      }
    );
    
    return stompClient;
  } catch (error) {
    console.error('Error connecting to WebSocket:', error);
    return null;
  }
};

export const disconnectWebSocket = (stompClient: Client): void => {
  if (stompClient && stompClient.connected) {
    stompClient.disconnect(() => {
      console.log('Disconnected from WebSocket');
    });
  }
};