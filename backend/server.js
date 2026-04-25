import express from 'express';
import cors from 'cors';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Load initial data
let products = JSON.parse(readFileSync(join(__dirname, '../gdgoc-project/starting-code/backend/products.json'), 'utf8'));
let cart = JSON.parse(readFileSync(join(__dirname, '../gdgoc-project/starting-code/backend/cart.json'), 'utf8'));
let deliveryOptions = JSON.parse(readFileSync(join(__dirname, '../gdgoc-project/starting-code/backend/deliveryOptions.json'), 'utf8'));

// In-memory storage for orders and users (in production, use a database)
let orders = [];
let users = [];

// Routes

// Products
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// Cart
app.get('/api/cart', (req, res) => {
  res.json(cart);
});

app.post('/api/cart', (req, res) => {
  const { productId, quantity, deliveryOptionId } = req.body;

  const existingItem = cart.find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ productId, quantity, deliveryOptionId });
  }

  res.json(cart);
});

app.put('/api/cart/:productId', (req, res) => {
  const { quantity } = req.body;
  const item = cart.find(item => item.productId === req.params.productId);

  if (item) {
    item.quantity = quantity;
    if (item.quantity <= 0) {
      cart = cart.filter(item => item.productId !== req.params.productId);
    }
    res.json(cart);
  } else {
    res.status(404).json({ error: 'Item not found in cart' });
  }
});

app.delete('/api/cart/:productId', (req, res) => {
  cart = cart.filter(item => item.productId !== req.params.productId);
  res.json(cart);
});

app.delete('/api/cart', (req, res) => {
  cart = [];
  res.json(cart);
});

// Delivery Options
app.get('/api/delivery-options', (req, res) => {
  res.json(deliveryOptions);
});

// Orders
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { items, total } = req.body;

  const order = {
    id: `order-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    total,
    status: 'Processing',
    items
  };

  orders.unshift(order); // Add to beginning
  res.status(201).json(order);
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

// Users (Authentication)
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const user = {
    id: Date.now().toString(),
    name,
    email,
    password, // In production, hash this password!
    createdAt: new Date().toISOString()
  };

  users.push(user);

  const userResponse = { id: user.id, name: user.name, email: user.email };
  res.status(201).json(userResponse);
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    const userResponse = { id: user.id, name: user.name, email: user.email };
    res.json(userResponse);
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Serve static files from the React build
app.use(express.static(join(__dirname, '../gdgoc-project/dist')));

// Catch all handler: send back React's index.html file for client-side routing
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../gdgoc-project/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});