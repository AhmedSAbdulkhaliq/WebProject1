<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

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
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <div class="surface-card rounded-4 p-4">
        <h1 class="h4 fw-bold text-main mb-4"><?= e(t('orders')) ?></h1>
        <?php if (empty($orders)): ?>
          <p class="small text-muted-custom mb-0">No orders found.</p>
        <?php else: ?>
          <?php foreach ($orders as $order): ?>
            <div class="surface-secondary border rounded-3 p-3 mb-3">
              <div class="d-flex flex-wrap justify-content-between gap-2 mb-2">
                <strong class="font-mono text-main"><?= e($order['order_number']) ?></strong>
                <span class="small text-muted-custom font-mono"><?= e(substr($order['created_at'], 0, 10)) ?></span>
                <span class="small fw-semibold text-accent"><?= e(t('status_' . $order['status'])) ?></span>
                <strong class="font-mono text-emerald">$<?= number_format((float)$order['total'], 2) ?></strong>
              </div>
              <div class="small text-muted-custom"><?= e($order['shipping_address']) ?>, <?= e($order['shipping_city']) ?></div>
            </div>
          <?php endforeach; ?>
        <?php endif; ?>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
