import React from 'react';

export const ProductCard = ({ product, onAddToCart }) => {
  const discountedPrice = product.price - (product.price * product.discount) / 100;

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        {product.images && product.images[0] ? (
          <img
            src={product.images[0].url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-300">
            <span className="text-gray-500">No Image</span>
          </div>
        )}
        {product.discount > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-semibold">
            -{product.discount}%
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 truncate">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.description}</p>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-yellow-500 font-semibold">★ {product.rating.toFixed(1)}</span>
          <span className="text-gray-500 text-sm">({product.reviews?.length || 0})</span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl font-bold text-gray-900">₹{discountedPrice.toFixed(2)}</span>
          {product.discount > 0 && (
            <span className="text-gray-400 line-through">₹{product.price.toFixed(2)}</span>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onAddToCart(product._id, 1)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-semibold transition-colors"
          >
            Add to Cart
          </button>
          <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded-md font-semibold transition-colors">
            View Details
          </button>
        </div>

        {product.stock < 10 && product.stock > 0 && (
          <p className="text-red-500 text-sm mt-2 font-semibold">Only {product.stock} left!</p>
        )}
        {product.stock === 0 && <p className="text-red-600 text-sm mt-2 font-semibold">Out of Stock</p>}
      </div>
    </div>
  );
};

export default ProductCard;
