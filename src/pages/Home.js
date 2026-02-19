import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>Welcome to FoodStore</h1>
        <p>Order delicious food online with just a few clicks</p>
        <Link to="/products" className="cta-button">
          Shop Now
        </Link>
      </div>

      <div className="container features-section">
        <h2>Why Choose FoodStore?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🚚</div>
            <h3>Fast Delivery</h3>
            <p>Quick and reliable delivery to your doorstep</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🍕</div>
            <h3>Fresh Food</h3>
            <p>Quality ingredients and fresh preparation</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💳</div>
            <h3>Easy Payment</h3>
            <p>Multiple payment options available</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3>Top Rated</h3>
            <p>Trusted by thousands of satisfied customers</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
