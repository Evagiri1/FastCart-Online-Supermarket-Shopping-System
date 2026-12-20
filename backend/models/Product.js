const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  stock: { type: Number, default: 0, min: 0 },
  sold: { type: Number, default: 0 } // used for "popularity" sorting
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);