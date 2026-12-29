import { Fragment, useCallback, useEffect, useState } from 'react';
import { inr, useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { fetchAdminCustomers, fetchAdminOrders, fetchAdminStats, updateOrderStatus } from '../data/api';
import { statusClass } from './MyOrders';

const STATUSES = ['Placed', 'Packed', 'Ready to Ship', 'Shipped', 'Delivered', 'Cancelled'];

export default function Admin() {
  const { token, user } = useAuth();
  const { showToast } = useStore();
  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [s, o, c] = await Promise.all([fetchAdminStats(token), fetchAdminOrders(token, filter), fetchAdminCustomers(token)]);
      setStats(s); setOrders(o.orders); setCustomers(c);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [token, filter]);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (order, status) => {
    try {
      const updated = await updateOrderStatus(order.orderId, status, token);
      setOrders((prev) => prev.map((o) => (o.orderId === updated.orderId ? updated : o)));
      showToast(`${updated.orderId} → ${status}`);
      fetchAdminStats(token).then(setStats).catch(() => {});
    } catch (e) { setError(e.message); }
  };

  return (
    <main className="section page">
      <p className="eyebrow dark">VEGAM ADMIN</p>
      <h1 className="page-title">DASHBOARD</h1>
      <p className="muted">Signed in as {user?.name} ({user?.email}). Manage orders, shipping status and customers.</p>
      {error && <p className="error">{error}</p>}

      {stats && (
        <div className="stat-grid">
          <div className="stat-card"><strong>{stats.totalOrders}</strong><span>Total Orders</span></div>
          <div className="stat-card"><strong>{inr(stats.revenue)}</strong><span>Revenue</span></div>
          <div className="stat-card"><strong>{stats.customers}</strong><span>Customers</span></div>
          <div className="stat-card"><strong>{stats.products}</strong><span>Products</span></div>
          <div className="stat-card volt-card"><strong>{stats.byStatus?.['Ready to Ship'] || 0}</strong><span>Ready to Ship</span></div>
          <div className="stat-card"><strong>{stats.byStatus?.Placed || 0}</strong><span>New / Placed</span></div>
        </div>
      )}

      <div className="pills admin-tabs">
        <button className={tab === 'orders' ? 'pill active' : 'pill'} onClick={() => setTab('orders')}>Orders</button>
        <button className={tab === 'customers' ? 'pill active' : 'pill'} onClick={() => setTab('customers')}>Customers</button>
        <button className="pill" onClick={load}>↻ Refresh</button>
      </div>

      {loading && <p className="muted">Loading…</p>}

      {tab === 'orders' && !loading && (
        <>
          <div className="toolbar">
            <select className="sort" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
              <option value="all">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <span className="muted">{orders.length} order{orders.length === 1 ? '' : 's'}</span>
          </div>
          {orders.length === 0 && <div className="empty"><p className="muted">No orders in this status yet. Place a test order as the demo customer.</p></div>}
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th>Update</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <Fragment key={o.orderId}>
                    <tr key={o.orderId} className="clickable" onClick={() => setOpenId(openId === o.orderId ? '' : o.orderId)}>
                      <td><strong>{o.orderId}</strong></td>
                      <td>{o.customer.name}<br /><span className="muted small">{o.customer.email}{o.customer.phone ? ` • ${o.customer.phone}` : ''}</span></td>
                      <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                      <td><strong>{inr(o.total)}</strong></td>
                      <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                      <td><span className={statusClass(o.status)}>{o.status}</span></td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <select className="status-select" value={o.status} onChange={(e) => changeStatus(o, e.target.value)} aria-label={`Status for ${o.orderId}`}>
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                    {openId === o.orderId && (
                      <tr key={`${o.orderId}-detail`} className="detail-row">
                        <td colSpan={7}>
                          <strong>Items:</strong>
                          <ul className="order-items">
                            {o.items.map((i, idx) => <li key={idx}>{i.name} — Size {i.size} × {i.quantity} = {inr(i.price * i.quantity)}</li>)}
                          </ul>
                          <p className="muted">Subtotal {inr(o.subtotal)} • Shipping {o.shipping === 0 ? 'FREE' : inr(o.shipping)} • Payment {o.paymentMethod.toUpperCase()}</p>
                          <p className="muted">Ship to: {o.customer.name}, {o.customer.address}, {o.customer.city} — {o.customer.pin}{o.customer.phone ? ` • ${o.customer.phone}` : ''}</p>
                          <div className="status-flow">
                            {STATUSES.slice(0, 5).map((s) => (
                              <button key={s} className={o.status === s ? 'flow-step active' : 'flow-step'} onClick={() => changeStatus(o, s)}>{s}</button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'customers' && !loading && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Role</th><th>Orders</th><th>Total Spent</th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td><td>{c.email}</td><td>{c.phone || '—'}</td><td>{c.city || '—'}</td>
                  <td><span className={c.role === 'admin' ? 'status-badge st-shipped' : 'status-badge st-placed'}>{c.role}</span></td>
                  <td>{c.orderCount}</td><td>{inr(c.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
