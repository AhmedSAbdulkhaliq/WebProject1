<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
requireAdmin($pdo);
$isAdminLayout = true;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['delete_id'])) {
    verifyCsrfOrFail();
    $delId = (int)$_POST['delete_id'];
    $pdo->prepare('DELETE FROM products WHERE id = ?')->execute([$delId]);
    setFlash('success', 'Product deleted.');
    redirect('admin/products.php');
}

$products = $pdo->query('SELECT p.*, c.name_en AS cat_en, c.name_ar AS cat_ar FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id DESC')->fetchAll();

$pageTitle = t('products');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('products')) ?></h1>
        <span class="sub font-mono"><?= count($products) ?> <?= e(t('items_count')) ?></span>
      </div>
      <div class="dash-topbar-actions">
        <a href="<?= BASE_URL ?>/admin/add_product.php" class="btn btn-sm btn-primary"><i class="bi bi-plus-lg"></i><span><?= e(t('add_product')) ?></span></a>
      </div>
    </div>

    <div class="dash-content">
      <div class="panel">
        <div class="panel-head">
          <h3><?= e(t('products')) ?></h3>
        </div>
        <div class="panel-body <?= empty($products) ? '' : 'flush' ?>">
          <?php if (empty($products)): ?>
            <p class="small text-muted-custom mb-0"><?= e(t('no_products_found')) ?></p>
          <?php else: ?>
            <div class="table-wrap">
              <table class="table-nova table-responsive-stack">
                <thead>
                  <tr>
                    <th><?= e(t('product_label')) ?></th>
                    <th>SKU</th>
                    <th><?= e(t('categories')) ?></th>
                    <th class="text-end"><?= e(t('price_label')) ?></th>
                    <th class="text-end">Stock</th>
                    <th class="text-end"><?= e(t('actions_label')) ?></th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($products as $p): ?>
                    <tr>
                      <td data-label="<?= e(t('product_label')) ?>"><strong><?= e(localizedField($p, 'name')) ?></strong></td>
                      <td data-label="SKU" class="font-mono"><?= e($p['sku']) ?></td>
                      <td data-label="<?= e(t('categories')) ?>"><?= e(localizedField($p, 'cat')) ?></td>
                      <td data-label="<?= e(t('price_label')) ?>" class="text-end font-mono text-emerald">$<?= number_format((float)$p['price'], 2) ?></td>
                      <td data-label="Stock" class="text-end font-mono">
                        <span class="badge-nova badge-soft <?= (int)$p['stock'] <= 5 ? 'badge-warning' : 'badge-success' ?>"><?= (int)$p['stock'] ?></span>
                      </td>
                      <td data-label="<?= e(t('actions_label')) ?>" class="text-end">
                        <a href="<?= BASE_URL ?>/admin/edit_product.php?id=<?= (int)$p['id'] ?>" class="btn btn-sm btn-outline-primary"><?= e(t('edit')) ?></a>
                        <form method="post" class="d-inline">
                          <?= csrfField() ?>
                          <input type="hidden" name="delete_id" value="<?= (int)$p['id'] ?>">
                          <button type="submit" class="btn btn-sm btn-outline-danger" data-confirm="Delete this product permanently?"><?= e(t('delete')) ?></button>
                        </form>
                      </td>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>
            </div>
          <?php endif; ?>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
