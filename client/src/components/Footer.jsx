import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const subscribe = (e) => { e.preventDefault(); if (email.includes('@')) setDone(true); };

  return (
    <footer className="footer">
      <div className="newsletter">
        <h2>JOIN THE MOVEMENT</h2>
        <p>Early access to drops, member prices and training tips. No spam — just heat.</p>
        {done ? <p className="volt">You’re in. Welcome to VEGAM · வேகம். ⚡</p> : (
          <form onSubmit={subscribe} className="newsletter-form">
            <input type="email" required placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit">Sign Up</button>
          </form>
        )}
      </div>
      <div className="footer-grid">
        <div><div className="logo light">VEGAM<span>.</span></div><p>Shoes, clothing and accessories for men, women and kids — designed in India for athletes everywhere.</p></div>
        <div><h4>Shop</h4><Link to="/shop?gender=men">Men</Link><Link to="/shop?gender=women">Women</Link><Link to="/shop?gender=kids">Kids</Link><Link to="/shop?type=clothing">Clothing</Link><Link to="/shop?type=accessories">Accessories</Link></div>
        <div><h4>Account</h4><Link to="/login">Login</Link><Link to="/signup">Sign Up</Link><Link to="/my-orders">My Orders</Link><Link to="/cart">Your Bag</Link><Link to="/wishlist">Wishlist</Link></div>
        <div><h4>About</h4><p>Built by Ichshanackiyan R — React, Node.js, Express &amp; MongoDB.</p></div>
      </div>
      <div className="footer-base">© 2026 VEGAM. Demo project — no real orders are processed.</div>
    </footer>
  );
}
