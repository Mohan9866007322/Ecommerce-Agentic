const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../config/constants');
const { generateResponse } = require('../utils/helpers');

// Create review
const createReview = async (req, res) => {
  try {
    const { productId, rating, title, comment, images } = req.body;

    if (!productId || !rating || !title || !comment) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'All fields are required')
      );
    }

    if (rating < 1 || rating > 5) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Rating must be between 1 and 5')
      );
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.PRODUCT_NOT_FOUND)
      );
    }

    // Check if user has purchased this product
    const order = await Order.findOne({
      user: req.user.id,
      'items.product': productId,
    });

    const review = new Review({
      product: productId,
      user: req.user.id,
      rating,
      title,
      comment,
      images: images || [],
      verified: !!order,
    });

    await review.save();

    // Update product rating
    const reviews = await Review.find({ product: productId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    product.rating = avgRating;
    product.reviews.push(review._id);
    await product.save();

    res.status(HTTP_STATUS.CREATED).json(
      generateResponse(true, 'Review created successfully', review)
    );
  } catch (error) {
    console.error('Create review error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Get product reviews
const getProductReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'firstName lastName avatar')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments({ product: req.params.productId });

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Reviews fetched', {
        reviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      })
    );
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Update review
const updateReview = async (req, res) => {
  try {
    const { rating, title, comment, images } = req.body;

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, 'Review not found')
      );
    }

    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        generateResponse(false, 'Not authorized to update this review')
      );
    }

    review.rating = rating || review.rating;
    review.title = title || review.title;
    review.comment = comment || review.comment;
    if (images) review.images = images;

    await review.save();

    // Update product rating
    const product = await Product.findById(review.product);
    const reviews = await Review.find({ product: review.product });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    product.rating = avgRating;
    await product.save();

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Review updated successfully', review)
    );
  } catch (error) {
    console.error('Update review error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Delete review
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, 'Review not found')
      );
    }

    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        generateResponse(false, 'Not authorized to delete this review')
      );
    }

    const productId = review.product;
    await Review.findByIdAndDelete(req.params.id);

    // Update product rating
    const product = await Product.findById(productId);
    const reviews = await Review.find({ product: productId });
    if (reviews.length > 0) {
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      product.rating = avgRating;
    } else {
      product.rating = 0;
    }
    product.reviews = product.reviews.filter(id => id.toString() !== req.params.id);
    await product.save();

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Review deleted successfully')
    );
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
};
