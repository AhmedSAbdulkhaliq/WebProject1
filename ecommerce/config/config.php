<?php
declare(strict_types=1);

// Secure Session Configuration
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.use_strict_mode', '1');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Lax');
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        ini_set('session.cookie_secure', '1');
    }
    session_start();
}

// Application Base URL (Adjust if deployed inside a different subfolder)
define('APP_NAME', 'Vespera Commerce');
define('BASE_URL', '/ecommerce');
define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/products');
define('UPLOAD_URL', BASE_URL . '/uploads/products');
define('MAX_UPLOAD_BYTES', 3 * 1024 * 1024); // 3 MB

// Language Initialization (Persisted in Session & Cookie)
if (isset($_GET['lang']) && in_array($_GET['lang'], ['en', 'ar'], true)) {
    $_SESSION['lang'] = $_GET['lang'];
    setcookie('vespera_lang', $_GET['lang'], [
        'expires' => time() + (86400 * 30),
        'path' => '/',
        'httponly' => false,
        'samesite' => 'Lax',
    ]);
}

$currentLang = $_SESSION['lang'] ?? ($_COOKIE['vespera_lang'] ?? 'en');
if (!in_array($currentLang, ['en', 'ar'], true)) {
    $currentLang = 'en';
}
define('CURRENT_LANG', $currentLang);
define('TEXT_DIR', $currentLang === 'ar' ? 'rtl' : 'ltr');

// Load Centralized Translations
$translations = require dirname(__DIR__) . '/lang/' . CURRENT_LANG . '.php';

// Ensure CSRF Token exists
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}
