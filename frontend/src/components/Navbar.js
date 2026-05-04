import React from 'react';
import { useAuth } from '../hooks/useContexts';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button
            onClick={() => navigate('/')}
            className="text-2xl font-bold hover:text-blue-100 transition-colors"
          >
            ShopHub
          </button>

          <div className="hidden md:flex gap-6">
            <button
              onClick={() => navigate('/')}
              className="hover:text-blue-100 transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => navigate('/products')}
              className="hover:text-blue-100 transition-colors"
            >
              Products
            </button>
            {isAuthenticated && user?.role === 'admin' && (
              <button
                onClick={() => navigate('/admin')}
                className="hover:text-blue-100 transition-colors"
              >
                Admin
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate('/cart')}
            className="hover:text-blue-100 transition-colors text-lg font-semibold"
          >
            🛒 Cart
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <span className="text-sm">{user?.firstName}</span>
              <button
                onClick={() => navigate('/profile')}
                className="hover:text-blue-100 transition-colors"
              >
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-4">
              <button
                onClick={() => navigate('/login')}
                className="bg-white text-blue-600 px-4 py-2 rounded-md font-semibold hover:bg-blue-50 transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/register')}
                className="border-2 border-white px-4 py-2 rounded-md font-semibold hover:bg-blue-500 transition-colors"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
