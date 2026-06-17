import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/checkout', requireAuth, async (req, res) => {
  const { items = [], address, paymentMethod } = req.body;
  if (!items.length) return res.status(400).json({ message: 'Cart is empty' });
  if (!address) return res.status(400).json({ message: 'Delivery address is required' });

  const productIds = items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const orderItems = [];

  for (const item of items) {
    const product = products.find((entry) => entry._id.toString() === item.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < item.quantity) return res.status(400).json({ message: `${product.name} does not have enough stock` });

    product.stock -= item.quantity;
    await product.save();
    orderItems.push({
      product: product._id,
      name: product.name,
      quantity: item.quantity,
      price: product.price
    });
  }

  const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = await Order.create({
    orderNumber: `ORD-${Date.now()}`,
    user: req.user._id,
    items: orderItems,
    address,
    paymentMethod,
    paymentStatus: paymentMethod === 'Cash on Delivery' ? 'pending' : 'paid',
    total
  });

  res.status(201).json({ order });
});

router.get('/mine', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

export default router;
