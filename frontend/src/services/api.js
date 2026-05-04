import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

// Auth service
const authService = {
  register: async (userData) => {
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    if (response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  login: async (email, password) => {
    const response = await axios.post(`${API_URL}/auth/login`, { email, password });
    if (response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    return JSON.parse(localStorage.getItem('user'));
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  getProfile: async () => {
    const response = await axios.get(`${API_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await axios.put(`${API_URL}/auth/profile`, userData, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },
};

// Product service
const productService = {
  getAllProducts: async (page = 1, limit = 12, category = '', search = '') => {
    const response = await axios.get(`${API_URL}/products`, {
      params: { page, limit, category, search },
    });
    return response.data;
  },

  getProduct: async (id) => {
    const response = await axios.get(`${API_URL}/products/${id}`);
    return response.data;
  },

  createProduct: async (productData) => {
    const response = await axios.post(`${API_URL}/products`, productData, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  updateProduct: async (id, productData) => {
    const response = await axios.put(`${API_URL}/products/${id}`, productData, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  deleteProduct: async (id) => {
    const response = await axios.delete(`${API_URL}/products/${id}`, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },
};

// Cart service
const cartService = {
  getCart: async () => {
    const response = await axios.get(`${API_URL}/cart`, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  addToCart: async (productId, quantity) => {
    const response = await axios.post(
      `${API_URL}/cart/add`,
      { productId, quantity },
      { headers: { Authorization: `Bearer ${authService.getToken()}` } }
    );
    return response.data;
  },

  removeFromCart: async (productId) => {
    const response = await axios.post(
      `${API_URL}/cart/remove`,
      { productId },
      { headers: { Authorization: `Bearer ${authService.getToken()}` } }
    );
    return response.data;
  },

  updateCart: async (productId, quantity) => {
    const response = await axios.put(
      `${API_URL}/cart/update`,
      { productId, quantity },
      { headers: { Authorization: `Bearer ${authService.getToken()}` } }
    );
    return response.data;
  },

  clearCart: async () => {
    const response = await axios.delete(`${API_URL}/cart/clear`, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },
};

// Order service
const orderService = {
  createOrder: async (shippingAddress, paymentMethod) => {
    const response = await axios.post(
      `${API_URL}/orders`,
      { shippingAddress, paymentMethod },
      { headers: { Authorization: `Bearer ${authService.getToken()}` } }
    );
    return response.data;
  },

  getUserOrders: async () => {
    const response = await axios.get(`${API_URL}/orders/my-orders`, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  getOrder: async (id) => {
    const response = await axios.get(`${API_URL}/orders/${id}`, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  cancelOrder: async (id) => {
    const response = await axios.post(
      `${API_URL}/orders/${id}/cancel`,
      {},
      { headers: { Authorization: `Bearer ${authService.getToken()}` } }
    );
    return response.data;
  },
};

// Review service
const reviewService = {
  getProductReviews: async (productId, page = 1, limit = 10) => {
    const response = await axios.get(`${API_URL}/reviews/product/${productId}`, {
      params: { page, limit },
    });
    return response.data;
  },

  createReview: async (reviewData) => {
    const response = await axios.post(`${API_URL}/reviews`, reviewData, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  updateReview: async (id, reviewData) => {
    const response = await axios.put(`${API_URL}/reviews/${id}`, reviewData, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },

  deleteReview: async (id) => {
    const response = await axios.delete(`${API_URL}/reviews/${id}`, {
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return response.data;
  },
};

export { authService, productService, cartService, orderService, reviewService };
