import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, inr, FREE_SHIPPING_THRESHOLD } from '../context/StoreContext';
import { placeOrder } from '../data/api';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const { cart, cartSubtotal, clearCart } = useStore();
  const { user, token } = useAuth();
  const [form, setForm] = useState(() => ({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', address: user?.address || '', city: user?.city || '', pin: user?.pin || '' }));
  const [payment, setPayment] = useState('upi');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState(null);

  const shipping = cartSubtotal >= FREE_SHIPPING_THRESHOLD || cart.length === 0 ? 0 : 199;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(form.pin)) return setError('PIN code must be exactly 6 digits.');
    setPlacing(true);
    try {
      const placed = await placeOrder({
        customer: form,
        paymentMethod: payment,
        items: cart.map((i) => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
      }, token);
      setOrder(placed);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (order) {
    return (
      <main className="section page empty">
        <div className="confirm">
          <div className="confirm-icon">✓</div>
          <h1>ORDER CONFIRMED</h1>
          <p>Thanks, {order.customer.name.split(' ')[0]}! Your VEGAM order is locked in.</p>
          <p className="order-id">Order ID: <strong>{order.orderId}</strong></p>
          <p className="muted">{order.items.reduce((n, i) => n + i.quantity, 0)} item(s) • Total {inr(order.total)} • {order.paymentMethod.toUpperCase()} • Delivery to {order.customer.city} {order.customer.pin}</p>
          <p className="muted">A confirmation would be emailed to {order.customer.email} (demo — no real email sent).</p>
          <div className="detail-ctas center-ctas"><Link to="/my-orders" className="btn volt-btn">Track My Order →</Link><Link to="/shop" className="btn ghost dark">Continue Shopping</Link></div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return <main className="section page empty"><h1 className="page-title">CHECKOUT</h1><p className="muted">Your bag is empty.</p><Link to="/shop" className="btn volt-btn">Shop Now →</Link></main>;
  }

  return (
    <main className="section page">
      <h1 className="page-title">CHECKOUT</h1>
      <div className="cart-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h3>Delivery Details</h3>
          <p className="muted">Ordering as <strong>{user?.name}</strong> ({user?.email}). Details pre-filled from your account — edit if needed.</p>
          <label>Full name<input required value={form.name} onChange={set('name')} placeholder="Ichshanackiyan R" /></label>
          <div className="two-col">
            <label>Email<input required type="email" value={form.email} onChange={set('email')} placeholder="you@email.com" /></label>
            <label>Mobile number<input value={form.phone} onChange={set('phone')} placeholder="9876543210" inputMode="numeric" /></label>
          </div>
          <label>Address<input required value={form.address} onChange={set('address')} placeholder="Flat, street, area" /></label>
          <div className="two-col">
            <label>City<input required value={form.city} onChange={set('city')} placeholder="Chennai" /></label>
            <label>PIN code<input required inputMode="numeric" maxLength={6} value={form.pin} onChange={set('pin')} placeholder="600001" /></label>
          </div>
          <h3>Payment (mock)</h3>
          <div className="pay-options">
            {[['upi', 'UPI'], ['card', 'Card'], ['cod', 'Cash on Delivery']].map(([value, label]) => (
              <label key={value} className={payment === value ? 'pay active' : 'pay'}>
                <input type="radio" name="payment" value={value} checked={payment === value} onChange={() => setPayment(value)} /> {label}
              </label>
            ))}
          </div>
          <p className="muted">Demo checkout — no real payment is taken.</p>
          {error && <p className="error">{error}</p>}
          <button className="btn big-btn full" disabled={placing}>{placing ? 'Placing order…' : `Place Order — ${inr(cartSubtotal + shipping)}`}</button>
        </form>
        <aside className="summary">
          <h3>Your Order</h3>
          {cart.map((i) => (
            <div className="sum-row" key={`${i.productId}-${i.size}`}><span>{i.name} (Size {i.size}) × {i.quantity}</span><span>{inr(i.price * i.quantity)}</span></div>
          ))}
          <div className="sum-row"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : inr(shipping)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{inr(cartSubtotal + shipping)}</span></div>
        </aside>
      </div>
    </main>
  );
}
