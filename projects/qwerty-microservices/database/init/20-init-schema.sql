-- Database initialization script for qwerty
-- This file will be executed when PostgreSQL container starts

-- ============================================================
-- AUTH DB
-- ============================================================
\c auth_db

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES
('admin@qwerty.com', '$2a$10$placeholder_hash', 'Admin', 'User', 'admin'),
('student@qwerty.com', '$2a$10$placeholder_hash', 'Sam', 'Student', 'customer');

-- ============================================================
-- PRODUCTS DB
-- ============================================================
\c products_db

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255),
    description TEXT,
    short_description TEXT,
    sku VARCHAR(100),
    brand VARCHAR(100),
    category_id UUID REFERENCES categories(id),
    price DECIMAL(10,2) NOT NULL,
    compare_price DECIMAL(10,2),
    materials TEXT,
    care_instructions TEXT,
    inventory_quantity INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(255),
    is_primary BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO categories (id, name, description) VALUES
('10000000-0000-0000-0000-000000000001', 'Clothing', 'Tees and hoodies for class, campus and chill'),
('10000000-0000-0000-0000-000000000002', 'Accessories', 'Caps and everyday extras'),
('10000000-0000-0000-0000-000000000003', 'Bags', 'Bags that carry your whole day'),
('10000000-0000-0000-0000-000000000004', 'Drinkware', 'Bottles and mugs to keep you hydrated'),
('10000000-0000-0000-0000-000000000005', 'Stationery', 'Notebooks, stickers and desk goodies');

INSERT INTO products (id, name, slug, description, short_description, sku, brand, category_id, price, compare_price, inventory_quantity, is_featured) VALUES
('a1000000-0000-4000-8000-000000000001', 'Classic T-Shirt', 'classic-t-shirt', 'Soft cotton t-shirt with the qwerty mark. Perfect for class and weekends.', 'Everyday cotton tee', 'TEE-001', 'qwerty', '10000000-0000-0000-0000-000000000001', 19.00, 25.00, 100, true),
('a1000000-0000-4000-8000-000000000002', 'Campus Hoodie', 'campus-hoodie', 'Warm fleece hoodie for library nights and early lectures.', 'Cozy campus hoodie', 'HOD-001', 'qwerty', '10000000-0000-0000-0000-000000000001', 39.00, 49.00, 60, true),
('a1000000-0000-4000-8000-000000000003', 'Snapback Cap', 'snapback-cap', 'Adjustable cap that goes with every outfit.', 'Adjustable cap', 'CAP-001', 'qwerty', '10000000-0000-0000-0000-000000000002', 14.00, 19.00, 80, true),
('a1000000-0000-4000-8000-000000000004', 'Campus Bag', 'campus-bag', 'Roomy bag for books, laptop and lunch. Built for daily use.', 'Daily carry bag', 'BAG-001', 'qwerty', '10000000-0000-0000-0000-000000000003', 29.00, 39.00, 50, true),
('a1000000-0000-4000-8000-000000000005', 'Steel Bottle', 'steel-bottle', 'Insulated steel bottle that keeps drinks cold for hours.', 'Insulated bottle', 'BTL-001', 'qwerty', '10000000-0000-0000-0000-000000000004', 16.00, 22.00, 90, true);

-- ============================================================
-- ORDERS DB
-- ============================================================
\c orders_db

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(100),
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    shipping_address TEXT,
    payment_status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID,
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- USERS DB
-- ============================================================
\c users_db

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    currency VARCHAR(10) DEFAULT 'USD',
    language VARCHAR(10) DEFAULT 'en',
    newsletter BOOLEAN DEFAULT true,
    promotions BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    street VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100),
    is_default BOOLEAN DEFAULT false
);
