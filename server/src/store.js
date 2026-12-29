const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const Order = require('./models/Order');
const User = require('./models/User');
const Review = require('./models/Review');
const seedProducts = require('./data/products');
const seedReviews = require('./data/reviews');
const demoUsers = require('./data/users');

/**
 * Data layer with two modes:
 *  - "mongodb": MONGO_URI set and reachable -> Mongoose models (persistent).
 *  - "memory":  MONGO_URI unset/unreachable -> in-memory data, seeded with
 *    the same products, demo users and reviews. Every feature (auth, orders,
 *    reviews, admin) works identically; data resets on restart.
 */
let mode = 'memory';
const memory = { users: new Map(), orders: new Map(), reviews: [] };
let memoryUserSeq = 0;
let memoryReviewSeq = 0;

const publicUser = (u) => u && ({
  id: String(u._id || u.id), name: u.name, email: u.email, role: u.role,
  phone: u.phone || '', address: u.address || '', city: u.city || '', pin: u.pin || '',
  createdAt: u.createdAt || null,
});

async function seedMemory() {
  memory.users.clear(); memory.orders.clear(); memory.reviews = [];
  for (const du of demoUsers) {
    const id = `u${++memoryUserSeq}`;
    memory.users.set(du.email, { ...du, _id: id, id, passwordHash: await bcrypt.hash(du.password, 10), password: undefined, createdAt: new Date().toISOString() });
  }
  memory.reviews = seedReviews.map((r) => ({ ...r, _id: `r${++memoryReviewSeq}`, createdAt: new Date(Date.now() - Math.random() * 30 * 864e5).toISOString() }));
}

async function ensureMongoSeeds() {
  // Products: sync the seed catalogue into MongoDB by name (upsert), so an
  // older/smaller catalogue (e.g. the previous 30 products) grows to the
  // full seed set on boot without deleting products that orders/reviews
  // already reference.
  const count = await Product.countDocuments();
  if (count !== seedProducts.length) {
    await Product.bulkWrite(seedProducts.map(({ _id, ...rest }) => ({
      updateOne: { filter: { name: rest.name }, update: { $set: rest }, upsert: true },
    })));
    console.log(`[store] Synced catalogue: ${count} -> ${await Product.countDocuments()} products in MongoDB.`);
  }
  // Demo users: create if missing (never overwrite an existing account).
  for (const du of demoUsers) {
    const exists = await User.findOne({ email: du.email });
    if (!exists) {
      await User.create({ ...du, password: undefined, passwordHash: await bcrypt.hash(du.password, 10) });
      console.log(`[store] Seeded demo ${du.role} account ${du.email}.`);
    }
  }
  // Reviews: seed once, mapping seed product ids (p1..) to Mongo product ids by name.
  if ((await Review.countDocuments()) === 0) {
    const docs = await Product.find().lean();
    const bySeedId = {};
    seedProducts.forEach((sp) => {
      const doc = docs.find((d) => d.name === sp.name);
      if (doc) bySeedId[sp._id] = String(doc._id);
    });
    const rows = seedReviews.filter((r) => bySeedId[r.productId]).map((r) => ({ ...r, productId: bySeedId[r.productId] }));
    if (rows.length) { await Review.insertMany(rows); console.log(`[store] Seeded ${rows.length} reviews.`); }
  }
}

async function initStore() {
  const uri = (process.env.MONGO_URI || '').trim();
  if (!uri) {
    await seedMemory();
    mode = 'memory';
    console.log(`[store] MONGO_URI not set -> in-memory mode (${seedProducts.length} products, demo users seeded). All APIs work.`);
    return mode;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    mode = 'mongodb';
    await ensureMongoSeeds();
    console.log('[store] Connected to MongoDB.');
  } catch (err) {
    await seedMemory();
    mode = 'memory';
    console.warn(`[store] MongoDB unreachable (${err.message}) -> in-memory fallback.`);
  }
  return mode;
}

const getMode = () => mode;

/* Products */
async function listProducts() {
  if (mode === 'mongodb') {
    const docs = await Product.find().lean();
    return docs.map((d) => ({ ...d, _id: String(d._id), id: String(d._id) }));
  }
  return seedProducts.map((p) => ({ ...p, id: p._id }));
}
async function findProduct(id) {
  const all = await listProducts();
  return all.find((p) => String(p._id) === String(id)) || null;
}

/* Users */
async function findUserByEmail(email) {
  const e = String(email || '').toLowerCase().trim();
  if (mode === 'mongodb') {
    const doc = await User.findOne({ email: e }).lean();
    return doc ? { ...doc, _id: String(doc._id), id: String(doc._id) } : null;
  }
  return memory.users.get(e) || null;
}
async function findUserById(id) {
  if (mode === 'mongodb') {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await User.findById(id).lean();
    return doc ? { ...doc, _id: String(doc._id), id: String(doc._id) } : null;
  }
  return [...memory.users.values()].find((u) => String(u.id) === String(id)) || null;
}
async function createUser(data) {
  if (mode === 'mongodb') {
    const doc = await User.create(data);
    return { ...data, _id: String(doc._id), id: String(doc._id), createdAt: doc.createdAt };
  }
  const id = `u${++memoryUserSeq}`;
  const user = { ...data, _id: id, id, createdAt: new Date().toISOString() };
  memory.users.set(user.email, user);
  return user;
}
async function listUsers() {
  if (mode === 'mongodb') {
    const docs = await User.find().sort({ createdAt: 1 }).lean();
    return docs.map((d) => ({ ...d, _id: String(d._id), id: String(d._id) }));
  }
  return [...memory.users.values()];
}

/* Orders */
async function saveOrder(order) {
  if (mode === 'mongodb') {
    const doc = await Order.create(order);
    return { ...order, _id: String(doc._id), createdAt: doc.createdAt, updatedAt: doc.updatedAt };
  }
  const saved = { ...order, _id: order.orderId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  memory.orders.set(order.orderId, saved);
  return saved;
}
async function findOrder(id) {
  if (mode === 'mongodb') {
    const doc = await Order.findOne({ orderId: id }).lean();
    return doc ? { ...doc, _id: String(doc._id) } : null;
  }
  return memory.orders.get(id) || null;
}
async function listOrders() {
  if (mode === 'mongodb') {
    const docs = await Order.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => ({ ...d, _id: String(d._id) }));
  }
  return [...memory.orders.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
async function updateOrderStatus(orderId, status) {
  if (mode === 'mongodb') {
    const doc = await Order.findOneAndUpdate({ orderId }, { status }, { new: true }).lean();
    return doc ? { ...doc, _id: String(doc._id) } : null;
  }
  const order = memory.orders.get(orderId);
  if (!order) return null;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
}

/* Reviews */
async function listReviews(productId) {
  if (mode === 'mongodb') {
    const docs = await Review.find({ productId: String(productId) }).sort({ createdAt: -1 }).lean();
    return docs.map((d) => ({ ...d, _id: String(d._id) }));
  }
  return memory.reviews.filter((r) => String(r.productId) === String(productId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
async function addReview(review) {
  if (mode === 'mongodb') {
    const doc = await Review.create(review);
    return { ...review, _id: String(doc._id), createdAt: doc.createdAt };
  }
  const saved = { ...review, _id: `r${++memoryReviewSeq}`, createdAt: new Date().toISOString() };
  memory.reviews.push(saved);
  return saved;
}

module.exports = {
  initStore, getMode, publicUser,
  listProducts, findProduct,
  findUserByEmail, findUserById, createUser, listUsers,
  saveOrder, findOrder, listOrders, updateOrderStatus,
  listReviews, addReview,
};
