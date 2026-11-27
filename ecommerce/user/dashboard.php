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


$recentStmt = $pdo->prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 5');
$recentStmt->execute([$user['id']]);
$recentOrders = $recentStmt->fetchAll();

$pageTitle = t('dashboard');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e($user['full_name']) ?></h1>
        <span class="sub"><?= e(t('dashboard')) ?></span>
      </div>
      <div class="dash-topbar-actions">
        <a href="<?= BASE_URL ?>/shop.php" class="btn btn-sm btn-primary"><?= e(t('shop')) ?></a>
      </div>
    </div>

    <div class="dash-content">
      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-icon"><i class="bi bi-box"></i></div>
          <div class="stat-label"><?= e(t('orders')) ?></div>
          <div class="stat-value font-mono"><?= $orderCount ?></div>
        </div>
        
        <div class="stat-card emerald">
          <div class="stat-icon"><i class="bi bi-bag"></i></div>
          <div class="stat-label"><?= e(t('shopping_bag')) ?></div>
          <div class="stat-value font-mono"><?= getCartCount() ?></div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <h3><?= e(t('recent_orders')) ?></h3>
            <p><?= e(t('cod_title')) ?></p>
          </div>
          <a href="<?= BASE_URL ?>/user/orders.php" class="btn btn-sm btn-ghost"><?= e(t('orders')) ?></a>
        </div>
        <div class="panel-body <?= empty($recentOrders) ? '' : 'flush' ?>">
          <?php if (empty($recentOrders)): ?>
            <p class="text-muted-custom small mb-0"><?= e(t('no_orders_yet')) ?></p>
          <?php else: ?>
            <div class="table-wrap">
              <table class="table-nova table-responsive-stack">
                <thead>
                  <tr>
                    <th><?= e(t('order_ref')) ?></th>
                    <th><?= e(t('date_label')) ?></th>
                    <th><?= e(t('status_label')) ?></th>
                    <th class="text-end"><?= e(t('total')) ?></th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($recentOrders as $o): ?>
                    <tr>
                      <td data-label="<?= e(t('order_ref')) ?>" class="font-mono"><strong><?= e($o['order_number']) ?></strong></td>
                      <td data-label="<?= e(t('date_label')) ?>" class="font-mono"><?= e(substr($o['created_at'], 0, 10)) ?></td>
                      <td data-label="<?= e(t('status_label')) ?>"><span class="badge-nova badge-soft <?php
                        $status = (string)$o['status'];
                        echo match ($status) {
                            'pending' => 'badge-soft-amber',
                            'processing', 'shipped' => 'badge-soft-blue',
                            'delivered', 'completed' => 'badge-soft-emerald',
                            'cancelled', 'refunded' => 'badge-soft-rose',
                            default => 'badge-soft-gray',
                        };
                      ?>"><?= e(t('status_' . $o['status'])) ?></span></td>
                      <td data-label="<?= e(t('total')) ?>" class="text-end font-mono text-emerald">$<?= number_format((float)$o['total'], 2) ?></td>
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
