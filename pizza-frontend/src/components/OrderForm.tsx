import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom, useAtomValue } from 'jotai';
import { toast } from 'react-toastify';
import { useCreateOrder } from '../hooks/useQueries';
import { 
  cartAtom, 
  cartTotalAtom, 
  customerInfoAtom, 
  clearCartAtom,
  updateCartItemQuantityAtom
} from '../store/atoms';
import type { OrderRequest } from '../types';

const OrderForm: React.FC = () => {
  const navigate = useNavigate();
  const cart = useAtomValue(cartAtom);
  const cartTotal = useAtomValue(cartTotalAtom);
  const [customerInfo, setCustomerInfo] = useAtom(customerInfoAtom);
  const [, clearCart] = useAtom(clearCartAtom);
  const [, updateItemQuantity] = useAtom(updateCartItemQuantityAtom);

  const createOrderMutation = useCreateOrder({
    onSuccess: (data) => {
      clearCart();
      setCustomerInfo({ customerName: '', customerPhone: '', customerAddress: '' });
      toast.success(`🎉 Order #${data.id} placed successfully!`);
      navigate('/status');
    }
  });

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0) {
      toast.info('Your cart is empty. Let\'s add some pizzas!');
      navigate('/');
    }
  }, [cart.length, navigate]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    
    if (cart.length === 0) {
      toast.error('Cart is empty!');
      return;
    }

    if (!customerInfo.customerName.trim() || 
        !customerInfo.customerPhone.trim() || 
        !customerInfo.customerAddress.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const orderData: OrderRequest = {
      ...customerInfo,
      totalAmount: cartTotal,
      orderItems: cart.map(item => ({
        pizzaId: item.id,
        quantity: item.quantity,
        price: item.price
      }))
    };

    createOrderMutation.mutate(orderData);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setCustomerInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleQuantityChange = (itemId: number, newQuantity: number): void => {
    if (newQuantity < 1) {
      toast.warn('Quantity must be at least 1');
      return;
    }
    updateItemQuantity({ itemId, quantity: newQuantity });
  };

  const removeItem = (itemId: number): void => {
    updateItemQuantity({ itemId, quantity: 0 });
    toast.info('Item removed from cart');
  };

  if (cart.length === 0) {
    return (
      <div className="form-container">
        <div className="empty-cart">
          <h2>🛒 Cart is Empty</h2>
          <p>Looks like you haven't added any pizzas yet!</p>
          <button 
            className="btn"
            onClick={() => navigate('/')}
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-form-container">
      <h2>🍕 Complete Your Order</h2>
      
      {/* Order Summary */}
      <div className="order-summary">
        <h3>Order Summary</h3>
        <div className="order-items">
          {cart.map(item => (
            <div key={item.id} className="order-item">
              <div className="item-info">
                <img 
                  src={item.imageUrl || 'https://via.placeholder.com/60x60?text=Pizza'} 
                  alt={item.name}
                  className="item-image"
                />
                <div className="item-details">
                  <h4>{item.name}</h4>
                  <p className="item-price">${item.price.toFixed(2)} each</p>
                </div>
              </div>
              <div className="item-controls">
                <div className="quantity-controls">
                  <button
                    type="button"
                    className="btn-quantity"
                    onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span className="quantity">{item.quantity}</span>
                  <button
                    type="button"
                    className="btn-quantity"
                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <div className="item-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeItem(item.id)}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="order-total">
          <strong>Total: ${cartTotal.toFixed(2)}</strong>
        </div>
      </div>

      {/* Customer Information Form */}
      <form onSubmit={handleSubmit} className="customer-form">
        <h3>Delivery Information</h3>
        
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input
            type="text"
            name="customerName"
            className="form-input"
            value={customerInfo.customerName}
            onChange={handleInputChange}
            placeholder="Enter your full name"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Phone Number *</label>
          <input
            type="tel"
            name="customerPhone"
            className="form-input"
            value={customerInfo.customerPhone}
            onChange={handleInputChange}
            placeholder="e.g., +1-555-123-4567"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Delivery Address *</label>
          <textarea
            name="customerAddress"
            className="form-input form-textarea"
            value={customerInfo.customerAddress}
            onChange={handleInputChange}
            placeholder="Enter your complete delivery address including apartment/unit number"
            rows={3}
            required
          />
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={() => navigate('/')}
          >
            ← Back to Menu
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={createOrderMutation.isPending}
          >
            {createOrderMutation.isPending ? (
              <>
                <span className="spinner-small"></span>
                Processing...
              </>
            ) : (
              `Place Order - $${cartTotal.toFixed(2)}`
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OrderForm;