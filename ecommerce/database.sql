-- Vespera Commerce — Complete Relational MySQL Database Schema
-- Compatible with MySQL 8.0+ / MariaDB 10.4+ (XAMPP / phpMyAdmin)

CREATE DATABASE IF NOT EXISTS `vespera_ecommerce`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `vespera_ecommerce`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `wishlist`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `settings`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `newsletter_subscribers`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users Table (Role-Based Access Control: customer | admin)
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `phone` VARCHAR(40) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `remember_token` VARCHAR(128) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Categories Table
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `name_en` VARCHAR(120) NOT NULL,
  `name_ar` VARCHAR(120) NOT NULL,
  `description_en` TEXT,
  `description_ar` TEXT,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Products Table
CREATE TABLE `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `sku` VARCHAR(64) NOT NULL,
  `slug` VARCHAR(160) NOT NULL,
  `name_en` VARCHAR(180) NOT NULL,
  `name_ar` VARCHAR(180) NOT NULL,
  `description_en` TEXT NOT NULL,
  `description_ar` TEXT NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `compare_at_price` DECIMAL(10,2) DEFAULT NULL,
  `stock` INT UNSIGNED NOT NULL DEFAULT 0,
  `image_url` VARCHAR(255) NOT NULL,
  `gallery_json` JSON DEFAULT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_best_seller` TINYINT(1) NOT NULL DEFAULT 0,
  `is_new_arrival` TINYINT(1) NOT NULL DEFAULT 1,
  `popularity_score` INT UNSIGNED NOT NULL DEFAULT 50,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_products_sku` (`sku`),
  UNIQUE KEY `uq_products_slug` (`slug`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_price` (`price`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Orders Table
CREATE TABLE `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` VARCHAR(40) NOT NULL,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `customer_name` VARCHAR(140) NOT NULL,
  `customer_email` VARCHAR(190) NOT NULL,
  `customer_phone` VARCHAR(40) NOT NULL,
  `shipping_address` VARCHAR(255) NOT NULL,
  `shipping_city` VARCHAR(100) NOT NULL,
  `postal_code` VARCHAR(30) DEFAULT NULL,
  `notes` TEXT,
  `payment_method` ENUM('COD', 'ONLINE') NOT NULL DEFAULT 'COD',
  `status` ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
  `subtotal` DECIMAL(10,2) NOT NULL,
  `shipping_fee` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total` DECIMAL(10,2) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_number` (`order_number`),
  KEY `idx_orders_user` (`user_id`),
  KEY `idx_orders_status` (`status`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Order Items Table
CREATE TABLE `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED DEFAULT NULL,
  `product_name_en` VARCHAR(180) NOT NULL,
  `product_name_ar` VARCHAR(180) NOT NULL,
  `unit_price` DECIMAL(10,2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `line_total` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order` (`order_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Database Cart Items Table
CREATE TABLE `cart_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_user_product` (`user_id`, `product_id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Wishlist Table
CREATE TABLE `wishlist` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlist_user_product` (`user_id`, `product_id`),
  CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_wishlist_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Product Reviews Table
CREATE TABLE `reviews` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `author_name` VARCHAR(120) NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL,
  `comment` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reviews_product` (`product_id`),
  CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Store Settings Table
CREATE TABLE `settings` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `store_name_en` VARCHAR(120) NOT NULL DEFAULT 'Vespera Commerce',
  `store_name_ar` VARCHAR(120) NOT NULL DEFAULT 'فيسبيرا كوميرس',
  `support_email` VARCHAR(190) NOT NULL DEFAULT 'concierge@vesperacommerce.example',
  `support_phone` VARCHAR(40) NOT NULL DEFAULT '+971 4 550 8200',
  `free_shipping_threshold` DECIMAL(10,2) NOT NULL DEFAULT 250.00,
  `flat_shipping_fee` DECIMAL(10,2) NOT NULL DEFAULT 18.00,
  `low_stock_threshold` INT UNSIGNED NOT NULL DEFAULT 5,
  `cod_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Contact Messages & Newsletter Subscribers
CREATE TABLE `contact_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `subject` VARCHAR(180) NOT NULL,
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `newsletter_subscribers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(190) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_newsletter_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Initial Settings
INSERT INTO `settings` (`id`, `store_name_en`, `store_name_ar`, `support_email`, `support_phone`, `free_shipping_threshold`, `flat_shipping_fee`, `low_stock_threshold`, `cod_enabled`)
VALUES (1, 'Vespera Commerce', 'فيسبيرا كوميرس', 'concierge@vesperacommerce.example', '+971 4 550 8200', 250.00, 18.00, 5, 1);

-- Seed Initial Categories
INSERT INTO `categories` (`id`, `slug`, `name_en`, `name_ar`, `description_en`, `description_ar`, `image_url`) VALUES
(1, 'studio-audio', 'Studio Audio', 'صوتيات الاستوديو', 'Reference headphones and precision acoustic systems.', 'سماعات مرجعية وأنظمة صوتية دقيقة.', 'assets/images/headphones.jpg'),
(2, 'precision-timepieces', 'Timepieces', 'الساعات الدقيقة', 'Sapphire mechanical watches machined in 316L steel.', 'ساعات ميكانيكية بزجاج الياقوت وفولاذ ٣١٦.', 'assets/images/watch.jpg'),
(3, 'desk-instruments', 'Desk Hardware', 'أدوات المكتب', 'CNC-milled aluminum mechanical keyboards and desk tools.', 'لوحات مفاتيح ميكانيكية من الألمنيوم المؤكسد.', 'assets/images/keyboard.jpg'),
(4, 'optics-imaging', 'Optics & Cameras', 'البصريات والكاميرات', 'Compact rangefinder bodies and prime optical glass.', 'كاميرات مدمجة وعدسات بصرية عالية الدقة.', 'assets/images/camera.jpg');

-- Seed Initial Products
INSERT INTO `products` (`category_id`, `sku`, `slug`, `name_en`, `name_ar`, `description_en`, `description_ar`, `price`, `compare_at_price`, `stock`, `image_url`, `is_featured`, `is_best_seller`, `is_new_arrival`, `popularity_score`) VALUES
(1, 'VSP-AUD-01', 'vespera-reference-h1', 'Vespera Reference H1 Headphones', 'سماعات فيسبيرا المرجعية H1', 'Closed-back planar magnetic headphones with titanium yokes and navy lambskin earpads.', 'سماعات رأس مغناطيسية مستوية بإطار من التيتانيوم ووسائد جلدية كحلية.', 340.00, 390.00, 14, 'assets/images/headphones.jpg', 1, 1, 0, 98),
(2, 'VSP-TIM-02', 'meridian-navy-automatic', 'Meridian Navy Automatic 40mm', 'ساعة ميريديان أوتوماتيك ٤٠ ملم', 'Swiss-regulated automatic caliber in 316L steel with deep navy dial and AR sapphire crystal.', 'ساعة أوتوماتيكية دقيقة بهيكل فولاذ ٣١٦ وميناء كحلي وزجاج ياقوتي.', 465.00, 520.00, 3, 'assets/images/watch.jpg', 1, 1, 1, 94),
(1, 'VSP-AUD-03', 'kestrel-360-speaker', 'Kestrel 360 Acoustic Speaker', 'مكبر صوت كيستريل ٣٦٠ اللاسلكي', 'Omnidirectional anodized aluminum wireless monitor with adaptive room calibration.', 'مكبر صوت لاسلكي من الألمنيوم المؤكسد بصوت محيطي ٣٦٠ درجة.', 285.00, NULL, 19, 'assets/images/speaker.jpg', 1, 0, 1, 86),
(3, 'VSP-DSK-04', 'monolith-65-keyboard', 'Monolith 65% CNC Keyboard', 'لوحة مفاتيح مونوليث ٦٥٪ ألمنيوم', 'Gasket-mounted 65% mechanical keyboard machined from solid billet aluminum.', 'لوحة مفاتيح ميكانيكية بنسبة ٦٥٪ مصنوعة من كتلة ألمنيوم صلبة.', 229.00, 260.00, 4, 'assets/images/keyboard.jpg', 0, 1, 0, 91),
(4, 'VSP-OPT-05', 'atelier-m4-camera', 'Atelier M4 Rangefinder Camera', 'كاميرا أتيليه M4 الرقمية', 'Full-frame 40MP digital rangefinder featuring titanium top plate and 35mm f/2 prime optic.', 'كاميرا رقمية بدقة ٤٠ ميجابكسل ولوحة علوية من التيتانيوم وعدسة ٣٥ ملم.', 1290.00, 1390.00, 6, 'assets/images/camera.jpg', 1, 1, 1, 96);
