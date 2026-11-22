<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
requireAdmin($pdo);
$isAdminLayout = true;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $stmt = $pdo->prepare('UPDATE settings SET store_name_en = ?, store_name_ar = ?, support_email = ?, support_phone = ?, free_shipping_threshold = ?, flat_shipping_fee = ?, low_stock_threshold = ? WHERE id = 1');
    $stmt->execute([
        trim((string)$_POST['store_name_en']),
        trim((string)$_POST['store_name_ar']),
        trim((string)$_POST['support_email']),
        trim((string)$_POST['support_phone']),
        max(0, (float)$_POST['free_shipping_threshold']),
        max(0, (float)$_POST['flat_shipping_fee']),
        max(1, (int)$_POST['low_stock_threshold']),
    ]);
    setFlash('success', 'Store settings updated.');
    redirect('admin/settings.php');
}

$settings = getStoreSettings($pdo);
$pageTitle = t('settings');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <form method="post" class="surface-card rounded-4 p-4 row g-3">
        <?= csrfField() ?>
        <h1 class="h4 fw-bold text-main mb-2"><?= e(t('settings')) ?></h1>
        <div class="col-md-6"><label class="form-label small fw-semibold text-light">Store Name (EN)</label><input type="text" name="store_name_en" class="form-control" value="<?= e($settings['store_name_en']) ?>"></div>
        <div class="col-md-6"><label class="form-label small fw-semibold text-light">Store Name (AR)</label><input type="text" name="store_name_ar" class="form-control" value="<?= e($settings['store_name_ar']) ?>"></div>
        <div class="col-md-6"><label class="form-label small fw-semibold text-light">Support Email</label><input type="email" name="support_email" class="form-control" value="<?= e($settings['support_email']) ?>"></div>
        <div class="col-md-6"><label class="form-label small fw-semibold text-light">Support Phone</label><input type="text" name="support_phone" class="form-control" value="<?= e($settings['support_phone']) ?>"></div>
        <div class="col-md-4"><label class="form-label small fw-semibold text-light">Free Shipping Threshold ($)</label><input type="number" step="0.01" name="free_shipping_threshold" class="form-control font-mono" value="<?= e((string)$settings['free_shipping_threshold']) ?>"></div>
        <div class="col-md-4"><label class="form-label small fw-semibold text-light">Flat Shipping Fee ($)</label><input type="number" step="0.01" name="flat_shipping_fee" class="form-control font-mono" value="<?= e((string)$settings['flat_shipping_fee']) ?>"></div>
        <div class="col-md-4"><label class="form-label small fw-semibold text-light">Low Stock Threshold</label><input type="number" name="low_stock_threshold" class="form-control font-mono" value="<?= (int)$settings['low_stock_threshold'] ?>"></div>
        <div class="col-12"><button type="submit" class="btn btn-accent"><?= e(t('save_changes')) ?></button></div>
      </form>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
