const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { HTTP_STATUS, ERROR_MESSAGES, ORDER_STATUS, PAYMENT_STATUS } = require('../config/constants');
const { generateResponse } = require('../utils/helpers');

// Create order from cart
const createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress || !paymentMethod) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Shipping address and payment method are required')
      );
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Cart is empty')
      );
    }

    // Create order
    const order = new Order({
      user: req.user.id,
      items: cart.items.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount: cart.finalPrice,
      shippingAddress,
      paymentMethod,
      status: ORDER_STATUS.PENDING,
    });

    await order.save();

    // Clear cart
    cart.items = [];
    cart.totalPrice = 0;
    cart.totalDiscount = 0;
    cart.finalPrice = 0;
    await cart.save();

    res.status(HTTP_STATUS.CREATED).json(
      generateResponse(true, 'Order created successfully', order)
    );
  } catch (error) {
    console.error('Create order error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Get user orders
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Orders fetched', orders)
    );
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Get order details
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');

    if (!order) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.ORDER_NOT_FOUND)
      );
    }

    // Check if user owns this order
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        generateResponse(false, 'Not authorized to view this order')
      );
    }

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Order fetched', order)
    );
  } catch (error) {
    console.error('Get order error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Update order status (admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !Object.values(ORDER_STATUS).includes(status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Invalid order status')
      );
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.ORDER_NOT_FOUND)
      );
    }

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Order status updated', order)
    );
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Update payment status (admin/payment gateway)
const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, transactionId } = req.body;

    if (!paymentStatus || !Object.values(PAYMENT_STATUS).includes(paymentStatus)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Invalid payment status')
      );
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus, transactionId },
      { new: true }
    );

    if (!order) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.ORDER_NOT_FOUND)
      );
    }

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Payment status updated', order)
    );
  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.ORDER_NOT_FOUND)
      );
    }

    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        generateResponse(false, 'Not authorized to cancel this order')
      );
    }

    if ([ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED].includes(order.status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Cannot cancel shipped or delivered orders')
      );
    }

    order.status = ORDER_STATUS.CANCELLED;
    await order.save();

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Order cancelled successfully', order)
    );
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrder,
  updateOrderStatus,
  updatePaymentStatus,
  cancelOrder,
};
