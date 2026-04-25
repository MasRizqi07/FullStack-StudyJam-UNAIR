import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';

function Tracking() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrder = () => {
      try {
        const savedOrders = localStorage.getItem('orders');
        if (savedOrders) {
          const orders = JSON.parse(savedOrders);
          const foundOrder = orders.find(o => o.id === orderId);
          setOrder(foundOrder);
        }
      } catch (error) {
        console.error('Error loading order:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId]);

  const getTrackingSteps = (status) => {
    const steps = [
      { name: 'Order Placed', completed: true, date: '2026-04-20' },
      { name: 'Processing', completed: status !== 'Delivered', date: '2026-04-21' },
      { name: 'Shipped', completed: ['Shipped', 'Delivered'].includes(status), date: '2026-04-22' },
      { name: 'Delivered', completed: status === 'Delivered', date: '2026-04-25' }
    ];
    return steps;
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
      <div className="tracking-page">
        <Header />
        <div className="loading">Loading tracking information...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="tracking-page">
        <Header />
        <div className="error">
          <h2>Order Not Found</h2>
          <p>The order you're looking for doesn't exist.</p>
          <Link to="/orders" className="button-primary">View All Orders</Link>
        </div>
      </div>
    );
  }

  const trackingSteps = getTrackingSteps(order.status);

  return (
    <div className="tracking-page">
      <Header />

      <div className="tracking-content">
        <div className="page-title">Track Your Order</div>

        <div className="tracking-container">
          <div className="order-summary">
            <h3>Order #{order.id}</h3>
            <p>Ordered on {formatDate(order.date)}</p>
            <p>Total: ${order.total.toFixed(2)}</p>
            <div className="current-status">
              <span className="status-badge" style={{
                backgroundColor: order.status === 'Delivered' ? 'rgb(25, 135, 84)' :
                               order.status === 'Shipped' ? 'rgb(251, 146, 60)' : 'rgb(59, 130, 246)'
              }}>
                {order.status}
              </span>
            </div>
          </div>

          <div className="tracking-timeline">
            <h3>Tracking Timeline</h3>
            <div className="timeline">
              {trackingSteps.map((step, index) => (
                <div key={index} className={`timeline-step ${step.completed ? 'completed' : 'pending'}`}>
                  <div className="step-indicator">
                    <div className="step-circle"></div>
                    {index < trackingSteps.length - 1 && <div className="step-line"></div>}
                  </div>
                  <div className="step-content">
                    <div className="step-name">{step.name}</div>
                    <div className="step-date">{formatDate(step.date)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="delivery-info">
            <h3>Delivery Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <strong>Estimated Delivery:</strong>
                <span>June 25, 2026</span>
              </div>
              <div className="info-item">
                <strong>Carrier:</strong>
                <span>FastShip Express</span>
              </div>
              <div className="info-item">
                <strong>Tracking Number:</strong>
                <span>FS{order.id.split('-')[1]}</span>
              </div>
            </div>
          </div>

          <div className="order-items">
            <h3>Order Items</h3>
            {order.items.map((item, index) => (
              <div key={index} className="tracking-item">
                <div className="item-info">
                  <div className="item-name">Product ID: {item.productId}</div>
                  <div className="item-details">
                    Quantity: {item.quantity} | Delivery Option: {item.deliveryOptionId}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="tracking-actions">
            <Link to="/orders" className="button-secondary">Back to Orders</Link>
            <button className="button-primary">Contact Support</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Tracking;