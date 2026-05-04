const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../config/constants');
const { generateResponse } = require('../utils/helpers');

// Get cart
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
      await cart.save();
    }

    res.status(HTTP_STATUS.OK).json(generateResponse(true, 'Cart fetched', cart));
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Add to cart
const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Product ID and quantity are required')
      );
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.PRODUCT_NOT_FOUND)
      );
    }

    if (product.stock < quantity) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Insufficient stock')
      );
    }

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    const existingItem = cart.items.find(item => item.product.toString() === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
        price: product.price,
        discount: product.discount,
      });
    }

    // Calculate totals
    let totalPrice = 0;
    let totalDiscount = 0;

    cart.items.forEach(item => {
      totalPrice += item.price * item.quantity;
      totalDiscount += (item.price * item.quantity * item.discount) / 100;
    });

    cart.totalPrice = totalPrice;
    cart.totalDiscount = totalDiscount;
    cart.finalPrice = totalPrice - totalDiscount;

    await cart.save();

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Product added to cart', cart)
    );
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Remove from cart
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Product ID is required')
      );
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, 'Cart not found')
      );
    }

    cart.items = cart.items.filter(item => item.product.toString() !== productId);

    // Recalculate totals
    let totalPrice = 0;
    let totalDiscount = 0;

    cart.items.forEach(item => {
      totalPrice += item.price * item.quantity;
      totalDiscount += (item.price * item.quantity * item.discount) / 100;
    });

    cart.totalPrice = totalPrice;
    cart.totalDiscount = totalDiscount;
    cart.finalPrice = totalPrice - totalDiscount;

    await cart.save();

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Product removed from cart', cart)
    );
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Update cart quantity
const updateCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Product ID and quantity are required')
      );
    }

    if (quantity < 1) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Quantity must be at least 1')
      );
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, 'Cart not found')
      );
    }

    const item = cart.items.find(item => item.product.toString() === productId);
    if (!item) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, 'Product not in cart')
      );
    }

    item.quantity = quantity;

    // Recalculate totals
    let totalPrice = 0;
    let totalDiscount = 0;

    cart.items.forEach(item => {
      totalPrice += item.price * item.quantity;
      totalDiscount += (item.price * item.quantity * item.discount) / 100;
    });

    cart.totalPrice = totalPrice;
    cart.totalDiscount = totalDiscount;
    cart.finalPrice = totalPrice - totalDiscount;

    await cart.save();

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Cart updated', cart)
    );
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Clear cart
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, 'Cart not found')
      );
    }

    cart.items = [];
    cart.totalPrice = 0;
    cart.totalDiscount = 0;
    cart.finalPrice = 0;

    await cart.save();

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Cart cleared', cart)
    );
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

module.exports = {
  getCart,
  addToCart,
  removeFromCart,
  updateCart,
  clearCart,
};
