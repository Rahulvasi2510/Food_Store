import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import './Products.css';

function Products({ user }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantities, setQuantities] = useState({});
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load products');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await axios.delete(`/api/products/${id}`);
      setProducts(products.filter((p) => p._id !== id));
      alert('Product deleted successfully!');
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const handleQuantityChange = (productId, value) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: parseInt(value) || 1,
    }));
  };

  const handleAddToCart = (product) => {
    const quantity = quantities[product._id] || 1;
    if (quantity > product.stock) {
      alert(`Only ${product.stock} items available`);
      return;
    }
    addToCart(product, quantity);
    alert(`${product.name} added to cart!`);
    setQuantities((prev) => ({ ...prev, [product._id]: 1 }));
  };

  if (loading) return <div className="container"><p>Loading products...</p></div>;
  if (error) return <div className="container error">{error}</div>;

  return (
    <div className="container products-container">
      <div className="products-header">
        <h1>Our Products</h1>
        {user && (
          <Link to="/product/add" className="add-product-btn">
            ➕ Add New Product
          </Link>
        )}
      </div>

      {products.length === 0 ? (
        <p>No products available. Please check back later.</p>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product._id} className="product-card">
              {product.image && (
                <img src={product.image} alt={product.name} className="product-image" />
              )}
              <h2>{product.name}</h2>
              <p className="description">{product.description}</p>
              <div className="product-info">
                <span className="price">₹{product.price.toFixed(2)}</span>
                <span className="category">{product.category}</span>
              </div>

              <div className="stock-info">
                <span className={`stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                  {product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}
                </span>
              </div>

              <div className="product-actions">
                {product.stock > 0 && (
                  <div className="quantity-selector">
                    <label>Qty:</label>
                    <select
                      value={quantities[product._id] || 1}
                      onChange={(e) => handleQuantityChange(product._id, e.target.value)}
                    >
                      {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  onClick={() => handleAddToCart(product)}
                  className="add-to-cart-btn"
                  disabled={product.stock === 0}
                >
                  🛒 Add to Cart
                </button>
              </div>

              {user && (
                <div className="admin-actions">
                  <Link
                    to={`/product/edit/${product._id}`}
                    className="edit-btn"
                  >
                    ✏️ Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(product._id)}
                    className="delete-btn"
                  >
                    🗑️ Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;
