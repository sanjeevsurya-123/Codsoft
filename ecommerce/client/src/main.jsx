import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BadgeIndianRupee,
  BarChart3,
  Boxes,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Filter,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Truck,
  UserPlus,
  X
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const fallbackProducts = [
  {
    _id: 'local-1',
    name: 'Astra Everyday Sneakers',
    brand: 'Northline',
    category: 'Footwear',
    price: 2499,
    originalPrice: 3299,
    rating: 4.7,
    stock: 16,
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
    description: 'Lightweight knit sneakers built for city commutes and weekend plans.'
  },
  {
    _id: 'local-2',
    name: 'Luma Smart Watch',
    brand: 'Volt',
    category: 'Electronics',
    price: 4799,
    originalPrice: 6499,
    rating: 4.5,
    stock: 9,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
    description: 'Fitness tracking, notifications, and a bright always-on display.'
  },
  {
    _id: 'local-3',
    name: 'Mira Linen Co-ord',
    brand: 'Studio Loom',
    category: 'Fashion',
    price: 1899,
    originalPrice: 2499,
    rating: 4.3,
    stock: 22,
    badge: 'Limited',
    image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1000&q=80',
    description: 'Breathable linen blend set with relaxed tailoring.'
  },
  {
    _id: 'local-4',
    name: 'Arc Ceramic Dinner Set',
    brand: 'Hearth',
    category: 'Home',
    price: 3299,
    originalPrice: 3999,
    rating: 4.6,
    stock: 12,
    badge: 'Trending',
    image: 'https://images.unsplash.com/photo-1516594798947-e65505dbb29d?auto=format&fit=crop&w=1000&q=80',
    description: 'Matte glazed tableware set for four with stackable plates and bowls.'
  },
  {
    _id: 'local-5',
    name: 'Aura Polarized Sunglasses',
    brand: 'Eyesome',
    category: 'Accessories',
    price: 1299,
    originalPrice: 1799,
    rating: 4.8,
    stock: 30,
    badge: 'Top Rated',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80',
    description: 'UV-protected polarized sunglasses with a refined acetate frame.'
  },
  {
    _id: 'local-6',
    name: 'Nest Desk Organizer',
    brand: 'Mason',
    category: 'Office',
    price: 899,
    originalPrice: 1199,
    rating: 4.2,
    stock: 14,
    badge: 'Essential',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80',
    description: 'A modular organizer for stationery, cables, and small desk essentials.'
  },
  {
    _id: 'local-7',
    name: 'Cloud Cotton Hoodie',
    brand: 'Dailyform',
    category: 'Fashion',
    price: 2199,
    originalPrice: 2999,
    rating: 4.7,
    stock: 18,
    badge: 'Comfort Pick',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80',
    description: 'A brushed cotton hoodie with structured cuffs and a relaxed fit.'
  },
  {
    _id: 'local-8',
    name: 'Brew Glass Coffee Kit',
    brand: 'Slowbar',
    category: 'Home',
    price: 1599,
    originalPrice: 2199,
    rating: 4.4,
    stock: 11,
    badge: 'Giftable',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
    description: 'Pour-over coffee set with dripper, server, filters, and measuring spoon.'
  },
  {
    _id: 'local-9',
    name: 'Pulse Wireless Earbuds',
    brand: 'Volt',
    category: 'Electronics',
    price: 2899,
    originalPrice: 3799,
    rating: 4.6,
    stock: 20,
    badge: 'Hot Deal',
    image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=1000&q=80',
    description: 'Compact earbuds with low-latency audio and 30-hour battery case.'
  },
  {
    _id: 'local-10',
    name: 'Terra Trail Runners',
    brand: 'Northline',
    category: 'Footwear',
    price: 3199,
    originalPrice: 4299,
    rating: 4.6,
    stock: 19,
    badge: 'Outdoor',
    image: 'https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=1000&q=80',
    description: 'Grip-focused running shoes for trails, travel, and rainy city days.'
  },
  {
    _id: 'local-11',
    name: 'Metro Leather Loafers',
    brand: 'Crownstep',
    category: 'Footwear',
    price: 2799,
    originalPrice: 3599,
    rating: 4.4,
    stock: 13,
    badge: 'Workwear',
    image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1000&q=80',
    description: 'Polished loafers with cushioned soles for office and occasion wear.'
  },
  {
    _id: 'local-12',
    name: 'Breeze Slide Sandals',
    brand: 'Solemate',
    category: 'Footwear',
    price: 999,
    originalPrice: 1399,
    rating: 4.2,
    stock: 28,
    badge: 'Casual',
    image: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=1000&q=80',
    description: 'Soft everyday slides with a contoured footbed and easy-clean finish.'
  },
  {
    _id: 'local-13',
    name: 'Court Classic High Tops',
    brand: 'Northline',
    category: 'Footwear',
    price: 2299,
    originalPrice: 3099,
    rating: 4.5,
    stock: 17,
    badge: 'Classic',
    image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1000&q=80',
    description: 'Canvas high tops with reinforced stitching and a clean streetwear profile.'
  },
  {
    _id: 'local-14',
    name: 'Nova Denim Jacket',
    brand: 'Dailyform',
    category: 'Fashion',
    price: 2499,
    originalPrice: 3299,
    rating: 4.5,
    stock: 16,
    badge: 'Layering',
    image: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1000&q=80',
    description: 'Midweight denim jacket with a relaxed cut and roomy chest pockets.'
  },
  {
    _id: 'local-15',
    name: 'Serene Pleated Dress',
    brand: 'Studio Loom',
    category: 'Fashion',
    price: 2799,
    originalPrice: 3699,
    rating: 4.6,
    stock: 10,
    badge: 'Occasion',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80',
    description: 'A soft pleated midi dress designed for brunches, events, and evenings.'
  },
  {
    _id: 'local-16',
    name: 'Core Relaxed Chinos',
    brand: 'Dailyform',
    category: 'Fashion',
    price: 1699,
    originalPrice: 2299,
    rating: 4.3,
    stock: 24,
    badge: 'Daily',
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=80',
    description: 'Comfort-stretch chinos with clean tailoring and weekend-ready comfort.'
  },
  {
    _id: 'local-17',
    name: 'Orbit Bluetooth Speaker',
    brand: 'Volt',
    category: 'Electronics',
    price: 3499,
    originalPrice: 4599,
    rating: 4.5,
    stock: 15,
    badge: 'Portable',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1000&q=80',
    description: 'Water-resistant speaker with punchy bass and all-day battery life.'
  },
  {
    _id: 'local-18',
    name: 'Focus Mechanical Keyboard',
    brand: 'Keystack',
    category: 'Electronics',
    price: 3999,
    originalPrice: 5299,
    rating: 4.8,
    stock: 8,
    badge: 'Creator Pick',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
    description: 'Compact mechanical keyboard with tactile switches and warm backlighting.'
  },
  {
    _id: 'local-19',
    name: 'Snap Mini Camera',
    brand: 'Frameo',
    category: 'Electronics',
    price: 5999,
    originalPrice: 7199,
    rating: 4.4,
    stock: 7,
    badge: 'Travel',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
    description: 'Pocket camera for travel photos, quick video, and everyday memories.'
  },
  {
    _id: 'local-20',
    name: 'Willow Throw Blanket',
    brand: 'Hearth',
    category: 'Home',
    price: 1299,
    originalPrice: 1899,
    rating: 4.7,
    stock: 21,
    badge: 'Cozy',
    image: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1000&q=80',
    description: 'Textured cotton throw that adds warmth to sofas, chairs, and beds.'
  },
  {
    _id: 'local-21',
    name: 'Solace Table Lamp',
    brand: 'Hearth',
    category: 'Home',
    price: 2199,
    originalPrice: 2899,
    rating: 4.5,
    stock: 12,
    badge: 'Warm Light',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
    description: 'A compact lamp with soft diffusion for study corners and bedside tables.'
  },
  {
    _id: 'local-22',
    name: 'Marble Storage Tray',
    brand: 'Hearth',
    category: 'Home',
    price: 1199,
    originalPrice: 1599,
    rating: 4.3,
    stock: 18,
    badge: 'Decor',
    image: 'https://images.unsplash.com/photo-1602872030490-4a484a7b3ba6?auto=format&fit=crop&w=1000&q=80',
    description: 'A polished tray for candles, jewellery, keys, and coffee table styling.'
  },
  {
    _id: 'local-23',
    name: 'Cedar Weekender Bag',
    brand: 'Packlane',
    category: 'Accessories',
    price: 2599,
    originalPrice: 3499,
    rating: 4.6,
    stock: 14,
    badge: 'Travel',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
    description: 'A spacious travel bag with laptop sleeve and separate shoe compartment.'
  },
  {
    _id: 'local-24',
    name: 'Noir Leather Wallet',
    brand: 'Mason',
    category: 'Accessories',
    price: 999,
    originalPrice: 1499,
    rating: 4.4,
    stock: 26,
    badge: 'Slim',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=80',
    description: 'A slim leather wallet with card slots, cash sleeve, and neat stitching.'
  },
  {
    _id: 'local-25',
    name: 'Halo Steel Watch',
    brand: 'Mason',
    category: 'Accessories',
    price: 3499,
    originalPrice: 4599,
    rating: 4.7,
    stock: 9,
    badge: 'Premium',
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=80',
    description: 'Minimal stainless steel watch with a clean dial and everyday durability.'
  },
  {
    _id: 'local-26',
    name: 'Grid Notebook Set',
    brand: 'Mason',
    category: 'Office',
    price: 699,
    originalPrice: 999,
    rating: 4.5,
    stock: 40,
    badge: 'Stationery',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=1000&q=80',
    description: 'Three grid notebooks with smooth paper for planning, sketches, and notes.'
  },
  {
    _id: 'local-27',
    name: 'Lift Laptop Stand',
    brand: 'Workwell',
    category: 'Office',
    price: 1499,
    originalPrice: 1999,
    rating: 4.6,
    stock: 18,
    badge: 'Ergonomic',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=80',
    description: 'Aluminium laptop stand for better posture and cleaner desk setups.'
  },
  {
    _id: 'local-28',
    name: 'Beam Desk Lamp',
    brand: 'Workwell',
    category: 'Office',
    price: 1799,
    originalPrice: 2499,
    rating: 4.3,
    stock: 16,
    badge: 'Focus',
    image: 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=1000&q=80',
    description: 'Adjustable LED lamp with warm, neutral, and bright work modes.'
  },
  {
    _id: 'local-29',
    name: 'Calm Desk Mat',
    brand: 'Workwell',
    category: 'Office',
    price: 799,
    originalPrice: 1199,
    rating: 4.4,
    stock: 32,
    badge: 'Setup',
    image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1000&q=80',
    description: 'Large desk mat with soft texture for keyboard, mouse, and writing space.'
  }
];

const categoryDetails = [
  {
    name: 'Fashion',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
    copy: 'Everyday layers, occasion fits, and relaxed wardrobe staples.'
  },
  {
    name: 'Electronics',
    image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80',
    copy: 'Smart, useful devices for work, wellness, and entertainment.'
  },
  {
    name: 'Home',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
    copy: 'Tableware, decor, and functional pieces for daily living.'
  },
  {
    name: 'Accessories',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    copy: 'Finishing details that make outfits and routines easier.'
  },
  {
    name: 'Footwear',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
    copy: 'Sneakers, loafers, sandals, and pairs for everyday movement.'
  },
  {
    name: 'Office',
    image: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80',
    copy: 'Desk tools, stationery, and setup upgrades for focused work.'
  }
];

const dealCollections = [
  {
    title: 'Daily Essentials',
    copy: 'Useful products for work, home, commute, and everyday routines.',
    category: 'Office'
  },
  {
    title: 'Weekend Ready',
    copy: 'Footwear, bags, and relaxed fashion for short trips and casual plans.',
    category: 'Footwear'
  },
  {
    title: 'Home Refresh',
    copy: 'Warm lighting, tableware, blankets, and small decor upgrades.',
    category: 'Home'
  },
  {
    title: 'Tech Picks',
    copy: 'Smart watches, earbuds, speakers, keyboards, and creator tools.',
    category: 'Electronics'
  }
];

const StoreContext = createContext(null);

function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
}

async function api(path, options = {}) {
  const token = localStorage.getItem('commerce_token');
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash.replace('#/', '') || 'home');

  useEffect(() => {
    const sync = () => setRoute(window.location.hash.replace('#/', '') || 'home');
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return route;
}

function navigate(route) {
  window.location.hash = `/${route}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function StoreProvider({ children }) {
  const [products, setProducts] = useState(fallbackProducts);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('commerce_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [toast, setToast] = useState('');

  useEffect(() => {
    api('/products')
      .then((data) => {
        const apiProducts = data.products || [];
        const localOnly = fallbackProducts.filter((local) => !apiProducts.some((item) => item.name === local.name));
        setProducts([...apiProducts, ...localOnly]);
      })
      .catch(() => setProducts(fallbackProducts));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timeout);
  }, [toast]);

  const cartItems = cart.map((item) => {
    const product = products.find((entry) => entry._id === item.productId);
    return { ...item, product };
  }).filter((item) => item.product);

  const cartTotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  function addToCart(product) {
    if (product.stock === 0) {
      setToast('This item is currently out of stock.');
      return;
    }
    setCart((items) => {
      const existing = items.find((item) => item.productId === product._id);
      if (existing) {
        return items.map((item) =>
          item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...items, { productId: product._id, quantity: 1 }];
    });
    setToast(`${product.name} added to cart`);
  }

  function addLocalProduct(product) {
    const saved = { ...product, _id: `local-${Date.now()}`, rating: Number(product.rating), stock: Number(product.stock), price: Number(product.price), originalPrice: Number(product.originalPrice) };
    setProducts((items) => [saved, ...items]);
    setToast(`${saved.name} added to catalog`);
    return saved;
  }

  function updateQuantity(productId, delta) {
    setCart((items) =>
      items
        .map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function clearCart() {
    setCart([]);
  }

  function loginSession(payload) {
    localStorage.setItem('commerce_token', payload.token);
    localStorage.setItem('commerce_user', JSON.stringify(payload.user));
    setUser(payload.user);
    setToast(`Welcome, ${payload.user.name}`);
  }

  function logout() {
    localStorage.removeItem('commerce_token');
    localStorage.removeItem('commerce_user');
    setUser(null);
    setOrders([]);
    setToast('Signed out');
  }

  function saveLocalOrder(order) {
    setOrders((items) => [order, ...items]);
  }

  const value = useMemo(
    () => ({
      products,
      cart,
      cartItems,
      cartTotal,
      orders,
      user,
      toast,
      addToCart,
      addLocalProduct,
      updateQuantity,
      clearCart,
      loginSession,
      logout,
      saveLocalOrder,
      setToast
    }),
    [products, cart, cartItems, cartTotal, orders, user, toast]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function useStore() {
  return useContext(StoreContext);
}

function Header({ route, onCartOpen }) {
  const { cartItems, user, logout } = useStore();
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const links = [
    ['home', 'Home'],
    ['products', 'Products'],
    ['categories', 'Categories'],
    ['deals', 'Deals'],
    ['admin', 'Add Product'],
    ['checkout', 'Checkout']
  ];

  return (
    <header className="site-header">
      <button className="brand" type="button" onClick={() => navigate('home')} aria-label="Commerce Studio home">
        <span className="brand-mark"><ShoppingBag size={22} /></span>
        <span>Commerce Studio</span>
      </button>
      <nav className="nav-links">
        {links.map(([key, label]) => (
          <button className={route === key ? 'active' : ''} key={key} onClick={() => navigate(key)} type="button">
            {label}
          </button>
        ))}
      </nav>
      <div className="header-actions">
        {user ? (
          <button className="ghost-button" onClick={logout} type="button">
            <LogOut size={18} />
            <span>{user.name}</span>
          </button>
        ) : (
          <button className="ghost-button" onClick={() => navigate('profile')} type="button">
            <LogIn size={18} />
            <span>Sign in</span>
          </button>
        )}
        <button className="cart-button" onClick={onCartOpen} type="button" aria-label="Open cart">
          <ShoppingBag size={19} />
          <span>{count}</span>
        </button>
      </div>
    </header>
  );
}

function HomePage() {
  const { products } = useStore();
  const featured = products.slice(0, 4);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={16} /> Full-stack ecommerce store</span>
          <h1>Build, browse, filter, cart, checkout.</h1>
          <p>
            A richer ecommerce website with multiple pages, categories, product management,
            authentication, cart flow, and MongoDB-ready checkout.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => navigate('products')} type="button">Browse products</button>
            <button className="secondary-button" onClick={() => navigate('categories')} type="button">Explore categories</button>
          </div>
        </div>
        <div className="hero-visual">
          <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80" alt="Curated fashion ecommerce collection" />
          <div className="floating-metric">
            <PackageCheck size={20} />
            <span>{products.length} products ready to sell</span>
          </div>
        </div>
      </section>

      <section className="section-band">
        <div className="section-heading">
          <div>
            <span className="eyebrow"><Store size={16} /> Featured store</span>
            <h2>Fast-selling products</h2>
          </div>
          <button className="secondary-button" onClick={() => navigate('products')} type="button">
            View catalog <ChevronRight size={17} />
          </button>
        </div>
        <div className="product-grid compact">
          {featured.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>

      <StatsStrip />
    </>
  );
}

function StatsStrip() {
  const stats = [
    ['Products', '90+', <Boxes size={22} />],
    ['Payment flow', 'Ready', <CreditCard size={22} />],
    ['Secure auth', 'JWT', <ShieldCheck size={22} />],
    ['Admin tools', 'Add products', <LayoutDashboard size={22} />]
  ];
  return (
    <section className="stats-strip">
      {stats.map(([label, value, icon]) => (
        <div className="stat-tile" key={label}>
          {icon}
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </section>
  );
}

function ProductPage({ selectedCategory = 'All' }) {
  const { products } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(selectedCategory);
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(7000);
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => setCategory(selectedCategory), [selectedCategory]);

  const categories = ['All', ...new Set(products.map((product) => product.category))];
  const filtered = products
    .filter((product) => product.name.toLowerCase().includes(search.toLowerCase()) || product.brand.toLowerCase().includes(search.toLowerCase()))
    .filter((product) => category === 'All' || product.category === category)
    .filter((product) => product.price <= maxPrice)
    .filter((product) => !inStockOnly || product.stock > 0)
    .sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      return b.stock - a.stock;
    });

  return (
    <section className="shop-section">
      <PageIntro icon={<SlidersHorizontal size={16} />} label="Product catalog" title="Browse products" copy="Search, sort, filter by category, limit by price, and buy only available stock." />
      <div className="shop-layout">
        <aside className="filters" aria-label="Product filters">
          <div className="filter-title">
            <Filter size={18} />
            <span>Filters</span>
          </div>
          <label className="field">
            <span>Search</span>
            <div className="input-icon">
              <Search size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" />
            </div>
          </label>
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((entry) => <option key={entry}>{entry}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price low to high</option>
              <option value="price-high">Price high to low</option>
              <option value="rating">Rating</option>
            </select>
          </label>
          <label className="field">
            <span>Max price: {formatPrice(maxPrice)}</span>
            <input type="range" min="500" max="7000" step="100" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} />
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} />
            <span>In stock only</span>
          </label>
        </aside>

        <div>
          <div className="catalog-toolbar">
            <strong>{filtered.length} products found</strong>
            <span>{category === 'All' ? 'All categories' : category}</span>
          </div>
          <div className="product-grid">
            {filtered.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }) {
  const { addToCart } = useStore();
  return (
    <article className="product-card">
      <button className="product-image" type="button" onClick={() => navigate(`product-${product._id}`)} aria-label={`View ${product.name}`}>
        <img src={product.image} alt={product.name} />
        <span className="product-badge">{product.badge}</span>
        <span className="icon-button"><Heart size={18} /></span>
      </button>
      <div className="product-body">
        <div>
          <p className="product-brand">{product.brand}</p>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
        </div>
        <div className="rating-row">
          <Star size={16} fill="currentColor" />
          <span>{product.rating}</span>
          <span>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
        </div>
        <div className="price-row">
          <strong>{formatPrice(product.price)}</strong>
          <span>{formatPrice(product.originalPrice)}</span>
        </div>
        <button className="primary-button full" type="button" onClick={() => addToCart(product)}>
          <ShoppingBag size={18} />
          Add to cart
        </button>
      </div>
    </article>
  );
}

function ProductDetailPage({ id }) {
  const { products, addToCart } = useStore();
  const product = products.find((item) => item._id === id) || products[0];
  const related = products.filter((item) => item.category === product.category && item._id !== product._id).slice(0, 3);

  return (
    <section className="detail-page">
      <div className="detail-media">
        <img src={product.image} alt={product.name} />
      </div>
      <div className="detail-copy">
        <span className="eyebrow"><Star size={16} fill="currentColor" /> {product.rating} rated</span>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <div className="price-row detail-price">
          <strong>{formatPrice(product.price)}</strong>
          <span>{formatPrice(product.originalPrice)}</span>
        </div>
        <div className="detail-points">
          <span><CheckCircle2 size={17} /> {product.stock} items in stock</span>
          <span><Truck size={17} /> Delivery in 3-5 days</span>
          <span><ShieldCheck size={17} /> Secure checkout enabled</span>
        </div>
        <button className="primary-button" type="button" onClick={() => addToCart(product)}>
          <ShoppingBag size={18} />
          Add to cart
        </button>
      </div>
      <div className="related-row">
        <h2>Related products</h2>
        <div className="product-grid compact">
          {related.map((item) => <ProductCard key={item._id} product={item} />)}
        </div>
      </div>
    </section>
  );
}

function CategoriesPage() {
  const { products } = useStore();
  return (
    <section className="section-band">
      <PageIntro icon={<Boxes size={16} />} label="Collections" title="Shop by category" copy="A store should make discovery easy. These category pages connect browsing to filtered product results." />
      <div className="category-grid">
        {categoryDetails.map((category) => {
          const count = products.filter((product) => product.category === category.name).length;
          return (
            <button className="category-tile" key={category.name} type="button" onClick={() => navigate(`category-${category.name}`)}>
              <img src={category.image} alt={category.name} />
              <span>{count} products</span>
              <h3>{category.name}</h3>
              <p>{category.copy}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function DealsPage() {
  const { products } = useStore();
  const bestDeals = [...products]
    .sort((a, b) => (b.originalPrice - b.price) - (a.originalPrice - a.price))
    .slice(0, 8);

  return (
    <section className="essentials-page">
      <PageIntro icon={<BarChart3 size={16} />} label="Store offers" title="Deals and collections" copy="Discover curated product groups, seasonal offers, and high-value picks across the store." />
      <div className="deal-hero">
        <div>
          <span className="eyebrow"><Sparkles size={16} /> Sale edit</span>
          <h2>Fresh deals for your next cart</h2>
          <p>Save more on fashion, footwear, home, office, accessories, and electronics.</p>
        </div>
        <button className="primary-button" type="button" onClick={() => navigate('products')}>Shop all deals</button>
      </div>
      <div className="essential-grid">
        {dealCollections.map((item) => (
          <article className="essential-card" key={item.title}>
            <span>{item.category}</span>
            <CheckCircle2 size={24} />
            <h3>{item.title}</h3>
            <p>{item.copy}</p>
            <button className="secondary-button" type="button" onClick={() => navigate(`category-${item.category}`)}>View collection</button>
          </article>
        ))}
      </div>
      <div className="process-panel">
        <h2>Top savings right now</h2>
        <div className="deal-list">
          {bestDeals.map((product) => (
            <button key={product._id} type="button" onClick={() => navigate(`product-${product._id}`)}>
              <img src={product.image} alt={product.name} />
              <span>{product.name}</span>
              <strong>Save {formatPrice(product.originalPrice - product.price)}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function AddProductPage() {
  const { addLocalProduct, setToast } = useStore();
  const [form, setForm] = useState({
    name: 'Urban Travel Backpack',
    brand: 'Packlane',
    category: 'Accessories',
    price: 1999,
    originalPrice: 2799,
    rating: 4.5,
    stock: 15,
    badge: 'New Arrival',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
    description: 'A durable laptop backpack with everyday compartments and water-resistant fabric.'
  });

  async function submit(event) {
    event.preventDefault();
    try {
      const payload = await api('/products', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      addLocalProduct(payload.product);
      setToast(`${payload.product.name} added to MongoDB catalog`);
      navigate('products');
    } catch {
      addLocalProduct(form);
      navigate('products');
    }
  }

  return (
    <section className="admin-page">
      <PageIntro icon={<LayoutDashboard size={16} />} label="Admin" title="Add product" copy="Create a new product. If MongoDB is not running, it still adds locally so your frontend demo works." />
      <form className="admin-form" onSubmit={submit}>
        {['name', 'brand', 'category', 'badge', 'image'].map((key) => (
          <label className="field" key={key}>
            <span>{key[0].toUpperCase() + key.slice(1)}</span>
            <input value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} required />
          </label>
        ))}
        {['price', 'originalPrice', 'rating', 'stock'].map((key) => (
          <label className="field" key={key}>
            <span>{key}</span>
            <input type="number" value={form[key]} onChange={(event) => setForm({ ...form, [key]: Number(event.target.value) })} required />
          </label>
        ))}
        <label className="field span-2">
          <span>Description</span>
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
        </label>
        <button className="primary-button span-2" type="submit">Add product to catalog</button>
      </form>
    </section>
  );
}

function AuthPage() {
  return (
    <section className="auth-checkout-grid">
      <AuthPanel />
      <ProfilePanel />
    </section>
  );
}

function AuthPanel() {
  const { user, loginSession, setToast } = useStore();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: 'demo@shop.com', password: 'password123' });
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = await api(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(form)
      });
      loginSession(payload);
    } catch (error) {
      setToast(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-panel">
      <span className="eyebrow"><ShieldCheck size={16} /> Secure account</span>
      <h2>{user ? `Hello, ${user.name}` : 'Sign in to checkout faster'}</h2>
      {user ? (
        <div className="profile-box">
          <p>{user.email}</p>
          <p>Your account is ready for saved carts, order history, and checkout.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="segmented">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>
              <LogIn size={16} /> Login
            </button>
            <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>
              <UserPlus size={16} /> Register
            </button>
          </div>
          {mode === 'register' && (
            <label className="field">
              <span>Name</span>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
          )}
          <label className="field">
            <span>Email</span>
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </label>
          <button className="primary-button full" type="submit" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
      )}
    </div>
  );
}

function ProfilePanel() {
  const { orders, cartItems, cartTotal } = useStore();
  return (
    <div className="checkout-panel">
      <span className="eyebrow"><LayoutDashboard size={16} /> Profile dashboard</span>
      <h2>Customer activity</h2>
      <div className="profile-stats">
        <div><strong>{cartItems.length}</strong><span>Cart items</span></div>
        <div><strong>{formatPrice(cartTotal)}</strong><span>Cart value</span></div>
        <div><strong>{orders.length}</strong><span>Orders placed</span></div>
      </div>
      <div className="summary-list">
        {orders.length ? orders.map((order) => (
          <div className="summary-item" key={order.orderNumber}>
            <span>{order.orderNumber}</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
        )) : <p>No orders yet. Place a demo checkout to see history.</p>}
      </div>
    </div>
  );
}

function CheckoutPage() {
  return (
    <section className="auth-checkout-grid">
      <CartSummaryPanel />
      <CheckoutPanel />
    </section>
  );
}

function CartSummaryPanel() {
  const { cartItems, updateQuantity } = useStore();
  return (
    <div className="auth-panel">
      <span className="eyebrow"><ShoppingBag size={16} /> Your cart</span>
      <h2>Review items</h2>
      <div className="cart-lines inline">
        {cartItems.length ? cartItems.map((item) => (
          <div className="cart-line" key={item.productId}>
            <img src={item.product.image} alt={item.product.name} />
            <div>
              <h3>{item.product.name}</h3>
              <p>{formatPrice(item.product.price)}</p>
              <div className="quantity-row">
                <button type="button" onClick={() => updateQuantity(item.productId, -1)} aria-label="Decrease quantity"><Minus size={15} /></button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => updateQuantity(item.productId, 1)} aria-label="Increase quantity"><Plus size={15} /></button>
              </div>
            </div>
          </div>
        )) : <p>Your cart is empty.</p>}
      </div>
    </div>
  );
}

function CheckoutPanel() {
  const { cartItems, cartTotal, user, clearCart, saveLocalOrder, setToast } = useStore();
  const [address, setAddress] = useState('Bengaluru, Karnataka');
  const [paymentMethod, setPaymentMethod] = useState('Demo Card');
  const [busy, setBusy] = useState(false);

  async function checkout() {
    if (!user) {
      setToast('Please sign in before checkout.');
      navigate('profile');
      return;
    }
    if (!cartItems.length) {
      setToast('Add products before checkout.');
      return;
    }
    setBusy(true);
    try {
      const payload = await api('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: cartItems.map((item) => ({ productId: item.product._id, quantity: item.quantity })),
          address,
          paymentMethod
        })
      });
      saveLocalOrder(payload.order);
      clearCart();
      setToast(`Payment successful. Order ${payload.order.orderNumber} placed.`);
    } catch {
      const order = {
        orderNumber: `LOCAL-${Date.now()}`,
        total: cartTotal,
        paymentStatus: paymentMethod === 'Cash on Delivery' ? 'pending' : 'paid'
      };
      saveLocalOrder(order);
      clearCart();
      setToast(`Demo payment complete. Order ${order.orderNumber} placed.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="checkout-panel">
      <span className="eyebrow"><CreditCard size={16} /> Checkout</span>
      <h2>Payment summary</h2>
      <div className="summary-list">
        {cartItems.length ? cartItems.map((item) => (
          <div className="summary-item" key={item.productId}>
            <span>{item.product.name} x {item.quantity}</span>
            <strong>{formatPrice(item.product.price * item.quantity)}</strong>
          </div>
        )) : <p>Your cart is empty.</p>}
      </div>
      <label className="field">
        <span>Delivery address</span>
        <textarea value={address} onChange={(event) => setAddress(event.target.value)} />
      </label>
      <label className="field">
        <span>Payment method</span>
        <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
          <option>Demo Card</option>
          <option>Razorpay Ready</option>
          <option>Cash on Delivery</option>
        </select>
      </label>
      <div className="checkout-total">
        <span>Total</span>
        <strong>{formatPrice(cartTotal)}</strong>
      </div>
      <button className="primary-button full" type="button" onClick={checkout} disabled={busy}>
        <BadgeIndianRupee size={18} />
        {busy ? 'Processing...' : 'Pay and place order'}
      </button>
      <div className="trust-row">
        <span><Truck size={16} /> Fast delivery</span>
        <span><ShieldCheck size={16} /> Secure payment</span>
      </div>
    </div>
  );
}

function PageIntro({ icon, label, title, copy }) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{icon} {label}</span>
      <h1>{title}</h1>
      <p>{copy}</p>
    </div>
  );
}

function CartDrawer({ open, onClose }) {
  const { cartItems, cartTotal, updateQuantity } = useStore();
  return (
    <div className={`drawer-shell ${open ? 'open' : ''}`} aria-hidden={!open}>
      <button className="drawer-backdrop" type="button" onClick={onClose} aria-label="Close cart" />
      <aside className="cart-drawer" aria-label="Shopping cart">
        <div className="drawer-header">
          <h2>Shopping cart</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>
        <div className="cart-lines">
          {cartItems.length ? cartItems.map((item) => (
            <div className="cart-line" key={item.productId}>
              <img src={item.product.image} alt={item.product.name} />
              <div>
                <h3>{item.product.name}</h3>
                <p>{formatPrice(item.product.price)}</p>
                <div className="quantity-row">
                  <button type="button" onClick={() => updateQuantity(item.productId, -1)} aria-label="Decrease quantity"><Minus size={15} /></button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.productId, 1)} aria-label="Increase quantity"><Plus size={15} /></button>
                </div>
              </div>
            </div>
          )) : <p>Your cart is ready for something good.</p>}
        </div>
        <div className="drawer-footer">
          <div className="checkout-total">
            <span>Subtotal</span>
            <strong>{formatPrice(cartTotal)}</strong>
          </div>
          <button className="primary-button full" type="button" onClick={() => { onClose(); navigate('checkout'); }}>Checkout</button>
        </div>
      </aside>
    </div>
  );
}

function Toast() {
  const { toast } = useStore();
  return <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>;
}

function Router({ route }) {
  if (route === 'products') return <ProductPage />;
  if (route === 'categories') return <CategoriesPage />;
  if (route === 'deals') return <DealsPage />;
  if (route === 'admin') return <AddProductPage />;
  if (route === 'checkout') return <CheckoutPage />;
  if (route === 'profile') return <AuthPage />;
  if (route.startsWith('category-')) return <ProductPage selectedCategory={route.replace('category-', '')} />;
  if (route.startsWith('product-')) return <ProductDetailPage id={route.replace('product-', '')} />;
  return <HomePage />;
}

function AppShell() {
  const [cartOpen, setCartOpen] = useState(false);
  const route = useHashRoute();
  return (
    <>
      <Header route={route} onCartOpen={() => setCartOpen(true)} />
      <main>
        <Router route={route} />
      </main>
      <footer>
        <div>
          <span>Commerce Studio</span>
          <p>Curated products, fast checkout, and secure shopping for everyday needs.</p>
        </div>
        <div>
          <strong>Shop</strong>
          <button type="button" onClick={() => navigate('products')}>Products</button>
          <button type="button" onClick={() => navigate('categories')}>Categories</button>
          <button type="button" onClick={() => navigate('deals')}>Deals</button>
        </div>
        <div>
          <strong>Customer</strong>
          <button type="button" onClick={() => navigate('profile')}>Account</button>
          <button type="button" onClick={() => navigate('checkout')}>Checkout</button>
          <button type="button" onClick={() => navigate('admin')}>Sell product</button>
        </div>
        <div>
          <strong>Store Promise</strong>
          <p>Quality picks, simple returns, demo payment flow, and responsive shopping on every screen.</p>
        </div>
      </footer>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <Toast />
    </>
  );
}

function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
