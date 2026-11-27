<?php
declare(strict_types=1);
global $pdo;
$authUser = currentUser($pdo);
$cartCount = getCartCount();
$activeNavPage = basename($_SERVER['PHP_SELF']);
?>
<header class="site-header" id="siteHeader">
  <div class="container-nova nav-inner">
    <a class="brand" href="<?= BASE_URL ?>/index.php">
      <span class="brand-mark"><i class="bi bi-hexagon-fill"></i></span>
      <span><?= e(t('brand')) ?><span class="accent">.</span></span>
    </a>

    <nav class="nav-links" aria-label="Primary">
      <a class="<?= $activeNavPage === 'index.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/index.php"><?= e(t('home')) ?></a>
      <a class="<?= in_array($activeNavPage, ['shop.php', 'product.php'], true) ? 'active' : '' ?>" href="<?= BASE_URL ?>/shop.php"><?= e(t('shop')) ?></a>
      <a class="<?= $activeNavPage === 'contact.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/contact.php"><?= e(t('contact')) ?></a>
    </nav>

    <form action="<?= BASE_URL ?>/shop.php" method="get" class="nav-search" role="search">
      <i class="bi bi-search"></i>
      <input type="search" name="q" value="<?= e((string)($_GET['q'] ?? '')) ?>" placeholder="<?= e(t('search_placeholder')) ?>" aria-label="<?= e(t('search_placeholder')) ?>">
    </form>

    <div class="nav-actions">
      <div class="lang-switch" aria-label="Language switcher">
        <a href="<?= e(langUrl('en')) ?>" class="<?= CURRENT_LANG === 'en' ? 'active' : '' ?>">EN</a>
        <a href="<?= e(langUrl('ar')) ?>" class="<?= CURRENT_LANG === 'ar' ? 'active' : '' ?>">AR</a>
      </div>

      <a href="<?= BASE_URL ?>/cart.php" class="nav-icon-btn" aria-label="<?= e(t('shopping_bag')) ?>">
        <i class="bi bi-bag"></i>
        <span class="nav-count font-mono"><?= $cartCount ?></span>
      </a>

      <?php if ($authUser): ?>
        <a href="<?= BASE_URL ?>/<?= $authUser['role'] === 'admin' ? 'admin/dashboard.php' : 'user/dashboard.php' ?>" class="btn btn-sm btn-ghost d-none d-md-inline-flex">
          <i class="bi bi-person-circle"></i>
          <span><?= e($authUser['role'] === 'admin' ? t('admin') : t('account')) ?></span>
        </a>
        <a href="<?= BASE_URL ?>/auth/logout.php" class="nav-icon-btn d-none d-md-grid" title="<?= e(t('logout')) ?>" aria-label="<?= e(t('logout')) ?>">
          <i class="bi bi-box-arrow-right"></i>
        </a>
      <?php else: ?>
        <a href="<?= BASE_URL ?>/auth/login.php" class="btn btn-sm btn-ghost d-none d-md-inline-flex"><?= e(t('login')) ?></a>
        <a href="<?= BASE_URL ?>/auth/signup.php" class="btn btn-sm btn-primary d-none d-lg-inline-flex"><?= e(t('signup')) ?></a>
      <?php endif; ?>

      <button type="button" class="nav-toggle" id="navToggle" aria-label="Toggle navigation">
        <i class="bi bi-list"></i>
      </button>
    </div>
  </div>
</header>

<div class="mobile-nav" id="mobileNav" aria-hidden="true">
  <div class="mobile-nav-backdrop" id="navBackdrop"></div>
  <div class="mobile-nav-panel">
    <div class="d-flex justify-between align-center mb-3 pb-3" style="border-bottom: 1px solid var(--border); display:flex; justify-content:space-between; align-items:center;">
      <span class="brand"><span class="brand-mark"><i class="bi bi-hexagon-fill"></i></span><span><?= e(t('brand')) ?><span class="accent">.</span></span></span>
      <button type="button" class="nav-icon-btn" id="navClose" aria-label="Close navigation"><i class="bi bi-x-lg"></i></button>
    </div>
    <form action="<?= BASE_URL ?>/shop.php" method="get" class="mb-3">
      <input type="search" name="q" class="form-control" placeholder="<?= e(t('search_placeholder')) ?>">
    </form>
    <a class="<?= $activeNavPage === 'index.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/index.php"><i class="bi bi-house"></i><?= e(t('home')) ?></a>
    <a class="<?= in_array($activeNavPage, ['shop.php', 'product.php'], true) ? 'active' : '' ?>" href="<?= BASE_URL ?>/shop.php"><i class="bi bi-grid"></i><?= e(t('shop')) ?></a>
    <a class="<?= $activeNavPage === 'cart.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/cart.php"><i class="bi bi-bag"></i><?= e(t('shopping_bag')) ?> (<?= $cartCount ?>)</a>
    <a class="<?= $activeNavPage === 'contact.php' ? 'active' : '' ?>" href="<?= BASE_URL ?>/contact.php"><i class="bi bi-envelope"></i><?= e(t('contact')) ?></a>
    <div class="my-2" style="height:1px;background:var(--border);"></div>
    <?php if ($authUser): ?>
      <a href="<?= BASE_URL ?>/<?= $authUser['role'] === 'admin' ? 'admin/dashboard.php' : 'user/dashboard.php' ?>"><i class="bi bi-speedometer2"></i><?= e($authUser['role'] === 'admin' ? t('admin') : t('account')) ?></a>
      <a href="<?= BASE_URL ?>/auth/logout.php"><i class="bi bi-box-arrow-right"></i><?= e(t('logout')) ?></a>
    <?php else: ?>
      <a href="<?= BASE_URL ?>/auth/login.php"><i class="bi bi-box-arrow-in-right"></i><?= e(t('login')) ?></a>
      <a href="<?= BASE_URL ?>/auth/signup.php"><i class="bi bi-person-plus"></i><?= e(t('signup')) ?></a>
    <?php endif; ?>
  </div>
</div>

<div class="flash-stack" aria-live="polite">
  <?php foreach (getFlashes() as $flash): ?>
    <?php $ftype = $flash['type'] === 'danger' ? 'danger' : ($flash['type'] === 'warning' ? 'warning' : ($flash['type'] === 'info' ? 'info' : 'success')); ?>
    <div class="flash <?= $ftype ?>" role="alert">
      <i class="bi bi-<?= $ftype === 'danger' ? 'exclamation-triangle-fill' : ($ftype === 'info' ? 'info-circle-fill' : 'check-circle-fill') ?>"></i>
      <span><?= e($flash['message']) ?></span>
      <button type="button" class="flash-close" aria-label="Close">&times;</button>
    </div>
  <?php endforeach; ?>
</div>

<main class="flex-grow-1 page-fade">
