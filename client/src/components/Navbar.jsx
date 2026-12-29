import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { cartCount, wishlist, toast } = useStore();
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const doLogout = () => { logout(); navigate('/'); };
  return (
    <>
      <div className="promo">FREE SHIPPING ON ORDERS OVER ₹7,500 &nbsp;•&nbsp; MEN • WOMEN • KIDS &nbsp;•&nbsp; 30-DAY EASY RETURNS</div>
      <header className="nav">
        <Link to="/" className="logo">VEGAM<span>.</span></Link>
        <nav className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop?gender=men">Men</NavLink>
          <NavLink to="/shop?gender=women">Women</NavLink>
          <NavLink to="/shop?gender=kids">Kids</NavLink>
          <NavLink to="/shop?type=clothing">Clothing</NavLink>
          <NavLink to="/shop?type=accessories">Accessories</NavLink>
        </nav>
        <div className="nav-actions">
          {isAdmin && <Link to="/admin" className="nav-auth admin-link">Admin</Link>}
          {user ? (
            <>
              <Link to="/my-orders" className="nav-auth">My Orders</Link>
              <span className="nav-user" title={user.email}>Hi, {user.name.split(' ')[0]}</span>
              <button className="nav-auth logout-btn" onClick={doLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-auth">Login</Link>
              <Link to="/signup" className="nav-auth signup-link">Sign Up</Link>
            </>
          )}
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">♡{wishlist.length > 0 && <em>{wishlist.length}</em>}</Link>
          <Link to="/cart" className="icon-btn" aria-label="Cart">🛍{cartCount > 0 && <em>{cartCount}</em>}</Link>
        </div>
      </header>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
