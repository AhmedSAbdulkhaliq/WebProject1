<?php
declare(strict_types=1);
$storeSettings = getStoreSettings($pdo);
?>
</main>
<footer class="footer-navy text-light mt-auto pt-5 pb-4">
  <div class="container">
    <div class="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
      <div class="col-md-4">
        <h5 class="fw-bold text-main"><?= e(t('brand')) ?></h5>
        <p class="small text-muted-custom mb-0"><?= e(t('tagline')) ?></p>
      </div>
      <div class="col-md-4">
        <h6 class="text-uppercase small fw-semibold text-emerald"><?= e(t('shop')) ?></h6>
        <ul class="list-unstyled small mb-0 d-grid gap-2">
          <li><a class="text-muted-custom text-decoration-none" href="<?= BASE_URL ?>/index.php"><?= e(t('home')) ?></a></li>
          <li><a class="text-muted-custom text-decoration-none" href="<?= BASE_URL ?>/shop.php"><?= e(t('shop')) ?></a></li>
          <li><a class="text-muted-custom text-decoration-none" href="<?= BASE_URL ?>/contact.php"><?= e(t('contact')) ?></a></li>
        </ul>
      </div>
      <div class="col-md-4">
        <h6 class="text-uppercase small fw-semibold text-emerald"><?= e(t('contact')) ?></h6>
        <p class="small mb-1 text-muted-custom"><?= e($storeSettings['support_email']) ?></p>
        <p class="small mb-0 text-muted-custom font-mono"><?= e($storeSettings['support_phone']) ?></p>
      </div>
    </div>
    <div class="pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center small text-muted-custom gap-2">
      <span>&copy; <?= date('Y') ?> <?= e(t('brand')) ?></span>
      <span>Cash on Delivery (COD)</span>
    </div>
  </div>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="<?= BASE_URL ?>/assets/js/main.js"></script>
<script src="<?= BASE_URL ?>/assets/js/animations.js"></script>
</body>
</html>
