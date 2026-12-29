require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const User = require('./models/User');
const Review = require('./models/Review');
const seedProducts = require('./data/products');
const seedReviews = require('./data/reviews');
const demoUsers = require('./data/users');

(async () => {
  const uri = (process.env.MONGO_URI || '').trim();
  if (!uri) {
    console.log(`[seed] MONGO_URI not set — nothing to seed. Server runs in-memory (${seedProducts.length} products, demo users, reviews).`);
    console.log('[seed] Demo logins: demo@vegam.in / demo1234 (customer), admin@vegam.in / admin1234 (admin)');
    process.exit(0);
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    await Product.deleteMany({});
    const inserted = await Product.insertMany(seedProducts.map(({ _id, ...rest }) => rest));
    console.log(`[seed] Inserted ${inserted.length} products.`);
    for (const du of demoUsers) {
      const exists = await User.findOne({ email: du.email });
      if (!exists) {
        await User.create({ ...du, password: undefined, passwordHash: await bcrypt.hash(du.password, 10) });
        console.log(`[seed] Created demo ${du.role} ${du.email}.`);
      } else console.log(`[seed] Demo ${du.role} ${du.email} already exists — kept.`);
    }
    await Review.deleteMany({ userId: /^seed-/ });
    const bySeedId = {};
    seedProducts.forEach((sp) => { const doc = inserted.find((d) => d.name === sp.name); if (doc) bySeedId[sp._id] = String(doc._id); });
    const rows = seedReviews.filter((r) => bySeedId[r.productId]).map((r) => ({ ...r, productId: bySeedId[r.productId] }));
    await Review.insertMany(rows);
    console.log(`[seed] Inserted ${rows.length} seed reviews. Orders and real users were NOT touched.`);
  } catch (err) {
    console.error(`[seed] Failed: ${err.message}. Server can still run in-memory.`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
})();
