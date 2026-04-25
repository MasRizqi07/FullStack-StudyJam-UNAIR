import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ProductProvider } from '@/context/ProductContext';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import Home from '@/pages/Home';
import Checkout from '@/pages/Checkout';
import Orders from '@/pages/Orders';
import Tracking from '@/pages/Tracking';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import '@/styles/app.css';

function App() {
  return (
    <AuthProvider>
      <ProductProvider>
        <CartProvider>
          <Router future={{ v7_relativeSplatPath: true }}>
            <Helmet>
              <title>E-Commerce Platform</title>
              <meta name="description" content="Modern, accessible e-commerce platform with secure checkout" />
              <meta name="viewport" content="width=device-width, initial-scale=1" />
              <link rel="icon" type="image/svg+xml" href="/vite.svg" />
            </Helmet>
            <div className="app">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/tracking/:orderId" element={<Tracking />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Routes>
            </div>
          </Router>
        </CartProvider>
      </ProductProvider>
    </AuthProvider>
  );
}

export default App;
