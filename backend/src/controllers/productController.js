const Product = require('../models/Product');
const { HTTP_STATUS, ERROR_MESSAGES, PAGINATION } = require('../config/constants');
const { generateResponse } = require('../utils/helpers');

// Get all products with pagination and filtering
const getAllProducts = async (req, res) => {
  try {
    const { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT, category, search } = req.query;

    const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
    const limitNum = Math.min(parseInt(limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
    const skip = (pageNum - 1) * limitNum;

    const filter = { isActive: true };
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter)
      .populate('seller', 'firstName lastName')
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(filter);

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Products fetched', {
        products,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      })
    );
  } catch (error) {
    console.error('Get products error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Get single product
const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'firstName lastName email')
      .populate('reviews');

    if (!product) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.PRODUCT_NOT_FOUND)
      );
    }

    res.status(HTTP_STATUS.OK).json(generateResponse(true, 'Product fetched', product));
  } catch (error) {
    console.error('Get product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Create product (admin only)
const createProduct = async (req, res) => {
  try {
    const { name, description, price, discount, category, stock, sku, images } = req.body;

    // Validation
    if (!name || !description || !price || !category || !stock || !sku) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'All required fields must be provided')
      );
    }

    // Check if SKU already exists
    const existingSKU = await Product.findOne({ sku });
    if (existingSKU) {
      return res.status(HTTP_STATUS.CONFLICT).json(
        generateResponse(false, 'SKU already exists')
      );
    }

    const newProduct = new Product({
      name,
      description,
      price,
      discount: discount || 0,
      category,
      stock,
      sku,
      images: images || [],
      seller: req.user.id,
    });

    await newProduct.save();

    res.status(HTTP_STATUS.CREATED).json(
      generateResponse(true, 'Product created successfully', newProduct)
    );
  } catch (error) {
    console.error('Create product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.PRODUCT_NOT_FOUND)
      );
    }

    // Check if user is seller or admin
    if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        generateResponse(false, 'Not authorized to update this product')
      );
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Product updated successfully', updatedProduct)
    );
  } catch (error) {
    console.error('Update product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.PRODUCT_NOT_FOUND)
      );
    }

    if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json(
        generateResponse(false, 'Not authorized to delete this product')
      );
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(HTTP_STATUS.OK).json(generateResponse(true, 'Product deleted successfully'));
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

module.exports = {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
