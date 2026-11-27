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
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('orders')) ?></h1>
        <span class="sub font-mono"><?= count($orders) ?></span>
      </div>
    </div>

    <div class="dash-content">
      <div class="panel">
        <div class="panel-head"><h3><?= e(t('orders')) ?></h3></div>
        <div class="panel-body <?= empty($orders) ? '' : 'flush' ?>">
          <?php if (empty($orders)): ?>
            <p class="small text-muted-custom mb-0"><?= e(t('no_orders_yet')) ?></p>
          <?php else: ?>
            <div class="table-wrap">
              <table class="table-nova table-responsive-stack">
                <thead>
                  <tr>
                    <th><?= e(t('order_ref')) ?></th>
                    <th><?= e(t('customer_label')) ?></th>
                    <th><?= e(t('city_label')) ?></th>
                    <th class="text-end"><?= e(t('total')) ?></th>
                    <th><?= e(t('status_label')) ?></th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($orders as $o): ?>
                    <tr>
                      <td data-label="<?= e(t('order_ref')) ?>" class="font-mono"><strong><?= e($o['order_number']) ?></strong></td>
                      <td data-label="<?= e(t('customer_label')) ?>"><?= e($o['customer_name']) ?></td>
                      <td data-label="<?= e(t('city_label')) ?>"><?= e($o['shipping_city']) ?></td>
                      <td data-label="<?= e(t('total')) ?>" class="text-end font-mono text-emerald">$<?= number_format((float)$o['total'], 2) ?></td>
                      <td data-label="<?= e(t('status_label')) ?>">
                        <form method="post" class="d-flex align-items-center gap-2">
                          <?= csrfField() ?>
                          <input type="hidden" name="order_id" value="<?= (int)$o['id'] ?>">
                          <select name="status" class="form-select" style="padding:.4rem 2.2rem .4rem .8rem;font-size:var(--fs-xs);">
                            <?php foreach (['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as $st): ?>
                              <option value="<?= $st ?>" <?= $o['status'] === $st ? 'selected' : '' ?>><?= e(t('status_' . $st)) ?></option>
                            <?php endforeach; ?>
                          </select>
                          <button type="submit" class="btn btn-sm btn-primary">Save</button>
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
