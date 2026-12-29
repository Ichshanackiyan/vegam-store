import { fallbackProducts } from './products';

// Catalogue reads go through the Express API first. If the API is unreachable
// (static preview), fall back to the bundled seed catalogue with the same
// filter/search/sort applied locally. Auth/orders/reviews/admin always need
// the API (they are account data) and surface a clear error if it is down.
function localQuery({ category, gender, type, search, sort, featured }) {
  const norm = (v) => String(v || '').toLowerCase().trim();
  gender = norm(gender); type = norm(type); category = norm(category);
  let items = [...fallbackProducts];
  if (gender && gender !== 'all') items = items.filter((p) => p.gender === gender);
  if (type && type !== 'all') items = items.filter((p) => p.type === type);
  if (category && category !== 'all') items = items.filter((p) => p.category === category);
  if (featured) items = items.filter((p) => p.featured);
  if (search) {
    const q = search.toLowerCase();
    items = items.filter((p) => `${p.name} ${p.category} ${p.gender} ${p.type} ${p.colour} ${p.description}`.toLowerCase().includes(q));
  }
  if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
  if (sort === 'rating') items.sort((a, b) => b.rating - a.rating);
  return items;
}

export async function fetchProducts(params = {}) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  try {
    const res = await fetch(`/api/products?${qs}`);
    if (!res.ok) throw new Error('api');
    return (await res.json()).products;
  } catch {
    return localQuery(params);
  }
}

export async function fetchProduct(id) {
  try {
    const res = await fetch(`/api/products/${id}`);
    if (!res.ok) throw new Error('api');
    return await res.json();
  } catch {
    const product = fallbackProducts.find((p) => String(p._id) === String(id));
    if (!product) return null;
    const related = fallbackProducts.filter((p) => p._id !== product._id && (p.type === product.type || p.gender === product.gender)).slice(0, 4);
    return { product, related };
  }
}

async function apiFetch(path, { method = 'GET', token, body } = {}) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Start it with: npm run dev (API on port 5002).');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
  return data;
}

export const authRequest = (path, body) => apiFetch(path, { method: 'POST', body });
export const fetchMe = async (token) => (await apiFetch('/api/auth/me', { token })).user;
export const placeOrder = async (payload, token) => (await apiFetch('/api/orders', { method: 'POST', token, body: payload })).order;
export const fetchMyOrders = async (token) => (await apiFetch('/api/orders/mine', { token })).orders;
export const fetchReviews = (productId) => apiFetch(`/api/products/${productId}/reviews`);
export const postReview = async (productId, body, token) => (await apiFetch(`/api/products/${productId}/reviews`, { method: 'POST', token, body })).review;
export const fetchAdminStats = (token) => apiFetch('/api/admin/stats', { token });
export const fetchAdminOrders = (token, status = 'all') => apiFetch(`/api/admin/orders?status=${status}`, { token });
export const updateOrderStatus = async (orderId, status, token) => (await apiFetch(`/api/admin/orders/${orderId}/status`, { method: 'PATCH', token, body: { status } })).order;
export const fetchAdminCustomers = async (token) => (await apiFetch('/api/admin/customers', { token })).customers;

export const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="650"><rect width="100%" height="100%" fill="#111"/><text x="50%" y="52%" fill="#d8ff3e" font-family="Arial Black,Arial" font-size="72" font-weight="900" text-anchor="middle">VEGAM</text></svg>');

export const imgFallback = (e) => { if (e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG; };
export const defaultSize = (product) => {
  const sizes = product?.sizes || ['One Size'];
  if (sizes.includes('UK 8')) return 'UK 8';
  if (sizes.includes('M')) return 'M';
  return sizes[Math.floor(sizes.length / 2)] || sizes[0];
};
