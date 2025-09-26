import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAtomValue } from 'jotai';
import { cartItemCountAtom } from '../store/atoms';

const Header: React.FC = () => {
  const location = useLocation();
  const cartItemCount = useAtomValue(cartItemCountAtom);

  return (
    <header className="header">
      <div className="header-content">
        <h1 className="logo">🍕 Pizza Express</h1>
        <nav className="nav">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Menu
          </Link>
          <Link 
            to="/order" 
            className={`nav-link ${location.pathname === '/order' ? 'active' : ''}`}
          >
            Order {cartItemCount > 0 && <span className="cart-badge">({cartItemCount})</span>}
          </Link>
          <Link 
            to="/status" 
            className={`nav-link ${location.pathname === '/status' ? 'active' : ''}`}
          >
            Track Order
          </Link>
          <Link 
            to="/admin" 
            className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;