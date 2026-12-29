import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { fetchProducts, imgFallback } from '../data/api';

const HERO_IMG = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=80';
const SECTIONS = [
  { key: 'men', label: 'MEN', img: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80' },
  { key: 'women', label: 'WOMEN', img: 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=800&q=80' },
  { key: 'kids', label: 'KIDS', img: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80' },
];
const TYPES = [
  { key: 'shoes', label: 'SHOES', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80' },
  { key: 'clothing', label: 'CLOTHING', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80' },
  { key: 'accessories', label: 'ACCESSORIES', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [fresh, setFresh] = useState([]);
  const [byGender, setByGender] = useState({ men: [], women: [], kids: [] });
  const [byType, setByType] = useState({ shoes: [], clothing: [], accessories: [] });

  useEffect(() => {
    fetchProducts({ featured: 'true' }).then((items) => setFeatured(items.slice(0, 8)));
    fetchProducts({}).then((all) => setFresh(all.filter((p) => p.newArrival).slice(0, 8)));
    // Fetch each section with its own filter so sections always show
    // distinct, correct products (never a slice of one shared list).
    for (const s of SECTIONS) {
      fetchProducts({ gender: s.key }).then((items) => {
        // Mix types in each gender row: shoe, clothing, accessory, shoe.
        const mixed = ['shoes', 'clothing', 'accessories', 'shoes']
          .map((type, i) => items.filter((p) => p.type === type)[i === 3 ? 1 : 0])
          .filter(Boolean);
        setByGender((prev) => ({ ...prev, [s.key]: mixed }));
      });
    }
    for (const s of TYPES) {
      fetchProducts({ type: s.key }).then((items) => {
        setByType((prev) => ({ ...prev, [s.key]: items.slice(0, 4) }));
      });
    }
  }, []);

  return (
    <main>
      <section className="hero">
        <motion.div className="hero-text" initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <p className="eyebrow">VEGAM VELOCITY SERIES</p>
          <h1>RUN<br />THE<br /><span className="volt-outline">FUTURE</span></h1>
          <p className="hero-sub">Shoes, clothing and accessories for men, women and kids. Engineered to move you faster.</p>
          <div className="hero-ctas">
            <Link to="/shop" className="btn volt-btn">Shop Now →</Link>
            <Link to="/shop?type=clothing" className="btn ghost">Explore Clothing</Link>
          </div>
          <div className="hero-stats"><div><strong>200</strong><span>Products</span></div><div><strong>4.7★</strong><span>Avg rating</span></div><div><strong>30d</strong><span>Returns</span></div></div>
        </motion.div>
        <motion.div className="hero-media" initial={{ opacity: 0, scale: 0.94, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.7 }}>
          <img src={HERO_IMG} alt="VEGAM Velocity Runner" onError={imgFallback} />
          <div className="hero-chip">Velocity Runner X1 — ₹8,999</div>
        </motion.div>
      </section>

      <div className="marquee"><div>JUST MOVE ✦ NO LIMITS ✦ VEGAM FASTER ✦ JUST MOVE ✦ NO LIMITS ✦ VEGAM FASTER ✦ JUST MOVE ✦ NO LIMITS ✦ VEGAM FASTER ✦&nbsp;</div></div>

      <section className="section">
        <div className="section-head"><h2>Featured Drops</h2><Link to="/shop">View all →</Link></div>
        <div className="grid">{featured.map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}</div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Shop Men • Women • Kids</h2></div>
        <div className="cat-grid">
          {SECTIONS.map((c, i) => (
            <motion.div key={c.key} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link to={`/shop?gender=${c.key}`} className="cat-tile">
                <img src={c.img} alt={c.label} loading="lazy" onError={imgFallback} />
                <span>{c.label} →</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Shoes • Clothing • Accessories</h2></div>
        <div className="cat-grid">
          {TYPES.map((c, i) => (
            <motion.div key={c.key} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link to={`/shop?type=${c.key}`} className="cat-tile">
                <img src={c.img} alt={c.label} loading="lazy" onError={imgFallback} />
                <span>{c.label} →</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {SECTIONS.map((s) => (
        <section className="section" key={s.key}>
          <div className="section-head"><h2>{s.label}</h2><Link to={`/shop?gender=${s.key}`}>View all →</Link></div>
          <div className="grid">{byGender[s.key].map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}</div>
        </section>
      ))}

      {TYPES.map((s) => (
        <section className="section" key={s.key}>
          <div className="section-head"><h2>{s.label}</h2><Link to={`/shop?type=${s.key}`}>View all →</Link></div>
          <div className="grid">{byType[s.key].map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}</div>
        </section>
      ))}

      <section className="banner">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <p className="eyebrow volt">VEGAM LAB</p>
          <h2>BUILT IN THE LAB.<br />PROVEN ON THE STREET.</h2>
          <p>Every product is tested by real athletes before it earns the VEGAM name.</p>
          <Link to="/shop?type=accessories" className="btn volt-btn">Shop Accessories</Link>
        </motion.div>
      </section>

      <section className="section">
        <div className="section-head"><h2>New Arrivals</h2><Link to="/shop">View all →</Link></div>
        <div className="grid">{fresh.map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}</div>
      </section>
    </main>
  );
}
