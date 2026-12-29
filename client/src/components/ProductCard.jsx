import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore, inr } from '../context/StoreContext';
import { imgFallback, defaultSize } from '../data/api';

export default function ProductCard({ product, index = 0 }) {
  const { toggleWishlist, isWishlisted, addToCart } = useStore();
  const id = product._id || product.id;
  const wished = isWishlisted(id);
  return (
    <motion.article
      className="card"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: (index % 4) * 0.07 }}
    >
      <div className="card-media">
        <Link to={`/product/${id}`}><img src={product.image} alt={product.name} loading="lazy" onError={imgFallback} /></Link>
        {product.newArrival && <span className="badge">NEW</span>}
        <button className={`heart ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(product)} aria-label="Toggle wishlist">{wished ? '♥' : '♡'}</button>
      </div>
      <div className="card-body">
        <div className="card-top"><span className="cat">{product.gender} • {product.type}</span><span className="rating">★ {product.rating} ({product.reviews})</span></div>
        <Link to={`/product/${id}`} className="card-name">{product.name}</Link>
        <p className="colour">{product.colour}</p>
        <div className="card-bottom">
          <div><strong>{inr(product.price)}</strong>{product.mrp > product.price && <s>{inr(product.mrp)}</s>}</div>
          <button className="btn small" onClick={() => addToCart(product, defaultSize(product), 1)}>Add +</button>
        </div>
      </div>
    </motion.article>
  );
}
