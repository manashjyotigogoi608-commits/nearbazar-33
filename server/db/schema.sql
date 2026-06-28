-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(15) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('customer','retailer','admin')),
  language_preference VARCHAR(5) DEFAULT 'en',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shop_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  name_assamese VARCHAR(100),
  slug VARCHAR(120) UNIQUE NOT NULL,
  icon_emoji VARCHAR(10),
  icon_url TEXT,
  color_hex VARCHAR(7),
  sort_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS shops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  description TEXT,
  category_id UUID REFERENCES shop_categories(id),
  address TEXT NOT NULL,
  city VARCHAR(100) DEFAULT 'Gohpur',
  district VARCHAR(100) DEFAULT 'Biswanath',
  state VARCHAR(100) DEFAULT 'Assam',
  pincode VARCHAR(10),
  phone VARCHAR(15) NOT NULL,
  whatsapp VARCHAR(15),
  email VARCHAR(150),
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  opening_time TIME DEFAULT '09:00',
  closing_time TIME DEFAULT '21:00',
  working_days VARCHAR(50) DEFAULT 'Mon,Tue,Wed,Thu,Fri,Sat',
  logo_url TEXT,
  cover_url TEXT,
  owner_name VARCHAR(150),
  owner_photo_url TEXT,
  owner_bio VARCHAR(300),
  shop_since_year INT,
  verification_tier VARCHAR(20) DEFAULT 'basic' CHECK (verification_tier IN ('basic','verified','trusted')),
  rating DECIMAL(3,2) DEFAULT 0.0,
  review_count INT DEFAULT 0,
  is_approved BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  share_count INT DEFAULT 0,
  view_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  name_assamese VARCHAR(100),
  slug VARCHAR(120) UNIQUE NOT NULL,
  parent_id UUID REFERENCES product_categories(id),
  icon_emoji VARCHAR(10),
  icon_url TEXT,
  sort_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  name_assamese VARCHAR(200),
  slug VARCHAR(250) UNIQUE NOT NULL,
  description TEXT,
  category_id UUID REFERENCES product_categories(id),
  brand VARCHAR(100),
  unit VARCHAR(50),
  barcode VARCHAR(50),
  seasonal_tags VARCHAR(300),
  crop_season VARCHAR(200),
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  shop_id UUID REFERENCES shops(id) ON DELETE SET NULL,
  r2_key TEXT NOT NULL,
  image_url TEXT NOT NULL,
  image_type VARCHAR(20) DEFAULT 'product' CHECK (image_type IN ('product','shelf','banner')),
  is_primary BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  uploaded_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID REFERENCES shops(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  price DECIMAL(10,2) NOT NULL,
  stock_status VARCHAR(20) DEFAULT 'in_stock' CHECK (stock_status IN ('in_stock','out_of_stock','limited')),
  stock_quantity INT,
  shelf_photo_url TEXT,
  shelf_photo_r2_key TEXT,
  shelf_photo_updated_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  flag_count INT DEFAULT 0,
  is_flagged BOOLEAN DEFAULT false,
  reservation_enabled BOOLEAN DEFAULT true,
  last_updated_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(shop_id, product_id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID REFERENCES shops(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewer_name VARCHAR(100),
  reviewer_phone VARCHAR(15),
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  shop_id UUID REFERENCES shops(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id, shop_id)
);

CREATE TABLE IF NOT EXISTS cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(100),
  inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
  shop_id UUID REFERENCES shops(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INT DEFAULT 1,
  added_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS search_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  query VARCHAR(300) NOT NULL,
  city VARCHAR(100) DEFAULT 'Gohpur',
  user_lat DECIMAL(10,8),
  user_lng DECIMAL(11,8),
  result_count INT DEFAULT 0,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id VARCHAR(100),
  is_emergency BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shops_location ON shops(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_shops_city ON shops(city);
CREATE INDEX IF NOT EXISTS idx_shops_approved ON shops(is_approved);
CREATE INDEX IF NOT EXISTS idx_inventory_shop ON inventory(shop_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_updated ON inventory(last_updated_at);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_search_logs_query ON search_logs(query);
