# E-Commerce Application - Complete Guide

A production-grade, full-stack e-commerce platform built with **Node.js + Express**, **React**, **MongoDB**, and deployed on **AWS**.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Local Development](#local-development)
- [AWS Deployment](#aws-deployment)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Contributing](#contributing)

---

## ✨ Features

### Customer Features
- 🛍️ Browse and search products
- 🛒 Shopping cart management
- 💳 Secure checkout with Stripe
- 👤 User authentication and profiles
- ⭐ Product reviews and ratings
- 📦 Order history and tracking
- 🔍 Advanced filtering by category

### Admin Features
- 📊 Dashboard
- 📦 Product management (CRUD)
- 👥 User management
- 📈 Order management
- 💰 Sales analytics

### Technical Features
- ✅ JWT authentication
- 🔐 Password hashing with bcrypt
- 🖼️ Image uploads to Cloudinary
- 📧 Email notifications
- 🚀 Auto-scaling infrastructure
- 🐳 Docker containerization
- 🔄 CI/CD pipeline with GitHub Actions
- 📊 CloudWatch monitoring

---

## 🛠 Tech Stack

### Backend
- **Node.js** (v18+) - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Stripe** - Payment processing

### Frontend
- **React** (v18+) - UI library
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Context API** - State management

### Infrastructure
- **AWS** - Cloud platform
  - **ECS/Fargate** - Container orchestration
  - **EC2** - Virtual servers
  - **RDS/DocumentDB** - Managed database
  - **S3** - Object storage
  - **CloudFront** - CDN
  - **ALB** - Load balancer
  - **CloudWatch** - Monitoring
- **Docker** - Containerization
- **Terraform** - Infrastructure as Code

### CI/CD
- **GitHub Actions** - Continuous integration/deployment
- **ECR** - Docker image registry

---

## 📁 Project Structure

```
ecommerce-app/
├── backend/
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/        # Custom middleware
│   │   ├── models/            # MongoDB schemas
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Helper functions
│   │   └── server.js          # Entry point
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── context/           # Context providers
│   │   ├── hooks/             # Custom hooks
│   │   ├── pages/             # Page components
│   │   ├── services/          # API client
│   │   ├── styles/            # CSS files
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── aws-deployment/
│   ├── docker/
│   │   ├── Dockerfile.backend
│   │   ├── Dockerfile.frontend
│   │   ├── nginx.conf
│   │   └── docker-compose.yml
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── networking.tf
│   │   ├── ecs.tf
│   │   ├── storage.tf
│   │   ├── database.tf
│   │   ├── outputs.tf
│   │   └── terraform.tfvars.example
│   ├── ci-cd/
│   │   └── .github/workflows/deploy.yml
│   ├── deploy.sh
│   └── README.md
│
├── docs/
│   ├── SETUP.md               # Setup guide
│   ├── AWS_DEPLOYMENT.md      # AWS deployment guide
│   ├── API_DOCUMENTATION.md   # API docs
│   └── TROUBLESHOOTING.md     # Common issues
│
├── README.md
└── .gitignore
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16.0.0
- MongoDB (local or Atlas)
- Docker & Docker Compose
- Git

### Option 1: Local Development with Docker

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ecommerce-app.git
   cd ecommerce-app
   ```

2. **Setup environment variables**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env.local
   ```

3. **Update environment variables**
   - Edit `backend/.env` with your configuration
   - Edit `frontend/.env.local` with API URL

4. **Start with Docker Compose**
   ```bash
   cd aws-deployment/docker
   docker-compose up -d
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017

### Option 2: Local Development Without Docker

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend (in new terminal):**
```bash
cd frontend
npm install
npm start
```

---

## 📚 API Documentation

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "securepass123",
  "confirmPassword": "securepass123",
  "phone": "+1234567890"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "email": "john@example.com",
      "firstName": "John",
      "role": "user"
    },
    "token": "jwt_token_here"
  }
}
```

### Product Endpoints

#### Get All Products
```http
GET /api/products?page=1&limit=12&category=Electronics&search=laptop

Headers:
Authorization: Bearer {token}
```

#### Get Single Product
```http
GET /api/products/{productId}
```

#### Create Product (Admin)
```http
POST /api/products
Content-Type: application/json
Authorization: Bearer {token}

{
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "discount": 10,
  "category": "Electronics",
  "stock": 100,
  "sku": "SKU123",
  "images": [
    {
      "url": "image_url",
      "alt": "Product image"
    }
  ]
}
```

### Cart Endpoints

#### Get Cart
```http
GET /api/cart
Authorization: Bearer {token}
```

#### Add to Cart
```http
POST /api/cart/add
Content-Type: application/json
Authorization: Bearer {token}

{
  "productId": "product_id",
  "quantity": 2
}
```

#### Update Cart Item
```http
PUT /api/cart/update
Content-Type: application/json
Authorization: Bearer {token}

{
  "productId": "product_id",
  "quantity": 5
}
```

#### Remove from Cart
```http
POST /api/cart/remove
Content-Type: application/json
Authorization: Bearer {token}

{
  "productId": "product_id"
}
```

### Order Endpoints

#### Create Order
```http
POST /api/orders
Content-Type: application/json
Authorization: Bearer {token}

{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "zipCode": "10001"
  },
  "paymentMethod": "credit_card"
}
```

#### Get User Orders
```http
GET /api/orders/my-orders
Authorization: Bearer {token}
```

#### Get Order Details
```http
GET /api/orders/{orderId}
Authorization: Bearer {token}
```

#### Cancel Order
```http
POST /api/orders/{orderId}/cancel
Authorization: Bearer {token}
```

### Review Endpoints

#### Get Product Reviews
```http
GET /api/reviews/product/{productId}?page=1&limit=10
```

#### Create Review
```http
POST /api/reviews
Content-Type: application/json
Authorization: Bearer {token}

{
  "productId": "product_id",
  "rating": 5,
  "title": "Great product!",
  "comment": "Very satisfied with this purchase",
  "images": ["image_url"]
}
```

#### Update Review
```http
PUT /api/reviews/{reviewId}
Content-Type: application/json
Authorization: Bearer {token}

{
  "rating": 4,
  "title": "Updated review",
  "comment": "Updated comment"
}
```

#### Delete Review
```http
DELETE /api/reviews/{reviewId}
Authorization: Bearer {token}
```

---

## 📊 Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String,
  password: String (hashed),
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  role: String (user|admin),
  avatar: String,
  isVerified: Boolean,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Product Model
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,
  discount: Number,
  category: String,
  images: [{
    url: String,
    alt: String
  }],
  stock: Number,
  sku: String (unique),
  rating: Number,
  reviews: [ObjectId],
  seller: ObjectId (ref: User),
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Order Model
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  items: [{
    product: ObjectId,
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  shippingAddress: Object,
  status: String (pending|confirmed|processing|shipped|delivered|cancelled),
  paymentStatus: String (pending|completed|failed|refunded),
  paymentMethod: String,
  transactionId: String,
  estimatedDelivery: Date,
  trackingNumber: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## ☁️ AWS Deployment

### Prerequisites
- AWS Account
- AWS CLI configured
- Terraform >= 1.0
- Docker & Docker Compose

### Deployment Steps

#### 1. Prepare Infrastructure Variables
```bash
cd aws-deployment/terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` with your values:
```hcl
aws_region      = "us-east-1"
environment     = "production"
mongodb_password = "your_secure_password"
jwt_secret      = "your_jwt_secret"
stripe_key      = "your_stripe_key"
```

#### 2. Initialize Terraform
```bash
terraform init
```

#### 3. Plan Deployment
```bash
terraform plan -out=tfplan
```

#### 4. Apply Configuration
```bash
terraform apply tfplan
```

#### 5. Get Outputs
```bash
terraform output
```

### Architecture Overview

```
┌─────────────────────────────────────────────┐
│           Internet / Route53                 │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│        CloudFront (CDN)                     │
│        S3 Static Assets                     │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│    Application Load Balancer (ALB)          │
│    Port 80/443                              │
└────────────────┬────────────────────────────┘
                 │
     ┌───────────┴───────────┐
     │                       │
┌────▼──────────┐   ┌────────▼────────┐
│  ECS Cluster  │   │  ECS Cluster    │
│  Frontend     │   │  Backend        │
│  Fargate      │   │  Fargate        │
└────┬──────────┘   └────────┬────────┘
     │                       │
     └───────────┬───────────┘
                 │
        ┌────────▼────────┐
        │  DocumentDB     │
        │  MongoDB        │
        │  (RDS)          │
        └─────────────────┘
```

### Cost Estimation (Monthly)
- **ECS/Fargate**: $30-50
- **ALB**: $20-30
- **DocumentDB**: $50-100
- **S3 + CloudFront**: $10-50
- **Data Transfer**: $5-20
- **Total**: $115-250 (approximate)

---

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```env
MONGODB_URI=mongodb://localhost:27017/ecommerce
NODE_ENV=development
PORT=5000
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=sk_test_...
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env.local)**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...
```

---

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Error**
```bash
# Check if MongoDB is running
mongosh

# Or use MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce
```

**Port Already in Use**
```bash
# Find and kill process on port 5000
lsof -i :5000
kill -9 <PID>
```

**CORS Errors**
- Check CORS_ORIGIN in backend .env
- Ensure frontend URL matches the allowed origin

**Docker Image Build Fails**
```bash
# Clean up and rebuild
docker-compose down
docker system prune -a
docker-compose up --build
```

---

## 📈 Monitoring & Logging

### CloudWatch
- **Logs**: `/ecs/ecommerce`
- **Metrics**: CPU, Memory, Request Count
- **Alarms**: Set up for errors and high resource usage

### Health Checks
- **Backend**: `GET /health`
- **Frontend**: HTTP status 200
- **Database**: Connection monitoring

---

## 🔐 Security Best Practices

1. ✅ Always use HTTPS in production
2. ✅ Rotate secrets regularly
3. ✅ Use AWS Secrets Manager for sensitive data
4. ✅ Enable SSL/TLS certificates
5. ✅ Set up WAF (Web Application Firewall)
6. ✅ Monitor CloudWatch for suspicious activities
7. ✅ Regular security audits
8. ✅ Keep dependencies updated

---

## 📦 Deployment Automation

### GitHub Actions
- Automatic build and test on push
- ECR image push
- ECS deployment on main branch

### Manual Deployment
```bash
cd aws-deployment
chmod +x deploy.sh
./deploy.sh
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

## 📝 License

MIT License - feel free to use this project

---

## 📞 Support

For issues and questions:
- GitHub Issues
- Email: support@example.com
- Documentation: /docs

---

**Happy coding! 🚀**
