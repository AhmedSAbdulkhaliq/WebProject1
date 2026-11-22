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
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <div class="surface-secondary border rounded-4 px-4 py-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <small class="text-muted-custom d-block"><?= e(t('admin')) ?></small>
          <strong class="text-main"><?= e(t('dashboard')) ?></strong>
        </div>
        <span class="font-mono small text-emerald"><?= $totalProducts ?> SKU · <?= $totalOrders ?> Orders</span>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-xl-3"><div class="kpi-card"><small class="text-muted-custom"><?= e(t('total_sales')) ?></small><div class="h4 font-mono fw-bold text-emerald mt-1 mb-0">$<?= number_format($totalSales, 2) ?></div></div></div>
        <div class="col-sm-6 col-xl-3"><div class="kpi-card"><small class="text-muted-custom"><?= e(t('total_orders')) ?></small><div class="h4 font-mono fw-bold text-main mt-1 mb-0"><?= $totalOrders ?></div></div></div>
        <div class="col-sm-6 col-xl-3"><div class="kpi-card"><small class="text-muted-custom"><?= e(t('total_products')) ?></small><div class="h4 font-mono fw-bold text-accent mt-1 mb-0"><?= $totalProducts ?></div></div></div>
        <div class="col-sm-6 col-xl-3"><div class="kpi-card"><small class="text-muted-custom"><?= e(t('total_users')) ?></small><div class="h4 font-mono fw-bold text-main mt-1 mb-0"><?= $totalUsers ?></div></div></div>
      </div>

      <div class="row g-4 mb-4">
        <div class="col-lg-7">
          <div class="surface-card rounded-4 p-4 h-100">
            <h2 class="h5 fw-bold text-main mb-3">Revenue Analytics</h2>
            <?php if (empty($monthlyRevenue)): ?>
              <p class="small text-muted-custom mb-0">No sales recorded yet.</p>
            <?php else: ?>
              <?php $maxRev = max(1.0, max(array_map(fn($r) => (float)$r['revenue'], $monthlyRevenue))); ?>
              <div class="d-flex align-items-end gap-3" style="height:180px;">
                <?php foreach ($monthlyRevenue as $row): $pct = max(12, round(((float)$row['revenue'] / $maxRev) * 100)); ?>
                  <div class="flex-fill text-center d-flex flex-column justify-content-end h-100">
                    <small class="font-mono text-muted-custom mb-1">$<?= number_format((float)$row['revenue'], 0) ?></small>
                    <div class="revenue-bar rounded-top mx-auto" style="width:36px;height:<?= $pct ?>%;"></div>
                    <small class="font-mono text-muted-custom mt-1"><?= e($row['ym']) ?></small>
                  </div>
                <?php endforeach; ?>
              </div>
            <?php endif; ?>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="surface-card rounded-4 p-4 h-100">
            <h2 class="h5 fw-bold text-main mb-3"><?= e(t('low_stock_alerts')) ?></h2>
            <?php foreach ($lowStockProducts as $lp): ?>
              <div class="d-flex justify-content-between py-2 border-bottom border-secondary border-opacity-25 small">
                <span class="text-light"><?= e(localizedField($lp, 'name')) ?></span>
                <strong class="font-mono text-warning"><?= (int)$lp['stock'] ?> left</strong>
              </div>
            <?php endforeach; ?>
          </div>
        </div>
      </div>

      <div class="surface-card rounded-4 p-4">
        <h2 class="h5 fw-bold text-main mb-3"><?= e(t('recent_orders')) ?></h2>
        <div class="table-responsive">
          <table class="table align-middle mb-0">
            <thead><tr class="small text-muted-custom"><th>Order</th><th>Customer</th><th>Status</th><th class="text-end">Total</th></tr></thead>
            <tbody>
              <?php foreach ($recentOrders as $o): ?>
                <tr>
                  <td class="font-mono fw-semibold text-main"><?= e($o['order_number']) ?></td>
                  <td class="text-light"><?= e($o['customer_name']) ?></td>
                  <td class="text-accent fw-medium"><?= e(t('status_' . $o['status'])) ?></td>
                  <td class="text-end font-mono fw-semibold text-emerald">$<?= number_format((float)$o['total'], 2) ?></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
