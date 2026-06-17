import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4, min: 0, max: 5 },
    stock: { type: Number, default: 0, min: 0 },
    badge: { type: String, default: 'New' },
    image: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
