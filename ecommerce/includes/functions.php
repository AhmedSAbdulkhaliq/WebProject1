<?php
declare(strict_types=1);

function e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function t(string $key): string
{
    global $translations;
    return $translations[$key] ?? $key;
}

function localizedField(array $row, string $baseName): string
{
    $suffix = CURRENT_LANG === 'ar' ? '_ar' : '_en';
    return (string)($row[$baseName . $suffix] ?? $row[$baseName . '_en'] ?? '');
}

function csrfField(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e($_SESSION['csrf_token'] ?? '') . '">';
}

function verifyCsrfOrFail(): void
{
    $token = $_POST['csrf_token'] ?? '';
    if (!is_string($token) || empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $token)) {
        http_response_code(403);
        exit('Invalid CSRF token. Please refresh and try again.');
    }
}

function setFlash(string $type, string $message): void
{
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

function getFlashes(): array
{
    $flashes = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $flashes;
}

function redirect(string $path): never
{
    header('Location: ' . BASE_URL . '/' . ltrim($path, '/'));
    exit;
}

function getStoreSettings(PDO $pdo): array
{
    $stmt = $pdo->query('SELECT * FROM settings WHERE id = 1 LIMIT 1');
    return $stmt->fetch() ?: [
        'store_name_en' => 'Vespera Commerce',
        'store_name_ar' => 'فيسبيرا كوميرس',
        'support_email' => 'concierge@vesperacommerce.example',
        'support_phone' => '+971 4 550 8200',
        'free_shipping_threshold' => 250.00,
        'flat_shipping_fee' => 18.00,
        'low_stock_threshold' => 5,
        'cod_enabled' => 1,
    ];
}

function getCartCount(): int
{
    $cart = $_SESSION['cart'] ?? [];
    return array_sum(array_map('intval', $cart));
}

function handleProductImageUpload(array $file): ?string
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('File upload failed.');
    }
    if (($file['size'] ?? 0) > MAX_UPLOAD_BYTES) {
        throw new RuntimeException('Image exceeds the 3MB size limit.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];
    if (!isset($allowed[$mime])) {
        throw new RuntimeException('Only JPG, PNG, and WebP images are permitted.');
    }

    if (!is_dir(UPLOAD_DIR)) {
        mkdir(UPLOAD_DIR, 0755, true);
    }

    $filename = 'prod_' . bin2hex(random_bytes(12)) . '.' . $allowed[$mime];
    $destination = UPLOAD_DIR . '/' . $filename;
    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        throw new RuntimeException('Could not save uploaded image.');
    }

    return 'uploads/products/' . $filename;
}

function langUrl(string $targetLang): string
{
    $params = $_GET;
    $params['lang'] = $targetLang;
    return strtok($_SERVER['REQUEST_URI'], '?') . '?' . http_build_query($params);
}
