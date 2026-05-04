const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');

// Public routes
router.get('/product/:productId', getProductReviews);

// Protected routes
router.post('/', authMiddleware, createReview);
router.put('/:id', authMiddleware, updateReview);
router.delete('/:id', authMiddleware, deleteReview);

module.exports = router;
