const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

const DELIVERY_FEE = 50;

// Place order
router.post('/', protect, async (req, res) => {
  const { items, address, phone } = req.body;
  if (!items || !items.length) return res.status(400).json({ message: 'Your cart is empty' });
  if (!address || !phone) return res.status(400).json({ message: 'Address and contact number are required' });

  const orderItems = [];
  let subtotal = 0;
  for (const it of items) {
    const p = await Product.findById(it.productId);
    if (!p) return res.status(400).json({ message: 'A product in your cart no longer exists' });
    const qty = Number(it.quantity);
    if (!(qty > 0) || qty > p.stock)
      return res.status(400).json({ message: `Not enough stock for ${p.name}` });
    orderItems.push({ product: p._id, name: p.name, price: p.price, quantity: qty });
    subtotal += p.price * qty;
  }

  for (const it of orderItems)
    await Product.findByIdAndUpdate(it.product, { $inc: { stock: -it.quantity, sold: it.quantity } });

  const order = await Order.create({
    user: req.user._id,
    customerName: req.user.name,
    items: orderItems,
    address,
    phone,
    deliveryFee: DELIVERY_FEE,
    total: subtotal + DELIVERY_FEE
  });
  res.status(201).json(order);
});

// My orders
router.get('/my', protect, async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

// Admin: all orders
router.get('/', protect, adminOnly, async (req, res) => {
  res.json(await Order.find().sort({ createdAt: -1 }));
});

// One order (owner or admin)
router.get('/:id', protect, async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ message: 'Order not found' });
  if (o.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not allowed' });
  res.json(o);
});

// Admin: update status
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!['Pending', 'Processing', 'Out for Delivery', 'Delivered'].includes(status))
    return res.status(400).json({ message: 'Invalid status' });
  const o = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!o) return res.status(404).json({ message: 'Order not found' });
  res.json(o);
});

module.exports = router;