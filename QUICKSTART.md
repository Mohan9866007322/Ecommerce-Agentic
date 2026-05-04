# Quick Start Guide for E-Commerce Platform

This is a **production-ready** full-stack e-commerce application. Follow these steps to get started.

## 🎯 5-Minute Quick Start

### Prerequisites
- Node.js 16+
- MongoDB
- Git

### Local Setup

```bash
# 1. Clone and navigate
git clone <repo-url>
cd ecommerce-app

# 2. Backend setup (Terminal 1)
cd backend
cp .env.example .env
npm install
npm run dev

# 3. Frontend setup (Terminal 2)
cd frontend
cp .env.example .env.local
npm install
npm start
```

**Done!** Visit http://localhost:3000

---

## 🐳 Docker Setup (2 minutes)

```bash
cd aws-deployment/docker
docker-compose up -d
```

Access:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Database: localhost:27017

---

## ☁️ AWS Deployment (30 minutes)

```bash
# 1. Install tools
# AWS CLI, Terraform, Docker

# 2. Configure AWS
aws configure

# 3. Deploy
cd aws-deployment/terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values
terraform init
terraform apply

# 4. Get URL
terraform output application_url
```

---

## 📚 Key Locations

| Component | Path | Port |
|-----------|------|------|
| **Backend** | `/backend` | 5000 |
| **Frontend** | `/frontend` | 3000 |
| **API Docs** | `/docs` | - |
| **Infrastructure** | `/aws-deployment` | - |

---

## 🔑 Key Features

✅ Full product catalog with search  
✅ Shopping cart system  
✅ Secure checkout with Stripe  
✅ User authentication  
✅ Order tracking  
✅ Product reviews  
✅ Admin dashboard  
✅ Auto-scaling on AWS  

---

## 📖 Full Documentation

- **[Setup Guide](./docs/SETUP.md)** - Detailed installation
- **[AWS Deployment](./aws-deployment/README.md)** - Production deployment
- **[API Documentation](./docs/API_DOCUMENTATION.md)** - All endpoints
- **[Troubleshooting](./docs/TROUBLESHOOTING.md)** - Common issues

---

## 🔧 Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/ecommerce
NODE_ENV=development
PORT=5000
JWT_SECRET=change_this_secret
```

### Frontend (.env.local)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🚀 Common Commands

```bash
# Development
npm run dev          # Backend
npm start           # Frontend

# Production
npm run build       # Frontend build
npm start           # Backend production

# Docker
docker-compose up   # Start all services
docker-compose down # Stop services

# Terraform
terraform plan      # Review changes
terraform apply     # Deploy
terraform destroy   # Clean up
```

---

## 🎓 Learning Path

1. **Understand architecture** → Read README.md
2. **Local development** → Follow SETUP.md
3. **API usage** → Check API_DOCUMENTATION.md
4. **Deployment** → Study AWS deployment guide
5. **Troubleshooting** → Use TROUBLESHOOTING.md

---

## 💡 Tips

- Use MongoDB Atlas for free cloud database
- Get free Stripe account for testing
- Use ngrok for webhook testing
- Enable auto-scaling in production

---

## 🤝 Need Help?

- Check documentation files
- Review example .env files
- Test with Postman
- Check server logs

---

**Ready to build? Start with `npm install` in both directories! 🚀**
