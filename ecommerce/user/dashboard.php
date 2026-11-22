<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
$user = requireLogin($pdo);
$isCustomerLayout = true;

$orderCountStmt = $pdo->prepare('SELECT COUNT(*) FROM orders WHERE user_id = ?');
$orderCountStmt->execute([$user['id']]);
$orderCount = (int)$orderCountStmt->fetchColumn();

$wishCountStmt = $pdo->prepare('SELECT COUNT(*) FROM wishlist WHERE user_id = ?');
$wishCountStmt->execute([$user['id']]);
$wishCount = (int)$wishCountStmt->fetchColumn();

$recentStmt = $pdo->prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 5');
$recentStmt->execute([$user['id']]);
$recentOrders = $recentStmt->fetchAll();

$pageTitle = t('dashboard');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <h1 class="h3 fw-bold text-main mb-4"><?= e($user['full_name']) ?></h1>
      <div class="row g-3 mb-4">
        <div class="col-sm-4"><div class="kpi-card"><small class="text-muted-custom"><?= e(t('orders')) ?></small><div class="h3 font-mono fw-bold text-main mt-1 mb-0"><?= $orderCount ?></div></div></div>
        <div class="col-sm-4"><div class="kpi-card"><small class="text-muted-custom"><?= e(t('wishlist')) ?></small><div class="h3 font-mono fw-bold text-accent mt-1 mb-0"><?= $wishCount ?></div></div></div>
        <div class="col-sm-4"><div class="kpi-card"><small class="text-muted-custom"><?= e(t('shopping_bag')) ?></small><div class="h3 font-mono fw-bold text-emerald mt-1 mb-0"><?= getCartCount() ?></div></div></div>
      </div>
      <div class="surface-card rounded-4 p-4">
        <h2 class="h5 fw-bold text-main mb-3"><?= e(t('recent_orders')) ?></h2>
        <?php if (empty($recentOrders)): ?>
          <p class="small text-muted-custom mb-0">No orders placed yet.</p>
        <?php else: ?>
          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead><tr class="small text-muted-custom"><th>Order</th><th>Date</th><th>Status</th><th class="text-end">Total</th></tr></thead>
              <tbody>
                <?php foreach ($recentOrders as $o): ?>
                  <tr>
                    <td class="font-mono fw-semibold text-main"><?= e($o['order_number']) ?></td>
                    <td class="font-mono small text-muted-custom"><?= e(substr($o['created_at'], 0, 10)) ?></td>
                    <td class="text-accent fw-medium"><?= e(t('status_' . $o['status'])) ?></td>
                    <td class="text-end font-mono fw-semibold text-emerald">$<?= number_format((float)$o['total'], 2) ?></td>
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
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
