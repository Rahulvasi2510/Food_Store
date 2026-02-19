import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { paymentService, loadRazorpayScript } from '../services/paymentService';
import './Checkout.css';

function Checkout() {
  const navigate = useNavigate();
  const { cart, getTotalPrice, clearCart } = useCart();

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    paymentMethod: 'razorpay',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    // Load Razorpay script
    loadRazorpayScript();
  }, []);

  if (cart.length === 0 && !orderPlaced) {
    return (
      <div className="container">
        <div className="empty-cart-message">
          <p>Your cart is empty. Please add items before checking out.</p>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const totalAmount = getTotalPrice() * 1.1 + (getTotalPrice() > 500 ? 0 : 50);

      const orderData = {
        items: cart.map((item) => ({
          product: item._id,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
        })),
        totalAmount: totalAmount,
        shippingAddress: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country,
        },
        paymentMethod: formData.paymentMethod,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
      };

      // Create order first
      const orderResponse = await axios.post('/api/orders', orderData, {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      });

      const newOrder = orderResponse.data.order;
      setOrderId(newOrder._id);

      // Proceed with Razorpay payment
      if (formData.paymentMethod === 'razorpay') {
        await handleRazorpayPayment(newOrder, totalAmount);
      } else {
        // For other payment methods (simulate)
        await completePayment(newOrder._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to place order');
      setLoading(false);
    }
  };

  const handleRazorpayPayment = async (order, totalAmount) => {
    try {
      // Create Razorpay order
      const paymentOrderData = await paymentService.createPaymentOrder(
        totalAmount,
        order._id,
        formData.customerEmail,
        formData.customerPhone,
        formData.customerName
      );

      // Initialize Razorpay checkout
      const options = {
        key: paymentOrderData.key,
        amount: paymentOrderData.amount,
        currency: 'INR',
        name: 'FoodStore',
        description: 'Order Payment',
        order_id: paymentOrderData.orderId,
        customer_details: {
          name: formData.customerName,
          email: formData.customerEmail,
          contact: formData.customerPhone,
        },
        handler: async (response) => {
          try {
            // Verify payment
            await paymentService.verifyPayment(
              paymentOrderData.orderId,
              response.razorpay_payment_id,
              response.razorpay_signature,
              order._id
            );

            clearCart();
            setOrderPlaced(true);
            setLoading(false);
          } catch (verifyError) {
            setError('Payment verification failed. Please contact support with Payment ID: ' + response.razorpay_payment_id);
            await paymentService.handlePaymentFailure(order._id, 'Verification failed');
            setLoading(false);
          }
        },
        prefill: {
          name: formData.customerName,
          email: formData.customerEmail,
          contact: formData.customerPhone,
        },
        theme: {
          color: '#667eea',
        },
        modal: {
          ondismiss: async () => {
            await paymentService.handlePaymentFailure(order._id, 'Payment cancelled by user');
            setError('Payment cancelled. Your order has been recorded.');
            setLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.message || 'Failed to initialize payment');
      setLoading(false);
    }
  };

  const completePayment = async (orderId) => {
    try {
      await axios.post(
        `/api/orders/${orderId}/payment`,
        { paymentDetails: { method: formData.paymentMethod } },
        {
          headers: {
            'x-auth-token': localStorage.getItem('token'),
          },
        }
      );

      clearCart();
      setOrderPlaced(true);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment processing failed');
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="container order-confirmation">
        <div className="confirmation-card success">
          <div className="success-icon">✓</div>
          <h1>Order Confirmed!</h1>
          <p>Your order has been successfully placed and payment processed.</p>
          <div className="order-details">
            <p>
              <strong>Order ID:</strong> {orderId}
            </p>
            <p>A confirmation email has been sent to your email address.</p>
          </div>
          <button onClick={() => navigate('/products')} className="continue-btn">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const tax = subtotal * 0.1;
  const delivery = subtotal > 500 ? 0 : 50;
  const total = subtotal + tax + delivery;

  return (
    <div className="container checkout-container">
      <h1>Checkout</h1>

      <div className="checkout-layout">
        <div className="checkout-form">
          <form onSubmit={handleSubmit}>
            <h2>Shipping Information</h2>

            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                  placeholder="John Doe"
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  required
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  required
                  placeholder="+91 9876543210"
                />
              </div>
            </div>

            <h2>Address</h2>

            <div className="form-group">
              <label>Street Address *</label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleChange}
                required
                placeholder="123 Main Street"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="New York"
                />
              </div>

              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  placeholder="NY"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Zip Code *</label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  required
                  placeholder="10001"
                />
              </div>

              <div className="form-group">
                <label>Country *</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                  placeholder="India"
                />
              </div>
            </div>

            <h2>Payment Method</h2>

            <div className="payment-options">
              {['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet'].map((method) => (
                <label key={method} className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={formData.paymentMethod === method}
                    onChange={handleChange}
                  />
                  <span>{method.replace('_', ' ').toUpperCase()}</span>
                </label>
              ))}
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" disabled={loading} className="place-order-btn">
              {loading ? 'Processing...' : `Place Order & Pay ₹${total.toFixed(2)}`}
            </button>
          </form>
        </div>

        <div className="order-summary-section">
          <h2>Order Summary</h2>

          <div className="summary-items">
            {cart.map((item) => (
              <div key={item._id} className="summary-item">
                <div className="item-details">
                  <h4>{item.name}</h4>
                  <p>Qty: {item.quantity}</p>
                </div>
                <div className="item-price">₹{(item.price * item.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="summary-divider"></div>

          <div className="summary-detail">
            <span>Subtotal:</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>

          <div className="summary-detail">
            <span>Tax (10%):</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>

          <div className="summary-detail">
            <span>Delivery Fee:</span>
            <span>{delivery === 0 ? 'FREE' : `₹${delivery.toFixed(2)}`}</span>
          </div>

          <div className="summary-detail total">
            <span>Total Amount:</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
