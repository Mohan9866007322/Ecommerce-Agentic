# E-Commerce Backend

Express.js + MongoDB backend for a full-featured e-commerce platform.

## Getting Started

### Prerequisites
- Node.js >= 16.0.0
- MongoDB instance (local or Atlas)
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   - MongoDB connection URI
   - JWT secret
   - Stripe API keys
   - Email service credentials
   - AWS credentials (for deployment)

3. **Start development server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Cart
- `GET /api/cart` - Get cart (protected)
- `POST /api/cart/add` - Add to cart (protected)
- `POST /api/cart/remove` - Remove from cart (protected)
- `PUT /api/cart/update` - Update quantity (protected)
- `DELETE /api/cart/clear` - Clear cart (protected)

### Orders
- `POST /api/orders` - Create order (protected)
- `GET /api/orders/my-orders` - Get user orders (protected)
- `GET /api/orders/:id` - Get order details (protected)
- `POST /api/orders/:id/cancel` - Cancel order (protected)
- `PUT /api/orders/:id/status` - Update order status (admin only)
- `PUT /api/orders/:id/payment-status` - Update payment status (admin only)

### Reviews
- `GET /api/reviews/product/:productId` - Get product reviews
- `POST /api/reviews` - Create review (protected)
- `PUT /api/reviews/:id` - Update review (protected)
- `DELETE /api/reviews/:id` - Delete review (protected)

## Project Structure

```
backend/
├── src/
│   ├── config/          # Database and constants
│   ├── controllers/      # Business logic
│   ├── middleware/       # Authentication and error handling
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── services/        # External services (payment, etc.)
│   ├── utils/           # Helper functions
│   └── server.js        # Entry point
├── .env.example         # Environment variables template
└── package.json
```

## Environment Variables

```
MONGODB_URI=mongodb://localhost:27017/ecommerce
NODE_ENV=development
PORT=5000
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=sk_test_...
CORS_ORIGIN=http://localhost:3000
```

## Testing

```bash
npm test
```

## Deployment

See [AWS Deployment Guide](../../aws-deployment/README.md)

## Technologies Used

- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **BCryptjs** - Password hashing
- **Stripe** - Payment processing
- **Cloudinary** - Image storage
- **Node Mailer** - Email service

## License

MIT
