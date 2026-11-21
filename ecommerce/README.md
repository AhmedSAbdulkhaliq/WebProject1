# Vespera Commerce — Native PHP + MySQL + Bootstrap 5 E-Commerce Platform

Complete, production-structured bilingual (**English LTR / Arabic RTL**) E-Commerce web store built with Native PHP 8+, PDO MySQL, Bootstrap 5, Bootstrap Icons, and modular CSS/JS.

---

## Folder Structure

```
/ecommerce
├── admin/                  # Role-protected Admin Dashboard & CRUD
│   ├── setup.php           # Secure one-time first Administrator bootstrap
│   ├── dashboard.php       # KPIs, revenue chart, low-stock alerts
│   ├── products.php        # Product catalog management
│   ├── add_product.php     # Create product + secure image upload
│   ├── edit_product.php    # Update product stock, pricing & images
│   ├── categories.php      # Category management
│   ├── orders.php          # Order management & status updates
│   ├── users.php           # Registered users & account status
│   └── settings.php        # Store configuration & COD rules
├── user/                   # Customer Dashboard (protected)
│   ├── dashboard.php
│   ├── profile.php
│   ├── orders.php
│   └── wishlist.php
├── auth/
│   ├── login.php
│   ├── signup.php
│   └── logout.php
├── config/
│   ├── config.php          # App constants, secure session & CSRF setup
│   └── database.php        # PDO MySQL connection
├── includes/
│   ├── auth.php            # Auth & RBAC guards
│   ├── functions.php       # Escaping, CSRF, formatting, upload validation
│   ├── header.php
│   ├── navbar.php
│   ├── sidebar.php
│   └── footer.php
├── lang/
│   ├── en.php              # English (LTR) translations
│   └── ar.php              # Arabic (RTL) translations
├── assets/
│   ├── css/
│   │   ├── style.css       # Design tokens (Navy, Electric Blue, Emerald)
│   │   ├── responsive.css  # 320px–1920px responsive grid & mobile tables
│   │   └── admin.css       # Admin & Customer dashboard layout
│   └── js/
│       ├── main.js         # Cart feedback, confirmations, filters
│       └── animations.js   # Lightweight scroll-reveal (prefers-reduced-motion)
├── uploads/products/       # Validated product image uploads
├── index.php               # Homepage
├── shop.php                # Search, category, price filter & sort
├── product.php             # Product detail, gallery & reviews
├── cart.php                # Shopping cart
├── checkout.php            # Atomic PDO transaction COD checkout
├── contact.php             # Contact concierge form
└── database.sql            # Complete MySQL schema & seed data
```

---

## XAMPP Installation & phpMyAdmin Import

1. **Install XAMPP** (PHP 8.1+ and MariaDB/MySQL).
2. Copy the `/ecommerce` folder into your XAMPP document root:
   - Windows: `C:\xampp\htdocs\ecommerce`
   - macOS: `/Applications/XAMPP/htdocs/ecommerce`
   - Linux: `/opt/lampp/htdocs/ecommerce`
3. Start **Apache** and **MySQL** from the XAMPP Control Panel.
4. Open **phpMyAdmin** (`http://localhost/phpmyadmin`):
   - Click **Import** in the top navigation bar.
   - Choose `ecommerce/database.sql` and click **Go**.
   - This creates the `vespera_ecommerce` database, all 11 relational tables, foreign keys, indexes, and initial products/categories.
5. Configure database credentials in `config/database.php` (default XAMPP values: `host=127.0.0.1`, `dbname=vespera_ecommerce`, `user=root`, `password=''`).
6. Open your browser to `http://localhost/ecommerce/`.

---

## Creating the First Administrator Account Securely

No default plaintext admin credentials are hardcoded in `database.sql` or PHP source files.

1. Open `http://localhost/ecommerce/admin/setup.php` right after importing `database.sql`.
2. Enter your Administrator Name, Email, and a strong password (hashed via `password_hash(..., PASSWORD_DEFAULT)`).
3. **Automatic Lockout**: Once an administrator row exists in the `users` table, `admin/setup.php` automatically refuses any further admin creation requests and redirects to `auth/login.php`.
4. Customers registering via `auth/signup.php` are strictly assigned `role = 'customer'` and can never select or escalate to `admin`.

---

## Security Architecture

- **PDO Prepared Statements**: 100% parameterized queries (`PDO::ATTR_EMULATE_PREPARES => false`).
- **Atomic Checkout Transactions**: `checkout.php` wraps order creation and `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?` inside `$pdo->beginTransaction()` / `commit()` / `rollBack()` to prevent overselling.
- **Password Security**: `password_hash()` / `password_verify()` with `PASSWORD_DEFAULT`.
- **CSRF Protection**: `hash_equals()` token verification on all state-changing forms (`POST`).
- **XSS Prevention**: Output escaping helper `e()` (`htmlspecialchars(..., ENT_QUOTES, 'UTF-8')`).
- **Upload Hardening**: `finfo_file()` MIME check (`image/jpeg`, `image/png`, `image/webp`), extension allowlist, 3MB cap, randomized filenames.
- **Session Hardening**: `HttpOnly`, `SameSite=Lax`, `use_strict_mode = 1`, `session_regenerate_id(true)` on login.
