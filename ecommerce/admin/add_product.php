<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
requireAdmin($pdo);
$isAdminLayout = true;
$categories = $pdo->query('SELECT * FROM categories ORDER BY name_en ASC')->fetchAll();
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $nameEn = trim((string)($_POST['name_en'] ?? ''));
    $nameAr = trim((string)($_POST['name_ar'] ?? '')) ?: $nameEn;
    $sku = trim((string)($_POST['sku'] ?? '')) ?: ('VSP-' . strtoupper(bin2hex(random_bytes(3))));
    $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $nameEn), '-')) . '-' . random_int(10, 99);
    $categoryId = (int)($_POST['category_id'] ?? 1);
    $price = (float)($_POST['price'] ?? 0);
    $stock = max(0, (int)($_POST['stock'] ?? 0));
    $descEn = trim((string)($_POST['description_en'] ?? '')) ?: $nameEn;
    $descAr = trim((string)($_POST['description_ar'] ?? '')) ?: $nameAr;
    $featured = !empty($_POST['is_featured']) ? 1 : 0;

    if (mb_strlen($nameEn) < 2 || $price <= 0) {
        $error = 'Product name and valid positive price are required.';
    } else {
        try {
            $uploadedPath = handleProductImageUpload($_FILES['image'] ?? []);
            $imageUrl = $uploadedPath ?: 'assets/images/headphones.jpg';

            $stmt = $pdo->prepare('INSERT INTO products (category_id, sku, slug, name_en, name_ar, description_en, description_ar, price, stock, image_url, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([$categoryId, $sku, $slug, $nameEn, $nameAr, $descEn, $descAr, $price, $stock, $imageUrl, $featured]);
            setFlash('success', 'Product created successfully.');
            redirect('admin/products.php');
        } catch (Throwable $ex) {
            $error = $ex->getMessage();
        }
    }
}

$pageTitle = t('add_product');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('add_product')) ?></h1>
        <span class="sub"><?= e(t('products')) ?></span>
      </div>
      <div class="dash-topbar-actions">
        <a href="<?= BASE_URL ?>/admin/products.php" class="btn btn-sm btn-ghost"><?= e(t('products')) ?></a>
      </div>
    </div>

    <div class="dash-content">
      <div class="panel">
        <div class="panel-head"><h3><?= e(t('add_product')) ?></h3></div>
        <div class="panel-body">
          <?php if ($error): ?><div class="alert alert-danger small mb-4"><?= e($error) ?></div><?php endif; ?>
          <form method="post" enctype="multipart/form-data" class="row g-3">
            <?= csrfField() ?>
            <div class="col-md-6"><label class="form-label">Name (EN)</label><input type="text" name="name_en" class="form-control" required></div>
            <div class="col-md-6"><label class="form-label">Name (AR)</label><input type="text" name="name_ar" class="form-control"></div>
            <div class="col-md-4"><label class="form-label">SKU</label><input type="text" name="sku" class="form-control font-mono"></div>
            <div class="col-md-4"><label class="form-label">Price ($)</label><input type="number" step="0.01" name="price" class="form-control font-mono" required></div>
            <div class="col-md-4"><label class="form-label">Stock</label><input type="number" name="stock" class="form-control font-mono" value="10" required></div>
            <div class="col-md-6"><label class="form-label">Category</label><select name="category_id" class="form-select"><?php foreach ($categories as $c): ?><option value="<?= (int)$c['id'] ?>"><?= e($c['name_en']) ?></option><?php endforeach; ?></select></div>
            <div class="col-md-6"><label class="form-label">Product Image (JPG/PNG/WebP)</label><input type="file" name="image" class="form-control" accept="image/jpeg,image/png,image/webp"></div>
            <div class="col-md-6"><label class="form-label">Description (EN)</label><textarea name="description_en" rows="3" class="form-control"></textarea></div>
            <div class="col-md-6"><label class="form-label">Description (AR)</label><textarea name="description_ar" rows="3" class="form-control"></textarea></div>
            <div class="col-12"><div class="form-check"><input type="checkbox" name="is_featured" id="feat" class="form-check-input"><label for="feat" class="form-check-label">Featured Product</label></div></div>
            <div class="col-12"><button type="submit" class="btn btn-primary"><?= e(t('add_product')) ?></button></div>
          </form>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
