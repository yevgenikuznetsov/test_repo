import React, { useState, useEffect } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { toast } from 'react-toastify';
import { useOrdersByPhone } from '../hooks/useQueries';
import { connectWebSocket } from '../services/websocket';
import { trackingPhoneAtom, isWebSocketConnectedAtom } from '../store/atoms';
import { Client, Message } from 'stompjs';
import type { OrderUpdate } from '../types';

const OrderStatus: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = useAtom(trackingPhoneAtom);
  const [searchQuery, setSearchQuery] = useState('');
  const isWebSocketConnected = useAtomValue(isWebSocketConnectedAtom);
  
  const { 
    data: orders, 
    isLoading, 
    error,
    refetch 
  } = useOrdersByPhone(searchQuery, {
    enabled: !!searchQuery,
    onError: (err: Error) => {
      toast.error('Error loading orders');
      console.error('Error fetching orders:', err);
    }
  });

  useEffect(() => {
    let stompClient: Client | null = null;

    if (searchQuery && orders?.length) {
      // Connect to WebSocket for real-time updates
      stompClient = connectWebSocket((message: Message) => {
        try {
          const orderUpdate: OrderUpdate = JSON.parse(message.body);
          
          // Check if this update is for one of the user's orders
          if (orders.some(order => order.id === orderUpdate.orderId)) {
            toast.info(`📦 Order Update: ${orderUpdate.message}`, {
              icon: getStatusIcon(orderUpdate.status)
            });
            refetch(); // Refresh orders
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });
    }

    return () => {
      if (stompClient) {
        stompClient.disconnect();
      }
    };
  }, [searchQuery, orders, refetch]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      toast.error('Please enter a phone number');
      return;
    }
    setSearchQuery(phoneNumber.trim());
  };

  const getStatusText = (status: OrderStatusEnum): string => {
    const statusMap = {
      [OrderStatusEnum.PENDING]: 'Order Received',
      [OrderStatusEnum.PREPARING]: 'Preparing Your Order',
      [OrderStatusEnum.READY]: 'Ready for Delivery',
      [OrderStatusEnum.DELIVERED]: 'Delivered'
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status: OrderStatusEnum): string => {
    const classMap = {
      [OrderStatusEnum.PENDING]: 'status-pending',
      [OrderStatusEnum.PREPARING]: 'status-preparing', 
      [OrderStatusEnum.READY]: 'status-ready',
      [OrderStatusEnum.DELIVERED]: 'status-delivered'
    };
    return classMap[status] || '';
  };

  const getStatusIcon = (status: OrderStatusEnum): string => {
    const iconMap = {
      [OrderStatusEnum.PENDING]: '⏳',
      [OrderStatusEnum.PREPARING]: '👨‍🍳',
      [OrderStatusEnum.READY]: '📦',
      [OrderStatusEnum.DELIVERED]: '✅'
    };
    return iconMap[status] || '📋';
  };

  const getProgressPercentage = (status: OrderStatusEnum): number => {
    const progressMap = {
      [OrderStatusEnum.PENDING]: 25,
      [OrderStatusEnum.PREPARING]: 50,
      [OrderStatusEnum.READY]: 75,
      [OrderStatusEnum.DELIVERED]: 100
    };
    return progressMap[status] || 0;
  };

  return (
    <div className="order-tracking-container">
      <div className="tracking-header">
        <h2>🔍 Track Your Order</h2>
        <p>Enter your phone number to see real-time updates</p>
      </div>
      
      <form onSubmit={handleSearch} className="tracking-search">
        <div className="search-group">
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-input"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter your phone number (e.g., +1-555-123-4567)"
              required
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-search"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner-small"></span>
                Searching...
              </>
            ) : (
              '🔍 Track Orders'
            )}
          </button>
        </div>
      </form>

      {/* WebSocket Status */}
      {searchQuery && (
        <div className="connection-status">
          <span className={`connection-indicator ${isWebSocketConnected ? 'connected' : 'disconnected'}`}>
            {isWebSocketConnected ? '🟢 Live Updates Active' : '🔴 Connecting...'}
          </span>
        </div>
      )}

      {/* Results */}
      {searchQuery && (
        <div className="tracking-results">
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Searching for your orders...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <h3>❌ Error Loading Orders</h3>
              <p>We couldn't fetch your orders. Please try again.</p>
              <button className="btn btn-secondary" onClick={() => refetch()}>
                Retry
              </button>
            </div>
          ) : orders?.length ? (
            <div className="orders-found">
              <h3>📋 Your Orders ({orders.length})</h3>
              <div className="orders-list">
                {orders.map(order => (
                  <div key={order.id} className="order-card">
                    <div className="order-header">
                      <div className="order-id">
                        <h4>🍕 Order #{order.id}</h4>
                        <span className="order-date">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="order-status">
                        <span className={`status-badge ${getStatusClass(order.status)}`}>
                          {getStatusIcon(order.status)} {getStatusText(order.status)}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="progress-container">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ width: `${getProgressPercentage(order.status)}%` }}
                        ></div>
                      </div>
                      <div className="progress-steps">
                        <div className={`step ${order.status === OrderStatusEnum.PENDING || getProgressPercentage(order.status) > 25 ? 'active' : ''}`}>
                          ⏳ Received
                        </div>
                        <div className={`step ${getProgressPercentage(order.status) >= 50 ? 'active' : ''}`}>
                          👨‍🍳 Preparing
                        </div>
                        <div className={`step ${getProgressPercentage(order.status) >= 75 ? 'active' : ''}`}>
                          📦 Ready
                        </div>
                        <div className={`step ${getProgressPercentage(order.status) === 100 ? 'active' : ''}`}>
                          ✅ Delivered
                        </div>
                      </div>
                    </div>

                    <div className="order-details">
                      <div className="detail-row">
                        <span className="label">Customer:</span>
                        <span className="value">{order.customerName}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Delivery Address:</span>
                        <span className="value">{order.customerAddress}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Total Amount:</span>
                        <span className="value total-amount">${order.totalAmount.toFixed(2)}</span>
                      </div>

                      {order.orderItems && order.orderItems.length > 0 && (
                        <div className="order-items">
                          <span className="label">Items:</span>
                          <div className="items-list">
                            {order.orderItems.map((item, index) => (
                              <div key={index} className="order-item">
                                <span className="item-name">{item.pizza.name}</span>
                                <span className="item-details">
                                  x{item.quantity} - ${(item.price * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {order.status === OrderStatusEnum.DELIVERED && (
                        <div className="delivery-note">
                          <span className="success-message">
                            🎉 Your order has been delivered! We hope you enjoyed your meal!
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="no-orders">
              <h3>📭 No Orders Found</h3>
              <p>We couldn't find any orders for this phone number.</p>
              <div className="no-orders-actions">
                <button 
                  className="btn"
                  onClick={() => window.location.href = '/'}
                >
                  🍕 Order Now
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setPhoneNumber('');
                    setSearchQuery('');
                  }}
                >
                  Try Different Number
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderStatus;