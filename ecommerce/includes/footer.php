<?php
declare(strict_types=1);
global $pdo;
$storeSettings = getStoreSettings($pdo);
?>
</main>
<footer class="site-footer mt-auto">
  <div class="container-nova">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="<?= BASE_URL ?>/index.php">
          <span class="brand-mark"><i class="bi bi-hexagon-fill"></i></span>
          <span><?= e(t('brand')) ?><span class="accent">.</span></span>
        </a>
        <p><?= e(t('tagline')) ?> — <?= e(t('free_shipping_note')) ?></p>
      </div>

      <div class="footer-col">
        <h5><?= e(t('shop')) ?></h5>
        <a href="<?= BASE_URL ?>/index.php"><?= e(t('home')) ?></a>
        <a href="<?= BASE_URL ?>/shop.php"><?= e(t('shop')) ?></a>
        <a href="<?= BASE_URL ?>/cart.php"><?= e(t('shopping_bag')) ?></a>
      </div>

      <div class="footer-col">
        <h5><?= e(t('account')) ?></h5>
        <a href="<?= BASE_URL ?>/auth/login.php"><?= e(t('login')) ?></a>
        <a href="<?= BASE_URL ?>/auth/signup.php"><?= e(t('signup')) ?></a>
        <a href="<?= BASE_URL ?>/contact.php"><?= e(t('contact')) ?></a>
      </div>

      <div class="footer-col">
        <h5><?= e(t('contact')) ?></h5>
        <a href="mailto:<?= e($storeSettings['support_email']) ?>"><?= e($storeSettings['support_email']) ?></a>
        <span class="d-block py-1 font-mono" style="font-size:var(--fs-sm);color:var(--text-dim);"><?= e($storeSettings['support_phone']) ?></span>
      </div>
    </div>

    <div class="footer-bottom">
      <span>&copy; <?= date('Y') ?> <?= e(t('brand')) ?> · <?= e(t('tagline')) ?></span>
      <div class="pay">
        <span>COD</span>
        <span><?= CURRENT_LANG === 'ar' ? 'العربية RTL' : 'ENGLISH LTR' ?></span>
      </div>
    </div>
  </div>
</footer>

<button type="button" class="to-top" id="toTopBtn" aria-label="Back to top">
  <i class="bi bi-arrow-up"></i>
</button>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="<?= BASE_URL ?>/assets/js/main.js"></script>
<script src="<?= BASE_URL ?>/assets/js/animations.js"></script>
</body>
</html>
