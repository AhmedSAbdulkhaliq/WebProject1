<?php
declare(strict_types=1);
$currentPage = basename($_SERVER['PHP_SELF']);
$isAdminNav = !empty($isAdminLayout);
?>
<aside class="dashboard-sidebar <?= $isAdminNav ? 'sidebar-navy' : '' ?> rounded-4 p-3">
  <div class="d-flex justify-content-between align-items-center d-lg-block mb-lg-3 pb-lg-2 border-bottom border-secondary border-opacity-25">
    <div>
      <small class="text-uppercase text-emerald fw-semibold d-block"><?= e($isAdminNav ? t('admin') : t('account')) ?></small>
      <strong class="fs-6 text-main"><?= e(t('dashboard')) ?></strong>
    </div>
    <button class="btn btn-sm btn-outline-light d-lg-none" type="button" data-bs-toggle="collapse" data-bs-target="#sidebarLinks">
      <i class="bi bi-list"></i>
    </button>
  </div>
  <div class="collapse d-lg-block mt-2 mt-lg-0" id="sidebarLinks">
    <nav class="nav flex-column gap-1">
      <?php if ($isAdminNav): ?>
        <a class="nav-link <?= $currentPage === 'dashboard.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/dashboard.php"><i class="bi bi-speedometer2 me-2"></i><?= e(t('dashboard')) ?></a>
        <a class="nav-link <?= in_array($currentPage, ['products.php', 'add_product.php', 'edit_product.php'], true) ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/products.php"><i class="bi bi-box-seam me-2"></i><?= e(t('products')) ?></a>
        <a class="nav-link <?= $currentPage === 'categories.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/categories.php"><i class="bi bi-tags me-2"></i><?= e(t('categories')) ?></a>
        <a class="nav-link <?= $currentPage === 'orders.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/orders.php"><i class="bi bi-receipt me-2"></i><?= e(t('orders')) ?></a>
        <a class="nav-link <?= $currentPage === 'users.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/users.php"><i class="bi bi-people me-2"></i><?= e(t('users')) ?></a>
        <a class="nav-link <?= $currentPage === 'settings.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/settings.php"><i class="bi bi-gear me-2"></i><?= e(t('settings')) ?></a>
      <?php else: ?>
        <a class="nav-link <?= $currentPage === 'dashboard.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/user/dashboard.php"><i class="bi bi-grid me-2"></i><?= e(t('dashboard')) ?></a>
        <a class="nav-link <?= $currentPage === 'orders.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/user/orders.php"><i class="bi bi-box me-2"></i><?= e(t('orders')) ?></a>
        <a class="nav-link <?= $currentPage === 'wishlist.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/user/wishlist.php"><i class="bi bi-heart me-2"></i><?= e(t('wishlist')) ?></a>
        <a class="nav-link <?= $currentPage === 'profile.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/user/profile.php"><i class="bi bi-person me-2"></i><?= e(t('profile')) ?></a>
        <a class="nav-link" href="<?= BASE_URL ?>/cart.php"><i class="bi bi-bag me-2"></i><?= e(t('shopping_bag')) ?></a>
      <?php endif; ?>
    </nav>
  </div>
</aside>
