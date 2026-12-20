require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');

const img = (t) => `https://placehold.co/300x300/e8f5e9/2e7d32?text=${encodeURIComponent(t)}`;

const products = [
  { name: "Lay's Classic Chips", price: 120, category: 'Snacks', stock: 100, sold: 40, description: 'Crispy and delicious potato chips.' },
  { name: 'Doritos Nacho', price: 130, category: 'Snacks', stock: 60, sold: 25, description: 'Cheesy nacho flavoured tortilla chips.' },
  { name: 'Coca-Cola 500ml', price: 100, category: 'Beverages', stock: 60, sold: 55, description: 'Chilled carbonated soft drink.' },
  { name: 'Real Fruit Juice 1L', price: 180, category: 'Beverages', stock: 30, sold: 10, description: 'Mixed fruit juice.' },
  { name: 'Dairy Milk 1L', price: 150, category: 'Dairy', stock: 80, sold: 70, description: 'Fresh full cream milk.' },
  { name: 'Cheese Slices', price: 320, category: 'Dairy', stock: 5, sold: 12, description: 'Pack of 10 cheese slices.' },
  { name: 'KitKat 4 Finger', price: 140, category: 'Chocolates', stock: 50, sold: 30, description: 'Crispy wafer covered in chocolate.' },
  { name: 'Dairy Milk Silk', price: 200, category: 'Chocolates', stock: 40, sold: 35, description: 'Smooth milk chocolate bar.' },
  { name: 'Oreo Biscuits', price: 100, category: 'Biscuits', stock: 70, sold: 45, description: 'Chocolate sandwich cookies.' },
  { name: 'Good Day Cookies', price: 60, category: 'Biscuits', stock: 0, sold: 20, description: 'Butter cookies.' },
  { name: 'Maggi Noodles', price: 25, category: 'Groceries', stock: 120, sold: 90, description: '2-minute masala noodles.' },
  { name: 'Basmati Rice 5kg', price: 950, category: 'Groceries', stock: 25, sold: 15, description: 'Premium long grain rice.' }
].map((p) => ({ ...p, image: img(p.name.split(' ')[0]) }));

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany();
  await Product.insertMany(products);
  if (!(await User.findOne({ email: 'admin@fastcart.com' }))) {
    await User.create({
      name: 'Admin',
      email: 'admin@fastcart.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin'
    });
  }
  console.log('Seeded! Admin login: admin@fastcart.com / admin123');
  process.exit();
})();