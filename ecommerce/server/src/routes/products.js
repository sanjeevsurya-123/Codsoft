import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const { search = '', category, maxPrice, inStock } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } }
    ];
  }
  if (category && category !== 'All') query.category = category;
  if (maxPrice) query.price = { $lte: Number(maxPrice) };
  if (inStock === 'true') query.stock = { $gt: 0 };

  const products = await Product.find(query).sort({ createdAt: -1 });
  res.json({ products });
});

router.post('/', async (req, res) => {
  const {
    name,
    brand,
    category,
    description,
    price,
    originalPrice,
    rating = 4,
    stock = 0,
    badge = 'New',
    image
  } = req.body;

  if (!name || !brand || !category || !description || !price || !originalPrice || !image) {
    return res.status(400).json({ message: 'Product name, brand, category, description, price, original price, and image are required' });
  }

  const product = await Product.create({
    name,
    brand,
    category,
    description,
    price,
    originalPrice,
    rating,
    stock,
    badge,
    image
  });

  res.status(201).json({ product });
});

export default router;
