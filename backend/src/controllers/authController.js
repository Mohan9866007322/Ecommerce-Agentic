const User = require('../models/User');
const {
  hashPassword,
  comparePassword,
  generateToken,
  validateEmail,
  generateResponse,
} = require('../utils/helpers');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../config/constants');

// User Registration
const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, confirmPassword } =
      req.body;

    // Validation
    if (!firstName || !lastName || !email || !password || !phone) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'All fields are required')
      );
    }

    if (password !== confirmPassword) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Passwords do not match')
      );
    }

    if (!validateEmail(email)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Invalid email format')
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(HTTP_STATUS.CONFLICT).json(
        generateResponse(false, 'User already exists')
      );
    }

    // Create new user
    const newUser = new User({
      firstName,
      lastName,
      email,
      password,
      phone,
    });

    await newUser.save();

    const token = generateToken(newUser._id, newUser.role);

    res.status(HTTP_STATUS.CREATED).json(
      generateResponse(true, 'User registered successfully', {
        user: {
          id: newUser._id,
          email: newUser.email,
          role: newUser.role,
        },
        token,
      })
    );
  } catch (error) {
    console.error('Register error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// User Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        generateResponse(false, 'Email and password are required')
      );
    }

    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await comparePassword(password, user.password))) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(
        generateResponse(false, ERROR_MESSAGES.INVALID_CREDENTIALS)
      );
    }

    const token = generateToken(user._id, user.role);

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Login successful', {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
        token,
      })
    );
  } catch (error) {
    console.error('Login error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Get User Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.USER_NOT_FOUND)
      );
    }

    res.status(HTTP_STATUS.OK).json(generateResponse(true, 'Profile fetched', user));
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

// Update User Profile
const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, address } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { firstName, lastName, phone, address },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json(
        generateResponse(false, ERROR_MESSAGES.USER_NOT_FOUND)
      );
    }

    res.status(HTTP_STATUS.OK).json(
      generateResponse(true, 'Profile updated successfully', user)
    );
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
      generateResponse(false, ERROR_MESSAGES.SERVER_ERROR)
    );
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};
