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

$products = $pdo->query('SELECT p.*, c.name_en AS cat_en FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id DESC')->fetchAll();

$pageTitle = t('products');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h1 class="h3 fw-bold text-main mb-0"><?= e(t('products')) ?></h1>
        <a href="<?= BASE_URL ?>/admin/add_product.php" class="btn btn-accent"><?= e(t('add_product')) ?></a>
      </div>
      <div class="surface-card rounded-4 p-4 table-responsive">
        <table class="table align-middle table-responsive-stack mb-0">
          <thead><tr class="small text-muted-custom"><th>Product</th><th>SKU</th><th>Category</th><th class="text-end">Price</th><th class="text-end">Stock</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <?php foreach ($products as $p): ?>
              <tr>
                <td data-label="Product" class="fw-semibold text-main"><?= e(localizedField($p, 'name')) ?></td>
                <td data-label="SKU" class="font-mono small text-muted-custom"><?= e($p['sku']) ?></td>
                <td data-label="Category" class="small text-light"><?= e($p['cat_en']) ?></td>
                <td data-label="Price" class="text-end font-mono text-emerald">$<?= number_format((float)$p['price'], 2) ?></td>
                <td data-label="Stock" class="text-end font-mono text-main"><?= (int)$p['stock'] ?></td>
                <td data-label="Actions" class="text-end">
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
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
