import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import User from './models/User.js';

dotenv.config();

const products = [
  {
    name: 'Astra Everyday Sneakers',
    brand: 'Northline',
    category: 'Footwear',
    price: 2499,
    originalPrice: 3299,
    rating: 4.7,
    stock: 16,
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    description: 'Lightweight knit sneakers built for city commutes and weekend plans.'
  },
  {
    name: 'Luma Smart Watch',
    brand: 'Volt',
    category: 'Electronics',
    price: 4799,
    originalPrice: 6499,
    rating: 4.5,
    stock: 9,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    description: 'Fitness tracking, notifications, and a bright always-on display.'
  },
  {
    name: 'Mira Linen Co-ord',
    brand: 'Studio Loom',
    category: 'Fashion',
    price: 1899,
    originalPrice: 2499,
    rating: 4.3,
    stock: 22,
    badge: 'Limited',
    image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
    description: 'Breathable linen blend set with relaxed tailoring.'
  },
  {
    name: 'Arc Ceramic Dinner Set',
    brand: 'Hearth',
    category: 'Home',
    price: 3299,
    originalPrice: 3999,
    rating: 4.6,
    stock: 12,
    badge: 'Trending',
    image: 'https://images.unsplash.com/photo-1516594798947-e65505dbb29d?auto=format&fit=crop&w=900&q=80',
    description: 'Matte glazed tableware set for four with stackable plates and bowls.'
  },
  {
    name: 'Aura Polarized Sunglasses',
    brand: 'Eyesome',
    category: 'Accessories',
    price: 1299,
    originalPrice: 1799,
    rating: 4.8,
    stock: 30,
    badge: 'Top Rated',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
    description: 'UV-protected polarized sunglasses with a refined acetate frame.'
  },
  {
    name: 'Nest Desk Organizer',
    brand: 'Mason',
    category: 'Office',
    price: 899,
    originalPrice: 1199,
    rating: 4.2,
    stock: 0,
    badge: 'Restocking',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    description: 'A modular organizer for stationery, cables, and small desk essentials.'
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/commerce_studio');
  await Product.deleteMany({});
  await Product.insertMany(products);

  const email = 'demo@shop.com';
  const existingUser = await User.findOne({ email });
  if (!existingUser) {
    await User.create({ name: 'Demo Shopper', email, password: 'password123' });
  }

  await mongoose.disconnect();
  console.log('Seed complete. Demo login: demo@shop.com / password123');
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
