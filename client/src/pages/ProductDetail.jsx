import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { fetchProduct, fetchReviews, postReview, imgFallback, defaultSize } from '../data/api';
import { useStore, inr } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, showToast } = useStore();
  const { user, token } = useAuth();
  const [data, setData] = useState(null);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [posting, setPosting] = useState(false);

  const loadReviews = (pid) => fetchReviews(pid).then((d) => { setReviews(d.reviews); setAverage(d.average); }).catch(() => { setReviews([]); setAverage(null); });

  useEffect(() => {
    setData(null); setQty(1); setReviews([]); setAverage(null);
    fetchProduct(id).then((d) => { setData(d); if (d?.product) { setSize(defaultSize(d.product)); loadReviews(d.product._id || d.product.id); } });
    window.scrollTo(0, 0);
  }, [id]);

  if (data === null) return <main className="section page"><p className="muted">Loading product…</p></main>;
  if (!data.product) return <main className="section page empty"><h2>Product not found</h2><Link to="/shop" className="btn">Back to Shop</Link></main>;

  const { product, related } = data;
  const wished = isWishlisted(product._id || product.id);
  const sizeLabel = product.type === 'shoes' ? 'Select Size (UK)' : product.type === 'clothing' ? 'Select Size' : 'Size';

  const submitReview = async (e) => {
    e.preventDefault(); setReviewError(''); setPosting(true);
    try {
      await postReview(product._id || product.id, reviewForm, token);
      setReviewForm({ rating: 5, comment: '' });
      showToast('Thanks! Your review is live.');
      loadReviews(product._id || product.id);
    } catch (err) { setReviewError(err.message); } finally { setPosting(false); }
  };

  return (
    <main className="section page">
      <Link to="/shop" className="muted">← Back to shop</Link>
      <div className="detail">
        <motion.div className="detail-media" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
          <img src={product.image} alt={product.name} onError={imgFallback} />
          {product.newArrival && <span className="badge">NEW</span>}
        </motion.div>
        <div className="detail-info">
          <p className="cat">{product.gender} • {product.type} • {product.category} • {product.colour}</p>
          <h1>{product.name}</h1>
          <p className="rating big">★ {average ?? product.rating} <span>({reviews.length} customer review{reviews.length === 1 ? '' : 's'} • {product.reviews} ratings)</span></p>
          <p className="price-row"><strong>{inr(product.price)}</strong>{product.mrp > product.price && <><s>{inr(product.mrp)}</s><span className="off">{Math.round((1 - product.price / product.mrp) * 100)}% OFF</span></>}</p>
          <p className="desc">{product.description}</p>

          <h4>{sizeLabel}</h4>
          <div className="sizes">
            {product.sizes.map((s) => (
              <button key={s} className={size === s ? 'size active' : 'size'} onClick={() => setSize(s)}>{s}</button>
            ))}
          </div>

          <h4>Quantity</h4>
          <div className="qty">
            <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span>{qty}</span><button onClick={() => setQty(Math.min(10, qty + 1))}>+</button>
          </div>

          <div className="detail-ctas">
            <button className="btn big-btn" onClick={() => addToCart(product, size, qty)}>Add to Bag — {inr(product.price * qty)}</button>
            <button className="btn ghost dark" onClick={() => { addToCart(product, size, qty); navigate('/checkout'); }}>Buy Now</button>
            <button className={`btn ghost dark ${wished ? 'wished' : ''}`} onClick={() => toggleWishlist(product)}>{wished ? '♥ Wishlisted' : '♡ Wishlist'}</button>
          </div>
          <ul className="perks"><li>🚚 Free shipping over ₹7,500</li><li>↩️ 30-day easy returns</li><li>✅ 1-year manufacturing warranty</li></ul>
        </div>
      </div>

      <section className="reviews-section">
        <div className="section-head"><h2>Customer Reviews</h2>{average && <span className="rating big">★ {average} average</span>}</div>
        {reviews.length === 0 && <p className="muted">No reviews yet — be the first to review this product.</p>}
        <div className="reviews-grid">
          {reviews.map((r) => (
            <article className="review-card" key={r._id}>
              <div className="review-head"><strong>{r.userName}</strong><span className="stars">{stars(r.rating)}</span></div>
              <p>{r.comment}</p>
              <span className="muted small">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
            </article>
          ))}
        </div>
        {user ? (
          <form className="review-form" onSubmit={submitReview}>
            <h3>Write a review as {user.name}</h3>
            <div className="star-picker" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} className={reviewForm.rating >= n ? 'star active' : 'star'} onClick={() => setReviewForm({ ...reviewForm, rating: n })}>★</button>
              ))}
              <span className="muted">{reviewForm.rating}/5</span>
            </div>
            <textarea required rows={3} placeholder="How was the fit, quality and comfort?" value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} />
            {reviewError && <p className="error">{reviewError}</p>}
            <button className="btn" disabled={posting}>{posting ? 'Posting…' : 'Post Review'}</button>
          </form>
        ) : (
          <p className="muted review-login">Want to review this product? <Link to="/login" state={{ from: `/product/${id}` }} className="auth-link">Login</Link> or <Link to="/signup" state={{ from: `/product/${id}` }} className="auth-link">sign up</Link> first.</p>
        )}
      </section>

      {related.length > 0 && (
        <section className="related">
          <div className="section-head"><h2>You May Also Like</h2></div>
          <div className="grid">{related.map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}</div>
        </section>
      )}
    </main>
  );
}
