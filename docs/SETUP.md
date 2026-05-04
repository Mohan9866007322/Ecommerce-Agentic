# Getting Started - E-Commerce Application

Complete setup guide for the e-commerce application.

## 📋 Table of Contents

1. [System Requirements](#system-requirements)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running Locally](#running-locally)
5. [Testing](#testing)
6. [Next Steps](#next-steps)

---

## ✅ System Requirements

### Minimum Requirements
- **CPU**: 2 cores
- **RAM**: 4GB
- **Disk**: 10GB free space
- **OS**: Windows, macOS, or Linux

### Required Software
- **Node.js**: 16.0.0 or higher
- **npm**: 8.0.0 or higher
- **MongoDB**: 5.0 or higher (or MongoDB Atlas account)
- **Git**: 2.0 or higher
- **Docker**: 20.10+ (optional, for containerized development)

### Recommended Software
- **Visual Studio Code**: With extensions for Node.js and React
- **Postman**: For API testing
- **MongoDB Compass**: For database visualization

---

## 🔧 Installation

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/ecommerce-app.git
cd ecommerce-app
```

### 2. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd ../frontend
npm install
```

---

## ⚙️ Configuration

### 1. Backend Configuration

**Create .env file:**
```bash
cd backend
cp .env.example .env
```

**Edit .env file:**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce
NODE_ENV=development
PORT=5000

# Security
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d

# External APIs
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_PUBLIC_KEY=pk_test_your_stripe_key

# Cloudinary (Image uploads)
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# CORS
CORS_ORIGIN=http://localhost:3000
```

**Getting API Keys:**

- **Stripe**: https://dashboard.stripe.com
- **Cloudinary**: https://cloudinary.com/console
- **Gmail SMTP**: Enable 2FA and generate app password

### 2. Frontend Configuration

**Create .env.local file:**
```bash
cd frontend
cp .env.example .env.local
```

**Edit .env.local file:**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_your_stripe_key
```

### 3. MongoDB Setup

**Option A: Local MongoDB**
```bash
# macOS with Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Linux
sudo apt-get install mongodb
sudo systemctl start mongodb

# Windows
# Download from https://www.mongodb.com/try/download/community
# Run installer and follow setup
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/ecommerce`
4. Add to `MONGODB_URI` in .env

---

## 🚀 Running Locally

### Option 1: Without Docker

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server running on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
# App running on http://localhost:3000
```

### Option 2: With Docker Compose

```bash
# From root directory
cd aws-deployment/docker
docker-compose up -d

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# MongoDB: localhost:27017
```

**Stop containers:**
```bash
docker-compose down
```

---

## 🧪 Testing

### Backend Testing

```bash
cd backend

# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test
npm test -- auth.test.js
```

### API Testing with Postman

1. **Import API Collection**
   - Open Postman
   - Click "Import" → "URL"
   - Paste: `http://localhost:5000/postman-collection.json`

2. **Create Environment**
   - Click "Environments"
   - Create new environment
   - Set variables:
     - `base_url`: `http://localhost:5000`
     - `token`: (get from login response)

3. **Test Endpoints**
   - Go to "Collections"
   - Select endpoint and click "Send"

### Frontend Testing

```bash
cd frontend

# Run tests
npm test

# Build for production
npm run build

# Preview build
npm install -g serve
serve -s build
```

---

## 📝 Quick API Test

### 1. Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "Test123!",
    "confirmPassword": "Test123!",
    "phone": "+1234567890"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Test123!"
  }'
```

Response includes `token` - save it for authenticated requests.

### 3. Get Products

```bash
curl http://localhost:5000/api/products
```

### 4. Add to Cart (Protected)

```bash
curl -X POST http://localhost:5000/api/cart/add \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "product_id_here",
    "quantity": 2
  }'
```

---

## 🌍 Access Application

After starting the servers:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **MongoDB**: mongodb://localhost:27017

---

## 📂 Project Structure Overview

```
ecommerce-app/
├── backend/              # Express.js API
│   ├── src/
│   │   ├── models/      # Database schemas
│   │   ├── routes/      # API endpoints
│   │   ├── controllers/ # Business logic
│   │   └── server.js    # Entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/            # React application
│   ├── public/
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/     # Page components
│   │   ├── context/   # State management
│   │   └── services/  # API client
│   ├── package.json
│   └── .env.example
│
└── aws-deployment/      # AWS deployment config
    ├── docker/         # Docker files
    ├── terraform/      # Infrastructure as Code
    └── ci-cd/         # GitHub Actions workflows
```

---

## 🔄 Development Workflow

### Making Changes

1. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes**
   - Edit files
   - Test changes locally

3. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: description of changes"
   ```

4. **Push to GitHub**
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Create Pull Request**
   - Go to GitHub
   - Click "New Pull Request"
   - Fill in description
   - Request reviews

### Code Style

**Backend (Node.js):**
- Follow ESLint rules
- Use async/await
- Add JSDoc comments

**Frontend (React):**
- Use functional components
- Follow ESLint rules
- Component naming: PascalCase
- File naming: lowercase with hyphens

---

## 🐛 Common Issues

### Issue: "Cannot find module"
```bash
# Solution: Install dependencies
npm install
```

### Issue: MongoDB Connection Error
```bash
# Check if MongoDB is running
mongosh

# Or use MongoDB Atlas connection string
```

### Issue: Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Issue: CORS Errors
```
# Check CORS_ORIGIN in backend/.env
# Should match frontend URL (http://localhost:3000)
```

### Issue: Frontend Can't Connect to API
```
# Check REACT_APP_API_URL in frontend/.env.local
# Should be http://localhost:5000/api
```

---

## 📚 Useful Commands

```bash
# Backend
npm install        # Install dependencies
npm run dev       # Start development server with auto-reload
npm start         # Start production server
npm test          # Run tests
npm run lint      # Run linter

# Frontend
npm install       # Install dependencies
npm start         # Start development server
npm build         # Build for production
npm test          # Run tests
npm run lint      # Run linter

# Git
git status        # Check status
git log          # View commits
git diff         # View changes
git stash        # Save changes temporarily
git merge        # Merge branches
```

---

## 🚀 Next Steps

1. **Explore the codebase**
   - Read backend README
   - Read frontend README
   - Check API documentation

2. **Add sample data**
   ```bash
   cd backend
   npm run seed  # If seed script exists
   ```

3. **Create admin account**
   - Use register endpoint
   - Manually update user role to "admin" in MongoDB

4. **Customize branding**
   - Update app name in frontend
   - Change colors in Tailwind config
   - Update logo and favicon

5. **Deploy to production**
   - See AWS Deployment Guide
   - Configure domain
   - Set up SSL/TLS

---

## 📞 Support

Need help?
- Check [API Documentation](../docs/API_DOCUMENTATION.md)
- See [Troubleshooting Guide](../docs/TROUBLESHOOTING.md)
- Review error logs in browser console or terminal

---

**Happy coding! 🎉**
