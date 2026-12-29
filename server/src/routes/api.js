const express = require('express');
const bcrypt = require('bcryptjs');
const store = require('../store');
const { signToken, requireAuth, requireAdmin } = require('../middleware/auth');
const Order = require('../models/Order');

const router = express.Router();
const FREE_SHIPPING_THRESHOLD = 7500;
const SHIPPING_FEE = 199;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'vegam-api', database: store.getMode(), timestamp: new Date().toISOString() });
});

/* ---------------- Auth ---------------- */
router.post('/auth/signup', async (req, res, next) => {
  try {
    const { name, email, password, phone = '', address = '', city = '', pin = '' } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Invalid email address.' });
    if (String(password).length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    if (phone && !/^[6-9]\d{9}$/.test(String(phone).replace(/\s/g, ''))) return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number.' });
    if (pin && !/^\d{6}$/.test(String(pin))) return res.status(400).json({ error: 'PIN code must be 6 digits.' });
    const existing = await store.findUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    const user = await store.createUser({
      name: String(name).trim(), email: String(email).toLowerCase().trim(),
      passwordHash: await bcrypt.hash(String(password), 10),
      role: 'customer', phone: String(phone), address: String(address), city: String(city), pin: String(pin),
    });
    res.status(201).json({ token: signToken(user), user: store.publicUser(user) });
  } catch (err) { next(err); }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
    const user = await store.findUserByEmail(email);
    if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    res.json({ token: signToken(user), user: store.publicUser(user) });
  } catch (err) { next(err); }
});

router.get('/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await store.findUserById(req.user.id);
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
    res.json({ user: store.publicUser(user) });
  } catch (err) { next(err); }
});

/* ---------------- Products & reviews ---------------- */
// GET /api/products?gender=men|women|kids&type=shoes|clothing|accessories&category=running&search=&sort=&featured=true
router.get('/products', async (req, res, next) => {
  try {
    const norm = (v) => String(v || '').toLowerCase().trim();
    const category = norm(req.query.category);
    const gender = norm(req.query.gender);
    const type = norm(req.query.type);
    const { search, sort, featured } = req.query;
    let items = await store.listProducts();
    if (gender && gender !== 'all') items = items.filter((p) => p.gender === gender);
    if (type && type !== 'all') items = items.filter((p) => p.type === type);
    if (category && category !== 'all') items = items.filter((p) => p.category === category);
    if (featured === 'true') items = items.filter((p) => p.featured);
    if (search) {
      const q = String(search).toLowerCase();
      items = items.filter((p) => `${p.name} ${p.category} ${p.gender} ${p.type} ${p.colour} ${p.description}`.toLowerCase().includes(q));
    }
    if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') items.sort((a, b) => b.rating - a.rating);
    res.json({ count: items.length, products: items });
  } catch (err) { next(err); }
});

router.get('/products/:id', async (req, res, next) => {
  try {
    const product = await store.findProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const all = await store.listProducts();
    const related = all.filter((p) => String(p._id) !== String(product._id) && (p.type === product.type || p.gender === product.gender)).slice(0, 4);
    res.json({ product, related });
  } catch (err) { next(err); }
});

router.get('/products/:id/reviews', async (req, res, next) => {
  try {
    const product = await store.findProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const reviews = await store.listReviews(product._id);
    const average = reviews.length ? Math.round((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length) * 10) / 10 : null;
    res.json({ count: reviews.length, average, reviews });
  } catch (err) { next(err); }
});

router.post('/products/:id/reviews', requireAuth, async (req, res, next) => {
  try {
    const product = await store.findProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment || '').trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
    if (comment.length < 3) return res.status(400).json({ error: 'Please write a short review.' });
    const review = await store.addReview({ productId: String(product._id), userId: req.user.id, userName: req.user.name, rating, comment });
    res.status(201).json({ review });
  } catch (err) { next(err); }
});

/* ---------------- Orders (login required) ---------------- */
router.post('/orders', requireAuth, async (req, res, next) => {
  try {
    const { customer, items, paymentMethod } = req.body || {};
    const account = await store.findUserById(req.user.id);
    if (!account) return res.status(401).json({ error: 'Account no longer exists.' });
    // Snapshot customer details: checkout form wins, account profile fills gaps.
    const snap = {
      name: customer?.name || account.name,
      email: customer?.email || account.email,
      phone: customer?.phone || account.phone || '',
      address: customer?.address || account.address,
      city: customer?.city || account.city,
      pin: String(customer?.pin || account.pin || ''),
    };
    if (!snap.name || !snap.email || !snap.address || !snap.city || !snap.pin) {
      return res.status(400).json({ error: 'Name, email, address, city and PIN are required for delivery.' });
    }
    if (!EMAIL_RE.test(snap.email)) return res.status(400).json({ error: 'Invalid email address.' });
    if (!/^\d{6}$/.test(snap.pin)) return res.status(400).json({ error: 'PIN code must be 6 digits.' });
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Order must contain at least one item.' });

    const orderItems = [];
    let subtotal = 0;
    for (const item of items) {
      const productId = item.productId || item.id || item._id;
      const quantity = Number(item.quantity ?? item.qty ?? 1);
      const size = String(item.size ?? '');
      const product = await store.findProduct(productId);
      if (!product) return res.status(400).json({ error: `Unknown product: ${productId}` });
      if (!product.sizes.map(String).includes(size)) return res.status(400).json({ error: `Size ${size || '(none)'} unavailable for ${product.name}. Available: ${product.sizes.join(', ')}.` });
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return res.status(400).json({ error: 'Quantity must be between 1 and 10.' });
      subtotal += product.price * quantity;
      orderItems.push({ productId: String(product._id), name: product.name, size, quantity, price: product.price });
    }

    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const order = {
      orderId: `VEGAM-${Date.now().toString(36).toUpperCase()}`,
      userId: String(account._id || account.id),
      customer: snap,
      items: orderItems,
      subtotal, shipping, total: subtotal + shipping,
      paymentMethod: paymentMethod || 'cod',
      status: 'Placed',
    };
    const saved = await store.saveOrder(order);
    res.status(201).json({ message: 'Order placed successfully', order: saved });
  } catch (err) { next(err); }
});

router.get('/orders/mine', requireAuth, async (req, res, next) => {
  try {
    const orders = (await store.listOrders()).filter((o) => String(o.userId) === String(req.user.id));
    res.json({ count: orders.length, orders });
  } catch (err) { next(err); }
});

router.get('/orders/:id', requireAuth, async (req, res, next) => {
  try {
    const order = await store.findOrder(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.user.role !== 'admin' && String(order.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: 'You can only view your own orders.' });
    }
    res.json({ order });
  } catch (err) { next(err); }
});

/* ---------------- Admin ---------------- */
router.get('/admin/stats', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const [orders, users, products] = await Promise.all([store.listOrders(), store.listUsers(), store.listProducts()]);
    const active = orders.filter((o) => o.status !== 'Cancelled');
    res.json({
      totalOrders: orders.length,
      revenue: active.reduce((n, o) => n + o.total, 0),
      customers: users.filter((u) => u.role === 'customer').length,
      products: products.length,
      byStatus: Order.ORDER_STATUSES.reduce((acc, s) => ({ ...acc, [s]: orders.filter((o) => o.status === s).length }), {}),
    });
  } catch (err) { next(err); }
});

router.get('/admin/orders', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    let orders = await store.listOrders();
    if (req.query.status && req.query.status !== 'all') orders = orders.filter((o) => o.status === req.query.status);
    res.json({ count: orders.length, orders, statuses: Order.ORDER_STATUSES });
  } catch (err) { next(err); }
});

router.patch('/admin/orders/:id/status', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const status = String(req.body?.status || '');
    if (!Order.ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${Order.ORDER_STATUSES.join(', ')}.` });
    }
    const order = await store.updateOrderStatus(req.params.id, status);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ message: `Order ${order.orderId} marked ${status}`, order });
  } catch (err) { next(err); }
});

router.get('/admin/customers', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const [users, orders] = await Promise.all([store.listUsers(), store.listOrders()]);
    const customers = users.map((u) => {
      const mine = orders.filter((o) => String(o.userId) === String(u._id || u.id));
      return { ...store.publicUser(u), orderCount: mine.length, totalSpent: mine.filter((o) => o.status !== 'Cancelled').reduce((n, o) => n + o.total, 0) };
    });
    res.json({ count: customers.length, customers });
  } catch (err) { next(err); }
});

module.exports = router;
