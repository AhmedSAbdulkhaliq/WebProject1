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
    $stmt = $pdo->prepare('UPDATE settings SET  support_email = ?, support_phone = ?,flat_shipping_fee = ?, low_stock_threshold = ? WHERE id = 1');
    $stmt->execute([
        trim((string)$_POST['support_email']),
        trim((string)$_POST['support_phone']),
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
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('settings')) ?></h1>
        <span class="sub"><?= e($settings['store_name_en']) ?></span>
      </div>
    </div>

    <div class="dash-content">
      <div class="panel">
        <div class="panel-head"><h3><?= e(t('settings')) ?></h3></div>
        <div class="panel-body">
          <form method="post" class="row g-3">
            <?= csrfField() ?>
           
            <div class="col-md-6"><label class="form-label">Support Email</label><input type="email" name="support_email" class="form-control" value="<?= e($settings['support_email']) ?>"></div>
            <div class="col-md-6"><label class="form-label">Support Phone</label><input type="text" name="support_phone" class="form-control" value="<?= e($settings['support_phone']) ?>"></div>
            <div class="col-md-4"><label class="form-label">Flat Shipping Fee ($)</label><input type="number" step="0.01" name="flat_shipping_fee" class="form-control font-mono" value="<?= e((string)$settings['flat_shipping_fee']) ?>"></div>
            <div class="col-md-4"><label class="form-label">Low Stock Threshold</label><input type="number" name="low_stock_threshold" class="form-control font-mono" value="<?= (int)$settings['low_stock_threshold'] ?>"></div>
            <div class="col-12"><button type="submit" class="btn btn-primary"><?= e(t('save_changes')) ?></button></div>
          </form>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
