<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
$admin = requireAdmin($pdo);
$isAdminLayout = true;
$settings = getStoreSettings($pdo);

$totalSales = (float)$pdo->query('SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != "cancelled"')->fetchColumn();
$totalOrders = (int)$pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
$totalProducts = (int)$pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();
$totalUsers = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();

$lowStockStmt = $pdo->prepare('SELECT id, name_en, name_ar, stock FROM products WHERE stock <= ? ORDER BY stock ASC');
$lowStockStmt->execute([(int)$settings['low_stock_threshold']]);
$lowStockProducts = $lowStockStmt->fetchAll();

$recentOrders = $pdo->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 6')->fetchAll();
$monthlyRevenue = $pdo->query('SELECT DATE_FORMAT(created_at, "%Y-%m") AS ym, SUM(total) AS revenue FROM orders WHERE status != "cancelled" GROUP BY ym ORDER BY ym ASC LIMIT 6')->fetchAll();

$pageTitle = t('admin') . ' ' . t('dashboard');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('dashboard')) ?></h1>
        <span class="sub font-mono"><?= $totalProducts ?> SKU · <?= $totalOrders ?> <?= e(t('orders')) ?></span>
      </div>
      <div class="dash-topbar-actions">
        <a href="<?= BASE_URL ?>/admin/add_product.php" class="btn btn-sm btn-primary"><i class="bi bi-plus-lg"></i><span><?= e(t('add_product')) ?></span></a>
      </div>
    </div>

    <div class="dash-content">
      <div class="stat-grid">
        <div class="stat-card emerald">
          <div class="stat-icon"><i class="bi bi-currency-dollar"></i></div>
          <div class="stat-label"><?= e(t('total_sales')) ?></div>
          <div class="stat-value font-mono text-emerald">$<?= number_format($totalSales, 2) ?></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="bi bi-receipt"></i></div>
          <div class="stat-label"><?= e(t('total_orders')) ?></div>
          <div class="stat-value font-mono"><?= $totalOrders ?></div>
        </div>
        <div class="stat-card amber">
          <div class="stat-icon"><i class="bi bi-box-seam"></i></div>
          <div class="stat-label"><?= e(t('total_products')) ?></div>
          <div class="stat-value font-mono"><?= $totalProducts ?></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="bi bi-people"></i></div>
          <div class="stat-label"><?= e(t('total_users')) ?></div>
          <div class="stat-value font-mono"><?= $totalUsers ?></div>
        </div>
      </div>

      <div class="dash-grid-2">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>Revenue Analytics</h3>
              <p>Monthly non-cancelled revenue</p>
            </div>
          </div>
          <div class="panel-body">
            <?php if (empty($monthlyRevenue)): ?>
              <p class="small text-muted-custom mb-0">No sales recorded yet.</p>
            <?php else: ?>
              <?php $maxRev = max(1.0, max(array_map(fn($r) => (float)$r['revenue'], $monthlyRevenue))); ?>
              <div class="d-flex align-items-end gap-3" style="height:200px;">
                <?php foreach ($monthlyRevenue as $row): $pct = max(12, round(((float)$row['revenue'] / $maxRev) * 100)); ?>
                  <div class="flex-fill text-center d-flex flex-column justify-content-end h-100">
                    <small class="font-mono text-muted-custom mb-1">$<?= number_format((float)$row['revenue'], 0) ?></small>
                    <div class="revenue-bar rounded-top mx-auto" style="width:36px;height:<?= $pct ?>%;"></div>
                    <small class="font-mono text-dim mt-2"><?= e($row['ym']) ?></small>
                  </div>
                <?php endforeach; ?>
              </div>
            <?php endif; ?>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <h3><?= e(t('low_stock_alerts')) ?></h3>
          </div>
          <div class="panel-body">
            <?php if (empty($lowStockProducts)): ?>
              <span class="badge-nova badge-soft badge-success"><?= e(t('healthy_inventory')) ?></span>
            <?php else: ?>
              <?php foreach ($lowStockProducts as $lp): ?>
                <div class="d-flex justify-content-between align-items-center py-2" style="border-bottom:1px solid var(--border);">
                  <span class="small text-main"><?= e(localizedField($lp, 'name')) ?></span>
                  <span class="badge-nova badge-soft badge-warning font-mono"><?= (int)$lp['stock'] ?> left</span>
                </div>
              <?php endforeach; ?>
            <?php endif; ?>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3><?= e(t('recent_orders')) ?></h3>
          <a href="<?= BASE_URL ?>/admin/orders.php" class="btn btn-sm btn-ghost"><?= e(t('orders')) ?></a>
        </div>
        <div class="panel-body <?= empty($recentOrders) ? '' : 'flush' ?>">
          <?php if (empty($recentOrders)): ?>
            <p class="small text-muted-custom mb-0"><?= e(t('no_orders_yet')) ?></p>
          <?php else: ?>
            <div class="table-wrap">
              <table class="table-nova table-responsive-stack">
                <thead>
                  <tr>
                    <th><?= e(t('order_ref')) ?></th>
                    <th><?= e(t('customer_label')) ?></th>
                    <th><?= e(t('status_label')) ?></th>
                    <th class="text-end"><?= e(t('total')) ?></th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($recentOrders as $o): ?>
                    <?php
                      $statusClass = match ((string)$o['status']) {
                        'pending' => 'badge-warning',
                        'processing' => 'badge-info',
                        'shipped' => 'badge-primary',
                        'delivered', 'completed' => 'badge-success',
                        'cancelled', 'canceled' => 'badge-danger',
                        default => 'badge-secondary',
                      };
                    ?>
                    <tr>
                      <td data-label="<?= e(t('order_ref')) ?>" class="font-mono"><strong><?= e($o['order_number']) ?></strong></td>
                      <td data-label="<?= e(t('customer_label')) ?>"><?= e($o['customer_name']) ?></td>
                      <td data-label="<?= e(t('status_label')) ?>"><span class="badge-nova badge-soft <?= $statusClass ?>"><?= e(t('status_' . $o['status'])) ?></span></td>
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
