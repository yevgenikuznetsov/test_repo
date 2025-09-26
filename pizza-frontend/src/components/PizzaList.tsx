import React from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { toast } from 'react-toastify';
import { usePizzas } from '../hooks/useQueries';
import { cartAtom, cartTotalAtom, addToCartAtom } from '../store/atoms';
import type { Pizza } from '../types';

const PizzaList: React.FC = () => {
  const cart = useAtomValue(cartAtom);
  const cartTotal = useAtomValue(cartTotalAtom);
  const [, addToCart] = useAtom(addToCartAtom);
  
  const { data: pizzas, isLoading, error, isError } = usePizzas({
    onError: (err: Error) => {
      toast.error('Error loading pizzas');
      console.error('Error fetching pizzas:', err);
    }
  });

  const handleAddToCart = (pizza: Pizza): void => {
    addToCart({ ...pizza, quantity: 1 });
    toast.success(`${pizza.name} added to cart! 🛒`);
  };

  const proceedToOrder = (): void => {
    if (cart.length === 0) {
      toast.warn('Your cart is empty!');
      return;
    }
    window.location.href = '/order';
  };

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading delicious pizzas...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="error-container">
        <h3>Oops! Something went wrong</h3>
        <p>We couldn't load our pizza menu. Please try again later.</p>
        <button className="btn" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="menu-header">
        <h2>Our Pizza Menu</h2>
        <p>Fresh ingredients, authentic flavors, delivered hot! 🔥</p>
      </div>
      
      {/* Shopping Cart Preview */}
      {cart.length > 0 && (
        <div className="cart-preview">
          <div className="cart-summary">
            <h3>🛒 Cart ({cart.length} items)</h3>
            <div className="cart-items-preview">
              {cart.slice(0, 3).map(item => (
                <div key={item.id} className="cart-item-preview">
                  <span>{item.name} x{item.quantity}</span>
                </div>
              ))}
              {cart.length > 3 && (
                <div className="cart-item-preview">
                  <span>...and {cart.length - 3} more</span>
                </div>
              )}
            </div>
            <div className="cart-total-preview">
              Total: ${cartTotal.toFixed(2)}
            </div>
            <button className="btn" onClick={proceedToOrder}>
              Proceed to Checkout →
            </button>
          </div>
        </div>
      )}

      {/* Pizza Grid */}
      <div className="pizza-grid">
        {pizzas?.map(pizza => (
          <div key={pizza.id} className="pizza-card">
            <div className="pizza-image-container">
              <img 
                src={pizza.imageUrl || 'https://via.placeholder.com/300x200?text=Pizza'} 
                alt={pizza.name}
                className="pizza-image"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=Delicious+Pizza';
                }}
              />
            </div>
            <div className="pizza-content">
              <h3 className="pizza-name">{pizza.name}</h3>
              <p className="pizza-description">{pizza.description}</p>
              <div className="pizza-footer">
                <div className="pizza-price">${pizza.price.toFixed(2)}</div>
                <button 
                  className="btn btn-add-to-cart"
                  onClick={() => handleAddToCart(pizza)}
                >
                  Add to Cart +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {pizzas && pizzas.length === 0 && (
        <div className="empty-state">
          <h3>No pizzas available</h3>
          <p>Our chefs are working hard to bring you delicious options!</p>
        </div>
      )}
    </div>
  );
};

export default PizzaList;