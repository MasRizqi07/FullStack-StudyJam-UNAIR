import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductContext';
import Header from '../components/Header';
import '../styles/checkout.css';

function Checkout() {
  const { items, cartCount, clearCart, placeOrder } = useCart();
  const { getProductById } = useProducts();
  const navigate = useNavigate();
  const [placingOrder, setPlacingOrder] = useState(false);

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;

    setPlacingOrder(true);

    try {
      const order = await placeOrder();
      if (order) {
        alert(`Order placed successfully! Order ID: ${order.id}`);
        navigate('/orders');
      } else {
        alert('Failed to place order. Please try again.');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const product = getProductById(item.productId);
      return total + (product ? product.priceCents * item.quantity : 0);
    }, 0) / 100;
  };

  return (
    <div className="checkout-page">
      <Header />

      <div className="page-title">Review your order</div>

      <div className="checkout-grid">
        <div className="main">
          {items.length === 0 ? (
            <div className="empty-cart">
              <h3>Your cart is empty</h3>
              <p>Add some products to your cart before checking out.</p>
              <Link to="/" className="button-primary">Continue Shopping</Link>
            </div>
          ) : (
            <div className="cart-item-container">
              <h3>Order Summary</h3>
              {items.map(item => {
                const product = getProductById(item.productId);
                if (!product) return null;

                return (
                  <div key={item.productId}>
                    <div className="delivery-date">
                      Delivery date: Tuesday, June 21
                    </div>
                    <div className="cart-item-details-grid">
                      <img
                        src={`images/${product.image}`}
                        alt={product.name}
                        className="product-image"
                      />
                      <div className="product-details">
                        <div className="product-name">{product.name}</div>
                        <div className="product-price">${(product.priceCents / 100).toFixed(2)}</div>
                        <div className="product-quantity">Quantity: {item.quantity}</div>
                      </div>
                      <div className="product-price">
                        ${((product.priceCents * item.quantity) / 100).toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="payment-summary">
            <h3>Order Summary</h3>
            <div className="payment-summary-row subtotal">
              <span>Subtotal ({cartCount} items)</span>
              <span>${calculateTotal().toFixed(2)}</span>
            </div>
            <div className="payment-summary-row">
              <span>Shipping</span>
              <span>FREE</span>
            </div>
            <div className="payment-summary-row total">
              <span>Order Total</span>
              <span>${calculateTotal().toFixed(2)}</span>
            </div>
            <button
              className="place-order-button button-primary"
              onClick={handlePlaceOrder}
              disabled={items.length === 0 || placingOrder}
            >
              {placingOrder ? 'Placing Order...' : 'Place your order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Checkout;