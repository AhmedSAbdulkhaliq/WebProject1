<?php
declare(strict_types=1);
$currentPage = basename($_SERVER['PHP_SELF']);
$isAdminNav = !empty($isAdminLayout);
?>
<div class="dash-backdrop" id="dashBackdrop"></div>
<aside class="dash-sidebar" id="dashSidebar">
  <a href="<?= BASE_URL ?>/index.php" class="dash-brand">
    <span class="brand-mark" style="width:32px;height:32px;font-size:.9rem;"><i class="bi bi-hexagon-fill"></i></span>
    <span><?= e(t('brand')) ?><span class="accent">.</span></span>
  </a>

  <nav class="dash-nav" aria-label="Dashboard navigation">
    <span class="dash-nav-label"><?= e($isAdminNav ? t('admin') : t('account')) ?></span>
    <?php if ($isAdminNav): ?>
      <a class="<?= $currentPage === 'dashboard.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/dashboard.php"><i class="bi bi-speedometer2"></i><span><?= e(t('dashboard')) ?></span></a>
      <a class="<?= in_array($currentPage, ['products.php', 'add_product.php', 'edit_product.php'], true) ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/products.php"><i class="bi bi-box-seam"></i><span><?= e(t('products')) ?></span></a>
      <a class="<?= $currentPage === 'categories.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/categories.php"><i class="bi bi-tags"></i><span><?= e(t('categories')) ?></span></a>
      <a class="<?= $currentPage === 'orders.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/orders.php"><i class="bi bi-receipt"></i><span><?= e(t('orders')) ?></span></a>
      <a class="<?= $currentPage === 'users.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/users.php"><i class="bi bi-people"></i><span><?= e(t('users')) ?></span></a>
      <a class="<?= $currentPage === 'settings.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/admin/settings.php"><i class="bi bi-gear"></i><span><?= e(t('settings')) ?></span></a>
    <?php else: ?>
      <a class="<?= $currentPage === 'dashboard.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/user/dashboard.php"><i class="bi bi-grid"></i><span><?= e(t('dashboard')) ?></span></a>
      <a class="<?= $currentPage === 'orders.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/user/orders.php"><i class="bi bi-box"></i><span><?= e(t('orders')) ?></span></a>
      <a class="<?= $currentPage === 'profile.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/user/profile.php"><i class="bi bi-person"></i><span><?= e(t('profile')) ?></span></a>
      <a href="<?= BASE_URL ?>/cart.php"><i class="bi bi-bag"></i><span><?= e(t('shopping_bag')) ?></span><span class="nav-badge font-mono"><?= getCartCount() ?></span></a>
    <?php endif; ?>
  </nav>

  <div class="dash-sidebar-foot">
    <a href="<?= BASE_URL ?>/shop.php" class="btn btn-sm btn-ghost w-100 mb-2"><i class="bi bi-shop"></i><?= e(t('storefront_link')) ?></a>
    <a href="<?= BASE_URL ?>/auth/logout.php" class="btn btn-sm btn-outline-danger w-100"><i class="bi bi-box-arrow-right"></i><?= e(t('logout')) ?></a>
  </div>
</aside>
