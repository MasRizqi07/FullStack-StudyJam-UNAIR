import { createContext, useContext, useReducer, useEffect } from 'react';

// Cart Context
const CartContext = createContext();

// Cart Actions
const cartActions = {
  ADD_TO_CART: 'ADD_TO_CART',
  REMOVE_FROM_CART: 'REMOVE_FROM_CART',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  LOAD_CART: 'LOAD_CART'
};

// Cart Reducer
function cartReducer(state, action) {
  switch (action.type) {
    case cartActions.ADD_TO_CART: {
      const existingItem = state.items.find(item => item.productId === action.payload.productId);

      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.productId === action.payload.productId
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          )
        };
      }

      return {
        ...state,
        items: [...state.items, action.payload]
      };
    }

    case cartActions.REMOVE_FROM_CART:
      return {
        ...state,
        items: state.items.filter(item => item.productId !== action.payload)
      };

    case cartActions.UPDATE_QUANTITY:
      return {
        ...state,
        items: state.items.map(item =>
          item.productId === action.payload.productId
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };

    case cartActions.CLEAR_CART:
      return {
        ...state,
        items: []
      };

    case cartActions.LOAD_CART:
      return {
        ...state,
        items: action.payload
      };

    default:
      return state;
  }
}

// Initial State
const initialState = {
  items: []
};

// Cart Provider Component
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from API on mount
  useEffect(() => {
    const loadCart = async () => {
      try {
        const response = await fetch('/api/cart');
        if (response.ok) {
          const cartData = await response.json();
          dispatch({ type: cartActions.LOAD_CART, payload: cartData });
        }
      } catch (error) {
        console.error('Error loading cart from API:', error);
      }
    };

    loadCart();
  }, []);

  // Save cart to API whenever it changes
  useEffect(() => {
    const saveCart = async () => {
      try {
        await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(state.items),
        });
      } catch (error) {
        console.error('Error saving cart to API:', error);
      }
    };

    if (state.items.length >= 0) { // Only save after initial load
      saveCart();
    }
  }, [state.items]);

  // Cart Actions
  const addToCart = (productId, quantity = 1, deliveryOptionId = '1') => {
    dispatch({
      type: cartActions.ADD_TO_CART,
      payload: { productId, quantity, deliveryOptionId }
    });
  };

  const removeFromCart = (productId) => {
    dispatch({
      type: cartActions.REMOVE_FROM_CART,
      payload: productId
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    dispatch({
      type: cartActions.UPDATE_QUANTITY,
      payload: { productId, quantity }
    });
  };

  const clearCart = () => {
    dispatch({ type: cartActions.CLEAR_CART });
  };

  // Computed values
  const cartCount = state.items.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = state.items.reduce((total, item) => {
    // This will be calculated with product prices later
    return total + item.quantity;
  }, 0);

  // Place order function
  const placeOrder = async () => {
    if (state.items.length === 0) return null;

    const order = {
      id: `order-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      total: cartTotal, // This should be calculated with actual prices
      status: 'Processing',
      items: [...state.items]
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(order),
      });

      if (response.ok) {
        // Clear cart
        dispatch({ type: cartActions.CLEAR_CART });
        return order;
      } else {
        throw new Error('Failed to place order');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      return null;
    }
  };

  const value = {
    items: state.items,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    placeOrder
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to use cart context
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}