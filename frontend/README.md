# E-Commerce Frontend

React-based frontend for a full-featured e-commerce platform.

## Getting Started

### Prerequisites
- Node.js >= 16.0.0
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your configuration:
   - API URL (backend server)
   - Stripe public key

3. **Start development server**
   ```bash
   npm start
   ```
   Frontend runs on `http://localhost:3000`

## Features

- 🛍️ Product Catalog with Search & Filters
- 🛒 Shopping Cart Management
- 👤 User Authentication
- 📦 Order Management
- ⭐ Product Reviews & Ratings
- 💳 Stripe Payment Integration
- 📱 Responsive Design
- 🔐 JWT-based Security

## Project Structure

```
frontend/
├── public/              # Static files
├── src/
│   ├── components/      # Reusable components
│   ├── context/         # React Context (Auth, Cart)
│   ├── hooks/           # Custom hooks
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── styles/          # CSS files
│   ├── App.js          # Main app component
│   └── index.js        # Entry point
├── .env.example         # Environment variables template
└── package.json
```

## Environment Variables

```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...
```

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests

## Technologies Used

- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS
- **Stripe** - Payment processing
- **Context API** - State management

## Components

- `Navbar` - Navigation header
- `ProductCard` - Product display card
- `LoginPage` - User authentication
- `HomePage` - Landing page
- `ProductsPage` - Products listing with filters
- `CartPage` - Shopping cart display

## API Integration

All API calls are made through `src/services/api.js`:
- `authService` - Authentication
- `productService` - Products
- `cartService` - Shopping cart
- `orderService` - Orders
- `reviewService` - Reviews

## Styling

The project uses **Tailwind CSS** for styling. Configure in `tailwind.config.js`.

## License

MIT
