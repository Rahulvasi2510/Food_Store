import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const paymentAPI = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
paymentAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});

export const paymentService = {
  // Create Razorpay order
  createPaymentOrder: async (amount, orderId, customerEmail, customerPhone, customerName) => {
    try {
      const response = await paymentAPI.post('/payments/create-order', {
        amount,
        orderId,
        customerEmail,
        customerPhone,
        customerName,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Verify payment signature
  verifyPayment: async (razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId) => {
    try {
      const response = await paymentAPI.post('/payments/verify', {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        orderId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Handle payment failure
  handlePaymentFailure: async (orderId, reason) => {
    try {
      const response = await paymentAPI.post('/payments/failure', {
        orderId,
        reason,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Refund payment
  refundPayment: async (paymentId, orderId) => {
    try {
      const response = await paymentAPI.post('/payments/refund', {
        paymentId,
        orderId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Load Razorpay script
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

export default paymentService;
