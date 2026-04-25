import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import '../styles/header.css';

function Header({ onSearch }) {
  const { cartCount } = useCart();
  const { user, logout, isAuthenticated } = useAuth();

  const handleSearchChange = (e) => {
    onSearch(e.target.value);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="header">
      <div className="left-section">
        <Link to="/" className="header-link">
          <img className="logo" src="images/logo-white.png" alt="Logo" />
          <img className="mobile-logo" src="images/mobile-logo-white.png" alt="Mobile Logo" />
        </Link>
      </div>

      <div className="middle-section">
        <input
          className="search-bar"
          type="text"
          placeholder="Search products..."
          onChange={handleSearchChange}
        />
        <button className="search-button">
          <img className="search-icon" src="images/icons/search-icon.png" alt="Search" />
        </button>
      </div>

      <div className="right-section">
        {isAuthenticated ? (
          <>
            <div className="user-info hidden-sm-down">
              <span className="user-name">Hello, {user.name}</span>
            </div>
            <Link to="/orders" className="orders-link header-link" title="Orders">
              <span className="orders-text">Orders</span>
            </Link>
            <Link to="/checkout" className="cart-link header-link" title="Cart">
              <img className="cart-icon" src="images/icons/cart-icon.png" alt="Cart" />
              <div className="cart-quantity">{cartCount}</div>
              <span className="cart-text">Cart</span>
            </Link>
            <button onClick={handleLogout} className="logout-button header-link" title="Logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link header-link" title="Login">
              <span className="login-text">Login</span>
            </Link>
            <Link to="/register" className="register-link header-link" title="Sign Up">
              <span className="register-text">Sign Up</span>
            </Link>
            <Link to="/checkout" className="cart-link header-link" title="Cart">
              <img className="cart-icon" src="images/icons/cart-icon.png" alt="Cart" />
              <div className="cart-quantity">{cartCount}</div>
              <span className="cart-text">Cart</span>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default Header;