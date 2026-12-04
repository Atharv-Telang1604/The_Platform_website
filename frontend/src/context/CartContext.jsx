import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  // Sync cart items whenever logged in user changes or logs out
  useEffect(() => {
    if (!user) {
      setItems([]);
    } else {
      try {
        const userKey = `cart_user_${user.id || user.email}`;
        const saved = localStorage.getItem(userKey);
        setItems(saved ? JSON.parse(saved) : []);
      } catch {
        setItems([]);
      }
    }
  }, [user]);

  // Persist items to local storage under user-specific key
  useEffect(() => {
    if (user && user.id) {
      const userKey = `cart_user_${user.id || user.email}`;
      localStorage.setItem(userKey, JSON.stringify(items));
    }
  }, [items, user]);

  const addItem = useCallback((item) => {
    setItems((prev) => [...prev, { ...item, cartId: Date.now() + Math.random() }]);
  }, []);

  const removeItem = useCallback((cartId) => {
    setItems((prev) => prev.filter((i) => i.cartId !== cartId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    if (user && user.id) {
      localStorage.removeItem(`cart_user_${user.id || user.email}`);
    }
  }, [user]);

  const totalItems = items.length;

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart, totalItems }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
