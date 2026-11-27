<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

if (!function_exists('statusBadgeClass')) {
    function statusBadgeClass(string $status): string
    {
        return match (strtolower($status)) {
            'completed', 'delivered', 'paid' => 'badge-success',
            'pending', 'processing' => 'badge-warning',
            'cancelled', 'canceled', 'failed', 'refunded' => 'badge-danger',
            'shipped' => 'badge-info',
            default => 'badge-secondary',
        };
    }
}

$pdo = getPDO();
$user = requireLogin($pdo);
$isCustomerLayout = true;

$stmt = $pdo->prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC');
$stmt->execute([$user['id']]);
$orders = $stmt->fetchAll();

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
        <span class="sub"><?= e(t('cod_title')) ?></span>
      </div>
      <div class="dash-topbar-actions">
        <a href="<?= BASE_URL ?>/shop.php" class="btn btn-sm btn-ghost"><?= e(t('shop')) ?></a>
      </div>
    </div>

    <div class="dash-content">
      <div class="panel">
        <div class="panel-head">
          <h3><?= e(t('orders')) ?></h3>
        </div>
        <div class="panel-body <?= empty($orders) ? '' : 'flush' ?>">
          <?php if (empty($orders)): ?>
            <p class="text-muted-custom small mb-0"><?= e(t('no_orders_yet')) ?></p>
          <?php else: ?>
            <div class="table-wrap">
              <table class="table-nova table-responsive-stack">
                <thead>
                  <tr>
                    <th><?= e(t('order_ref')) ?></th>
                    <th><?= e(t('date_label')) ?></th>
                    <th><?= e(t('address')) ?></th>
                    <th><?= e(t('status_label')) ?></th>
                    <th class="text-end"><?= e(t('total')) ?></th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($orders as $order): ?>
                    <tr>
                      <td data-label="<?= e(t('order_ref')) ?>" class="font-mono"><strong><?= e($order['order_number']) ?></strong></td>
                      <td data-label="<?= e(t('date_label')) ?>" class="font-mono"><?= e(substr($order['created_at'], 0, 10)) ?></td>
                      <td data-label="<?= e(t('address')) ?>"><?= e($order['shipping_address']) ?>, <?= e($order['shipping_city']) ?></td>
                      <td data-label="<?= e(t('status_label')) ?>"><span class="badge-nova badge-soft <?= statusBadgeClass((string)$order['status']) ?>"><?= e(t('status_' . $order['status'])) ?></span></td>
                      <td data-label="<?= e(t('total')) ?>" class="text-end font-mono text-emerald">$<?= number_format((float)$order['total'], 2) ?></td>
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
