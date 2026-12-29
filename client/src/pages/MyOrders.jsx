import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { inr } from '../context/StoreContext';
import { fetchMyOrders } from '../data/api';

export const statusClass = (s) => `status-badge st-${String(s).toLowerCase().replace(/\s+/g, '-')}`;

export default function MyOrders() {
  const { token, user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyOrders(token).then(setOrders).catch((e) => { setError(e.message); setOrders([]); });
  }, [token]);

  return (
    <main className="section page">
      <h1 className="page-title">MY ORDERS</h1>
      <p className="muted">Orders for {user?.name} ({user?.email}). Status updates here as our team packs and ships.</p>
      {error && <p className="error">{error}</p>}
      {orders === null && <p className="muted">Loading your orders…</p>}
      {orders?.length === 0 && !error && (
        <div className="empty"><p className="muted">No orders yet. Your first drop is waiting.</p><Link to="/shop" className="btn volt-btn">Shop Now →</Link></div>
      )}
      <div className="orders-list">
        {orders?.map((o) => (
          <article className="order-card" key={o.orderId}>
            <div className="order-head">
              <div><strong>{o.orderId}</strong><span className="muted"> • {new Date(o.createdAt).toLocaleString('en-IN')}</span></div>
              <span className={statusClass(o.status)}>{o.status}</span>
            </div>
            <ul className="order-items">
              {o.items.map((i, idx) => <li key={idx}>{i.name} — Size {i.size} × {i.quantity} <span className="muted">({inr(i.price * i.quantity)})</span></li>)}
            </ul>
            <div className="order-foot">
              <span className="muted">Deliver to {o.customer.address}, {o.customer.city} {o.customer.pin} • {o.paymentMethod.toUpperCase()}</span>
              <strong>{inr(o.total)}</strong>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
