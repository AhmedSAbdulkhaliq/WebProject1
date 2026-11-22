<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
requireAdmin($pdo);
$isAdminLayout = true;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['order_id'], $_POST['status'])) {
    verifyCsrfOrFail();
    $allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    $status = (string)$_POST['status'];
    if (in_array($status, $allowed, true)) {
        $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute([$status, (int)$_POST['order_id']]);
        setFlash('success', 'Order status updated.');
    }
    redirect('admin/orders.php');
}

$orders = $pdo->query('SELECT * FROM orders ORDER BY created_at DESC')->fetchAll();
$pageTitle = t('orders');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <div class="surface-card rounded-4 p-4 table-responsive">
        <h1 class="h4 fw-bold text-main mb-4"><?= e(t('orders')) ?></h1>
        <table class="table align-middle table-responsive-stack mb-0">
          <thead><tr class="small text-muted-custom"><th>Order</th><th>Customer</th><th>City</th><th class="text-end">Total</th><th>Status</th></tr></thead>
          <tbody>
            <?php foreach ($orders as $o): ?>
              <tr>
                <td data-label="Order" class="font-mono fw-semibold text-main"><?= e($o['order_number']) ?></td>
                <td data-label="Customer" class="text-light"><?= e($o['customer_name']) ?></td>
                <td data-label="City" class="text-muted-custom"><?= e($o['shipping_city']) ?></td>
                <td data-label="Total" class="text-end font-mono text-emerald">$<?= number_format((float)$o['total'], 2) ?></td>
                <td data-label="Status">
                  <form method="post" class="d-flex gap-1">
                    <?= csrfField() ?>
                    <input type="hidden" name="order_id" value="<?= (int)$o['id'] ?>">
                    <select name="status" class="form-select form-select-sm">
                      <?php foreach (['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as $st): ?>
                        <option value="<?= $st ?>" <?= $o['status'] === $st ? 'selected' : '' ?>><?= e(t('status_' . $st)) ?></option>
                      <?php endforeach; ?>
                    </select>
                    <button type="submit" class="btn btn-sm btn-accent">Save</button>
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
