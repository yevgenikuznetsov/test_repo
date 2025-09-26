-- Pizza Orders Database Schema
USE pizza_orders;

-- Table for storing pizza information
CREATE TABLE pizzas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for storing customer orders
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_address TEXT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('PENDING', 'PREPARING', 'READY', 'DELIVERED') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Junction table for order items (many-to-many between orders and pizzas)
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    pizza_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (pizza_id) REFERENCES pizzas(id)
);

-- Insert sample pizzas
INSERT INTO pizzas (name, description, price, image_url) VALUES
('Margherita', 'Fresh tomatoes, mozzarella, and basil', 12.99, 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=300'),
('Pepperoni', 'Classic pepperoni with mozzarella cheese', 15.99, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=300'),
('Veggie Supreme', 'Bell peppers, onions, mushrooms, olives', 14.99, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300'),
('Hawaiian', 'Ham, pineapple, and mozzarella cheese', 16.99, 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=300'),
('Four Cheese', 'Mozzarella, cheddar, parmesan, and gorgonzola', 17.99, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300'),
('BBQ Chicken', 'Grilled chicken, BBQ sauce, red onions', 18.99, 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=300');

-- Insert sample orders for demonstration
INSERT INTO orders (customer_name, customer_phone, customer_address, total_amount, status) VALUES
('John Smith', '+1-555-0123', '123 Main St, New York, NY 10001', 28.98, 'PREPARING'),
('Sarah Johnson', '+1-555-0456', '456 Oak Ave, Los Angeles, CA 90001', 15.99, 'READY');

-- Insert sample order items
INSERT INTO order_items (order_id, pizza_id, quantity, price) VALUES
(1, 1, 2, 12.99),
(1, 3, 1, 14.99),
(2, 2, 1, 15.99);