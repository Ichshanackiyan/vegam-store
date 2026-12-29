import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../data/api';

const GENDERS = [['all', 'All'], ['men', 'Men'], ['women', 'Women'], ['kids', 'Kids']];
const TYPES = [['all', 'All Types'], ['shoes', 'Shoes'], ['clothing', 'Clothing'], ['accessories', 'Accessories']];
const CATS = ['all', 'running', 'lifestyle', 'basketball', 'training'];
const PAGE_SIZE = 24;

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const gender = params.get('gender') || 'all';
  const type = params.get('type') || 'all';
  const category = params.get('category') || 'all';
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const [products, setProducts] = useState([]);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const requestSeq = useRef(0);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete(key); else next.set(key, value);
    setParams(next);
  };

  const clearFilters = () => { setParams({}); setSearch(''); setSort(''); };

  useEffect(() => {
    // Clear the previous grid immediately so a filter change can never
    // leave stale products on screen, and ignore out-of-order responses.
    const seq = ++requestSeq.current;
    setLoading(true);
    setProducts([]);
    setVisible(PAGE_SIZE);
    const t = setTimeout(() => {
      fetchProducts({ gender, type, category, search, sort }).then((items) => {
        if (requestSeq.current !== seq) return;
        setProducts(items);
        setLoading(false);
      });
    }, 200);
    return () => clearTimeout(t);
  }, [gender, type, category, search, sort]);

  const title = gender !== 'all' ? `${gender}'s ${type !== 'all' ? type : 'collection'}` : type !== 'all' ? type : category !== 'all' ? category : 'All Products';
  const filterKey = `${gender}|${type}|${category}|${search}|${sort}`;
  const shown = products.slice(0, visible);

  return (
    <main className="section page">
      <h1 className="page-title">{title}</h1>
      <div className="gender-tabs">
        {GENDERS.map(([key, label]) => (
          <button key={key} className={gender === key ? 'gender-tab active' : 'gender-tab'} onClick={() => setParam('gender', key)}>{label}</button>
        ))}
      </div>
      <div className="toolbar">
        <div className="pills">
          {TYPES.map(([key, label]) => (
            <button key={key} className={type === key ? 'pill active' : 'pill'} onClick={() => setParam('type', key)}>{label}</button>
          ))}
        </div>
        <div className="pills">
          {CATS.map((c) => (
            <button key={c} className={category === c ? 'pill active' : 'pill'} onClick={() => setParam('category', c)}>{c}</button>
          ))}
        </div>
        <input className="search" placeholder="Search shoes, hoodies, caps…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="sort" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
          <option value="">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
      <p className="muted">
        {loading ? 'Loading…' : `Showing ${shown.length} of ${products.length} product${products.length === 1 ? '' : 's'}`}
        {!loading && (gender !== 'all' || type !== 'all' || category !== 'all' || search) && (
          <> · <button className="link-btn" onClick={clearFilters}>Clear filters</button></>
        )}
      </p>
      {!loading && products.length === 0
        ? <div className="empty"><h3>No products match those filters.</h3><p>Try a different section or search.</p></div>
        : (
          <>
            <div className="grid" key={filterKey}>
              {shown.map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}
            </div>
            {visible < products.length && (
              <div className="load-more">
                <button className="btn" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                  Load More ({products.length - visible} remaining)
                </button>
              </div>
            )}
          </>
        )}
    </main>
  );
}
