INSERT INTO shop_categories (name, slug, icon_emoji, color_hex) VALUES
('Medical Store', 'medical-store', '💊', '#E8730A'),
('Grocery Store', 'grocery-store', '🛒', '#1B5E20'),
('Hardware Store', 'hardware-store', '🔧', '#D32F2F'),
('Mobile Shop', 'mobile-shop', '📱', '#1976D2'),
('Clothing Store', 'clothing-store', '👕', '#7B1FA2')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (name, slug) VALUES
('Pain Relief', 'pain-relief'),
('Vitamins', 'vitamins'),
('Baby Care', 'baby-care'),
('Oils', 'oils'),
('Grains', 'grains'),
('Spices', 'spices'),
('Tools', 'tools'),
('Electronics', 'electronics')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (name, slug, brand, category_id) VALUES
('Paracetamol 500mg', 'paracetamol-500mg', 'Generic', (SELECT id FROM product_categories WHERE slug = 'pain-relief')),
('Vitamin C 1000mg', 'vitamin-c-1000mg', 'HealthPlus', (SELECT id FROM product_categories WHERE slug = 'vitamins')),
('Fortune Oil 1L', 'fortune-oil-1l', 'Fortune', (SELECT id FROM product_categories WHERE slug = 'oils')),
('Basmati Rice 5kg', 'basmati-rice-5kg', 'India Gate', (SELECT id FROM product_categories WHERE slug = 'grains'))
ON CONFLICT (slug) DO NOTHING;
