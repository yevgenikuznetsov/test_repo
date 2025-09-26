import React, { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { toast } from 'react-toastify';
import { useOrders, useUpdateOrderStatus } from '../hooks/useQueries';
import { connectWebSocket } from '../services/websocket';
import { adminActiveTabAtom, isWebSocketConnectedAtom } from '../store/atoms';
import { Client, type Message } from 'stompjs';
import type { OrderUpdate, Order, OrderStatus as OrderStatusEnum } from '../types';

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useAtom(adminActiveTabAtom);
  const [isWebSocketConnected, setIsWebSocketConnected] = useAtom(isWebSocketConnectedAtom);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  
  const { 
    data: allOrders = [], 
    isLoading, 
    error,
    refetch 
  } = useOrders({
    onError: (err: Error) => {
      toast.error('Error loading orders');
      console.error('Error fetching orders:', err);
    }
  });

  const updateStatusMutation = useUpdateOrderStatus();

  useEffect(() => {
    // Connect to WebSocket for real-time updates
    const stompClient: Client | null = connectWebSocket((message: Message) => {
      try {
        const orderUpdate: OrderUpdate = JSON.parse(message.body);
        toast.info(`📦 New order from ${orderUpdate.customerName}`, {
          onClick: () => setActiveTab('orders')
        });
        // Orders will be automatically updated via React Query invalidation
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });

    setIsWebSocketConnected(!!stompClient?.connected);

    return () => {
      if (stompClient) {
        setIsWebSocketConnected(false);
        stompClient.disconnect();
      }
    };
  }, [setIsWebSocketConnected, setActiveTab]);

  const handleStatusUpdate = (orderId: number, newStatus: string): void => {
    updateStatusMutation.mutate({ 
      orderId, 
      status: newStatus 
    });
  };

  const getStatusText = (status: OrderStatusEnum): string => {
    const statusMap = {
      [OrderStatusEnum.PENDING]: 'Pending',
      [OrderStatusEnum.PREPARING]: 'Preparing',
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

  // Filter orders based on selected status
  const filteredOrders = selectedStatus === 'ALL' 
    ? allOrders 
    : allOrders.filter(order => order.status === selectedStatus);

  // Get order statistics
  const orderStats = {
    total: allOrders.length,
    pending: allOrders.filter(o => o.status === OrderStatusEnum.PENDING).length,
    preparing: allOrders.filter(o => o.status === OrderStatusEnum.PREPARING).length,
    ready: allOrders.filter(o => o.status === OrderStatusEnum.READY).length,
    delivered: allOrders.filter(o => o.status === OrderStatusEnum.DELIVERED).length,
  };

  if (isLoading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading admin panel...</p>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h2>🛠️ Admin Panel</h2>
        <div className="admin-status">
          <span className={`connection-status ${isWebSocketConnected ? 'connected' : 'disconnected'}`}>
            {isWebSocketConnected ? '🟢 Live Updates Active' : '🔴 Disconnected'}
          </span>
        </div>
      </div>

      {/* Statistics Dashboard */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-value">{orderStats.total}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="stat-card pending">
          <div className="stat-value">{orderStats.pending}</div>
          <div className="stat-label">⏳ Pending</div>
        </div>
        <div className="stat-card preparing">
          <div className="stat-value">{orderStats.preparing}</div>
          <div className="stat-label">👨‍🍳 Preparing</div>
        </div>
        <div className="stat-card ready">
          <div className="stat-value">{orderStats.ready}</div>
          <div className="stat-label">📦 Ready</div>
        </div>
        <div className="stat-card delivered">
          <div className="stat-value">{orderStats.delivered}</div>
          <div className="stat-label">✅ Delivered</div>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-filters">
        <label>Filter by Status:</label>
        <select 
          value={selectedStatus} 
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="status-filter"
        >
          <option value="ALL">All Orders ({orderStats.total})</option>
          <option value="PENDING">Pending ({orderStats.pending})</option>
          <option value="PREPARING">Preparing ({orderStats.preparing})</option>
          <option value="READY">Ready ({orderStats.ready})</option>
          <option value="DELIVERED">Delivered ({orderStats.delivered})</option>
        </select>
        <button className="btn btn-secondary" onClick={() => refetch()}>
          🔄 Refresh
        </button>
      </div>

      {/* Orders Table */}
      <div className="orders-section">
        <h3>Orders Management ({filteredOrders.length})</h3>
        
        {filteredOrders.length > 0 ? (
          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id} className={`order-row ${getStatusClass(order.status)}`}>
                    <td className="order-id">#{order.id}</td>
                    <td className="customer-name">{order.customerName}</td>
                    <td className="customer-phone">{order.customerPhone}</td>
                    <td className="customer-address" title={order.customerAddress}>
                      {order.customerAddress.length > 30 
                        ? `${order.customerAddress.substring(0, 30)}...`
                        : order.customerAddress}
                    </td>
                    <td className="order-items">
                      {order.orderItems?.length || 0} items
                    </td>
                    <td className="order-amount">${order.totalAmount.toFixed(2)}</td>
                    <td className="order-status">
                      <span className={`status-badge ${getStatusClass(order.status)}`}>
                        {getStatusIcon(order.status)} {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className="order-time">
                      {new Date(order.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="order-actions">
                      <select 
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                        disabled={updateStatusMutation.isPending}
                        className="status-select"
                      >
                        <option value="PENDING">⏳ Pending</option>
                        <option value="PREPARING">👨‍🍳 Preparing</option>
                        <option value="READY">📦 Ready</option>
                        <option value="DELIVERED">✅ Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-orders-admin">
            <h4>📭 No Orders Found</h4>
            <p>
              {selectedStatus === 'ALL' 
                ? 'No orders have been placed yet.' 
                : `No orders with status "${selectedStatus.toLowerCase()}".`}
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="error-banner">
          <p>❌ Error loading orders. Please refresh the page.</p>
          <button className="btn btn-secondary" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;