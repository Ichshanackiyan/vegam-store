import { Link } from 'react-router-dom';
import { useStore, inr, FREE_SHIPPING_THRESHOLD } from '../context/StoreContext';
import { imgFallback } from '../data/api';

export default function Cart() {
  const { cart, updateQty, removeFromCart, cartSubtotal } = useStore();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const shipping = cart.length === 0 || remaining === 0 ? 0 : 199;

  if (cart.length === 0) {
    return (
      <main className="section page empty">
        <h1 className="page-title">YOUR BAG</h1>
        <p className="muted">Your bag is empty. Let’s fix that.</p>
        <Link to="/shop" className="btn volt-btn">Shop Now →</Link>
      </main>
    );
  }

  return (
    <main className="section page">
      <h1 className="page-title">YOUR BAG</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <article className="cart-row" key={`${item.productId}-${item.size}`}>
              <img src={item.image} alt={item.name} onError={imgFallback} />
              <div className="cart-row-info">
                <Link to={`/product/${item.productId}`}><strong>{item.name}</strong></Link>
                <p className="muted">{item.gender ? `${item.gender} • ` : ''}{item.type || item.category} • Size {item.size}</p>
                <div className="qty small-qty">
                  <button onClick={() => updateQty(item.productId, item.size, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQty(item.productId, item.size, item.quantity + 1)}>+</button>
                </div>
              </div>
              <div className="cart-row-side">
                <strong>{inr(item.price * item.quantity)}</strong>
                <button className="link-btn" onClick={() => removeFromCart(item.productId, item.size)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
        <aside className="summary">
          <h3>Order Summary</h3>
          <div className="ship-progress">
            <p>{remaining === 0 ? '🎉 You unlocked FREE shipping!' : `Add ${inr(remaining)} more for free shipping`}</p>
            <div className="bar"><div style={{ width: `${progress}%` }} /></div>
          </div>
          <div className="sum-row"><span>Subtotal</span><span>{inr(cartSubtotal)}</span></div>
          <div className="sum-row"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : inr(shipping)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{inr(cartSubtotal + shipping)}</span></div>
          <Link to="/checkout" className="btn big-btn full">Checkout →</Link>
          <Link to="/shop" className="muted center">Continue shopping</Link>
        </aside>
      </div>
    </main>
  );
}
