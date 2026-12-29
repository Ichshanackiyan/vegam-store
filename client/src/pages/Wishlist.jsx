import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export default function Wishlist() {
  const { wishlist } = useStore();
  return (
    <main className="section page">
      <h1 className="page-title">WISHLIST</h1>
      {wishlist.length === 0 ? (
        <div className="empty">
          <p className="muted">Nothing saved yet. Tap the ♡ on any product to keep it here.</p>
          <Link to="/shop" className="btn volt-btn">Browse Products →</Link>
        </div>
      ) : (
        <div className="grid">{wishlist.map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}</div>
      )}
    </main>
  );
}
