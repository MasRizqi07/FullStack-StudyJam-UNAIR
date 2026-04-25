import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load orders from localStorage (in a real app, this would come from an API)
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await fetch('/api/orders');
        if (response.ok) {
          const ordersData = await response.json();
          setOrders(ordersData);
        } else {
          console.error('Failed to load orders');
        }
      } catch (error) {
        console.error('Error loading orders:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'rgb(25, 135, 84)';
      case 'shipped':
        return 'rgb(251, 146, 60)';
      case 'processing':
        return 'rgb(59, 130, 246)';
      default:
        return 'rgb(100, 100, 100)';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="orders-page">
        <Header />
        <div className="loading">Loading your orders...</div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <Header />

      <div className="orders-content">
        <div className="page-title">Your Orders</div>

        {orders.length === 0 ? (
          <div className="no-orders">
            <h2>You haven't placed any orders yet</h2>
            <p>Start shopping to see your orders here!</p>
            <Link to="/" className="button-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <div className="order-id">Order #{order.id}</div>
                    <div className="order-date">{formatDate(order.date)}</div>
                  </div>
                  <div className="order-status">
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(order.status) }}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="order-items">
                  {order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <div className="item-details">
                        <div className="item-name">
                          Product ID: {item.productId}
                        </div>
                        <div className="item-quantity">
                          Quantity: {item.quantity}
                        </div>
                        <div className="item-delivery">
                          Delivery Option: {item.deliveryOptionId}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div className="order-total">
                    Total: ${order.total.toFixed(2)}
                  </div>
                  <div className="order-actions">
                    <Link
                      to={`/tracking/${order.id}`}
                      className="button-secondary track-button"
                    >
                      Track Package
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;