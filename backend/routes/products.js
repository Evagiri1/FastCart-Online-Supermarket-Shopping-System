const router = require('express').Router();
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// List + search + filter + sort
router.get('/', async (req, res) => {
  const { search, category, minPrice, maxPrice, sort } = req.query;
  const filter = {};
  if (search) {
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: safe, $options: 'i' };
  }
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  const sorts = { price_asc: { price: 1 }, price_desc: { price: -1 }, popular: { sold: -1 } };
  res.json(await Product.find(filter).sort(sorts[sort] || { createdAt: -1 }));
});

// Single product
router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
});

// Admin: add
router.post('/', protect, adminOnly, async (req, res) => {
  const { name, price, category, description, image, stock } = req.body;
  if (!name || price === undefined || price === '' || !category)
    return res.status(400).json({ message: 'Name, price and category are required' });
  res.status(201).json(await Product.create({ name, price, category, description, image, stock }));
});

// Admin: edit (also used to update stock)
router.put('/:id', protect, adminOnly, async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
});

// Admin: delete
router.delete('/:id', protect, adminOnly, async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product removed' });
});

module.exports = router;