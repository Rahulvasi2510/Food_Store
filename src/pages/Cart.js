import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Cart.css';

function Cart() {
  const { cart, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();

  if (cart.length === 0) {
    return (
      <div className="container empty-cart">
        <h1>Shopping Cart</h1>
        <div className="empty-message">
          <p>Your cart is empty</p>
          <Link to="/products" className="continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const totalPrice = getTotalPrice();
  const taxAmount = totalPrice * 0.1; // 10% tax
  const deliveryFee = totalPrice > 500 ? 0 : 50; // Free delivery above 500
  const finalAmount = totalPrice + taxAmount + deliveryFee;

  return (
    <div className="container cart-container">
      <h1>Shopping Cart</h1>

      <div className="cart-layout">
        <div className="cart-items">
          <table className="cart-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item._id}>
                  <td>
                    <div className="product-info">
                      {item.image && <img src={item.image} alt={item.name} />}
                      <div>
                        <h4>{item.name}</h4>
                        <p>{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td>₹{item.price.toFixed(2)}</td>
                  <td>
                    <div className="quantity-control">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="qty-btn"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item._id, parseInt(e.target.value) || 0)
                        }
                        min="1"
                      />
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="qty-btn"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="total-price">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </td>
                  <td>
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="remove-btn"
                    >
                      🗑️ Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal:</span>
            <span>₹{totalPrice.toFixed(2)}</span>
          </div>

          <div className="summary-row">
            <span>Tax (10%):</span>
            <span>₹{taxAmount.toFixed(2)}</span>
          </div>

          <div className="summary-row">
            <span>Delivery Fee:</span>
            <span className={deliveryFee === 0 ? 'free' : ''}>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
            </span>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-row total">
            <span>Total Amount:</span>
            <span>₹{finalAmount.toFixed(2)}</span>
          </div>

          {deliveryFee > 0 && (
            <p className="free-delivery-msg">
              Free delivery on orders above ₹500!
            </p>
          )}

          <Link to="/checkout" className="checkout-btn">
            Proceed to Checkout
          </Link>

          <button onClick={clearCart} className="clear-cart-btn">
            Clear Cart
          </button>

          <Link to="/products" className="continue-shopping-link">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
