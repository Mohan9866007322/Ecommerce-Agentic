const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
  getCart,
  addToCart,
  removeFromCart,
  updateCart,
  clearCart,
} = require('../controllers/cartController');

// All cart routes are protected
router.get('/', authMiddleware, getCart);
router.post('/add', authMiddleware, addToCart);
router.post('/remove', authMiddleware, removeFromCart);
router.put('/update', authMiddleware, updateCart);
router.delete('/clear', authMiddleware, clearCart);

module.exports = router;
