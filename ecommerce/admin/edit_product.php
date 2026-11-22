<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
requireAdmin($pdo);
$isAdminLayout = true;

$id = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM products WHERE id = ? LIMIT 1');
$stmt->execute([$id]);
$product = $stmt->fetch();
if (!$product) {
    redirect('admin/products.php');
}

$categories = $pdo->query('SELECT * FROM categories ORDER BY name_en ASC')->fetchAll();
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $nameEn = trim((string)($_POST['name_en'] ?? ''));
    $nameAr = trim((string)($_POST['name_ar'] ?? '')) ?: $nameEn;
    $categoryId = (int)($_POST['category_id'] ?? $product['category_id']);
    $price = (float)($_POST['price'] ?? $product['price']);
    $stock = max(0, (int)($_POST['stock'] ?? 0));
    $descEn = trim((string)($_POST['description_en'] ?? ''));
    $descAr = trim((string)($_POST['description_ar'] ?? ''));
    $featured = !empty($_POST['is_featured']) ? 1 : 0;

    try {
        $uploaded = handleProductImageUpload($_FILES['image'] ?? []);
        $imageUrl = $uploaded ?: $product['image_url'];
        $upd = $pdo->prepare('UPDATE products SET category_id = ?, name_en = ?, name_ar = ?, description_en = ?, description_ar = ?, price = ?, stock = ?, image_url = ?, is_featured = ? WHERE id = ?');
        $upd->execute([$categoryId, $nameEn, $nameAr, $descEn, $descAr, $price, $stock, $imageUrl, $featured, $id]);
        setFlash('success', 'Product updated.');
        redirect('admin/products.php');
    } catch (Throwable $ex) {
        $error = $ex->getMessage();
    }
}

$pageTitle = t('edit') . ' ' . t('products');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <div class="surface-card rounded-4 p-4">
        <h1 class="h4 fw-bold text-main mb-4">Edit: <?= e($product['name_en']) ?></h1>
        <?php if ($error): ?><div class="alert alert-danger small"><?= e($error) ?></div><?php endif; ?>
        <form method="post" enctype="multipart/form-data" class="row g-3">
          <?= csrfField() ?>
          <div class="col-md-6"><label class="form-label small fw-semibold text-light">Name (EN)</label><input type="text" name="name_en" class="form-control" value="<?= e($product['name_en']) ?>" required></div>
          <div class="col-md-6"><label class="form-label small fw-semibold text-light">Name (AR)</label><input type="text" name="name_ar" class="form-control" value="<?= e($product['name_ar']) ?>"></div>
          <div class="col-md-4"><label class="form-label small fw-semibold text-light">Price ($)</label><input type="number" step="0.01" name="price" class="form-control font-mono" value="<?= e((string)$product['price']) ?>" required></div>
          <div class="col-md-4"><label class="form-label small fw-semibold text-light">Stock</label><input type="number" name="stock" class="form-control font-mono" value="<?= (int)$product['stock'] ?>" required></div>
          <div class="col-md-4"><label class="form-label small fw-semibold text-light">Category</label><select name="category_id" class="form-select"><?php foreach ($categories as $c): ?><option value="<?= (int)$c['id'] ?>" <?= (int)$product['category_id'] === (int)$c['id'] ? 'selected' : '' ?>><?= e($c['name_en']) ?></option><?php endforeach; ?></select></div>
          <div class="col-12"><label class="form-label small fw-semibold text-light">Replace Image</label><input type="file" name="image" class="form-control" accept="image/jpeg,image/png,image/webp"></div>
          <div class="col-md-6"><label class="form-label small fw-semibold text-light">Description (EN)</label><textarea name="description_en" rows="3" class="form-control"><?= e($product['description_en']) ?></textarea></div>
          <div class="col-md-6"><label class="form-label small fw-semibold text-light">Description (AR)</label><textarea name="description_ar" rows="3" class="form-control"><?= e($product['description_ar']) ?></textarea></div>
          <div class="col-12"><div class="form-check"><input type="checkbox" name="is_featured" id="feat" class="form-check-input" <?= (int)$product['is_featured'] === 1 ? 'checked' : '' ?>><label for="feat" class="form-check-label small text-light">Featured Product</label></div></div>
          <div class="col-12"><button type="submit" class="btn btn-accent"><?= e(t('save_changes')) ?></button></div>
        </form>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
