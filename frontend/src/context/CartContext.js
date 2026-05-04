import React, { createContext, useState, useCallback, useEffect } from 'react';
import { cartService } from '../services/api';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const response = await cartService.getCart();
      if (response.success) {
        setCart(response.data);
      }
    } catch (error) {
      console.error('Fetch cart error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = useCallback(async (productId, quantity) => {
    try {
      const response = await cartService.addToCart(productId, quantity);
      if (response.success) {
        setCart(response.data);
        return response;
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      throw error;
    }
  }, []);

  const removeFromCart = useCallback(async (productId) => {
    try {
      const response = await cartService.removeFromCart(productId);
      if (response.success) {
        setCart(response.data);
        return response;
      }
    } catch (error) {
      console.error('Remove from cart error:', error);
      throw error;
    }
  }, []);

  const updateCartItem = useCallback(async (productId, quantity) => {
    try {
      const response = await cartService.updateCart(productId, quantity);
      if (response.success) {
        setCart(response.data);
        return response;
      }
    } catch (error) {
      console.error('Update cart error:', error);
      throw error;
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      const response = await cartService.clearCart();
      if (response.success) {
        setCart(response.data);
        return response;
      }
    } catch (error) {
      console.error('Clear cart error:', error);
      throw error;
    }
  }, []);

  const value = {
    cart,
    loading,
    fetchCart,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    itemCount: cart?.items?.length || 0,
    totalPrice: cart?.finalPrice || 0,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
