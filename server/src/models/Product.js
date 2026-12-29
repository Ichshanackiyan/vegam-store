const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, index: true },
  gender: { type: String, required: true, enum: ['men', 'women', 'kids'], index: true },
  type: { type: String, required: true, enum: ['shoes', 'clothing', 'accessories'], index: true },
  price: { type: Number, required: true, min: 0 },
  mrp: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviews: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  newArrival: { type: Boolean, default: false },
  colour: { type: String, default: '' },
  sizes: { type: [String], default: ['One Size'] },
  image: { type: String, default: '' },
  description: { type: String, default: '' },
}, { timestamps: true });
module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
