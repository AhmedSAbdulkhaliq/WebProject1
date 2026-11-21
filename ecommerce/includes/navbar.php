<?php
declare(strict_types=1);
$authUser = currentUser($pdo);
$cartCount = getCartCount();
$nextLang = CURRENT_LANG === 'en' ? 'ar' : 'en';
?>
<div class="utility-bar py-2 text-white small">
  <div class="container d-flex justify-content-between align-items-center gap-3">
    <span class="text-truncate opacity-75"><?= e(t('free_shipping_note')) ?></span>
    <div class="d-flex align-items-center gap-3 flex-shrink-0">
      <a href="<?= e(langUrl($nextLang)) ?>" class="text-white text-decoration-none fw-medium">
        <i class="bi bi-globe2 me-1"></i><?= e(t('switch_lang')) ?>
      </a>
      <?php if ($authUser): ?>
        <a href="<?= BASE_URL ?>/<?= $authUser['role'] === 'admin' ? 'admin/dashboard.php' : 'user/dashboard.php' ?>" class="text-emerald text-decoration-none fw-semibold">
          <?= e($authUser['role'] === 'admin' ? t('admin') : t('account')) ?>
        </a>
        <a href="<?= BASE_URL ?>/auth/logout.php" class="text-white-50 text-decoration-none"><?= e(t('logout')) ?></a>
      <?php else: ?>
        <a href="<?= BASE_URL ?>/auth/login.php" class="text-white text-decoration-none"><?= e(t('login')) ?></a>
        <a href="<?= BASE_URL ?>/auth/signup.php" class="text-emerald text-decoration-none fw-semibold"><?= e(t('signup')) ?></a>
      <?php endif; ?>
    </div>
  </div>
</div>

<nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top py-3">
  <div class="container">
    <a class="navbar-brand fw-bold text-navy fs-4" href="<?= BASE_URL ?>/index.php"><?= e(t('brand')) ?></a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="mainNav">
      <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-3">
        <li class="nav-item"><a class="nav-link fw-medium" href="<?= BASE_URL ?>/index.php"><?= e(t('home')) ?></a></li>
        <li class="nav-item"><a class="nav-link fw-medium" href="<?= BASE_URL ?>/shop.php"><?= e(t('shop')) ?></a></li>
        <li class="nav-item"><a class="nav-link fw-medium" href="<?= BASE_URL ?>/contact.php"><?= e(t('contact')) ?></a></li>
      </ul>
      <div class="d-flex align-items-center gap-2">
        <a href="<?= BASE_URL ?>/cart.php" class="btn btn-navy d-inline-flex align-items-center gap-2 px-3 py-2">
          <i class="bi bi-bag"></i>
          <span><?= e(t('bag')) ?></span>
          <span class="badge bg-emerald text-navy font-mono"><?= $cartCount ?></span>
        </a>
      </div>
    </div>
  </div>
</nav>

<main class="flex-grow-1">
  <?php foreach (getFlashes() as $flash): ?>
    <div class="container mt-3">
      <div class="alert alert-<?= e($flash['type']) ?> alert-dismissible fade show mb-0" role="alert">
        <?= e($flash['message']) ?>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    </div>
  <?php endforeach; ?>
