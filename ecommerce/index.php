<?php
declare(strict_types=1);
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pdo = getPDO();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['newsletter_email'])) {
    verifyCsrfOrFail();
    $nlEmail = strtolower(trim((string)$_POST['newsletter_email']));
    if (filter_var($nlEmail, FILTER_VALIDATE_EMAIL)) {
        $stmt = $pdo->prepare('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)');
        $stmt->execute([$nlEmail]);
        setFlash('success', 'Subscribed to Studio Dispatch.');
    } else {
        setFlash('danger', 'Please enter a valid email address.');
    }
    redirect('index.php');
}

$featured = $pdo->query('SELECT p.*, c.name_en AS cat_en, c.name_ar AS cat_ar FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_featured = 1 ORDER BY p.popularity_score DESC LIMIT 3')->fetchAll();
$bestSellers = $pdo->query('SELECT p.*, c.name_en AS cat_en, c.name_ar AS cat_ar FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_best_seller = 1 ORDER BY p.popularity_score DESC LIMIT 3')->fetchAll();
$categories = $pdo->query('SELECT * FROM categories ORDER BY id ASC')->fetchAll();
$reviews = $pdo->query('SELECT * FROM reviews ORDER BY created_at DESC LIMIT 3')->fetchAll();

$pageTitle = t('home');
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<section class="hero-atmosphere text-main py-5 border-bottom border-secondary border-opacity-25">
  <div class="container py-lg-4">
    <div class="row align-items-center g-5">
      <div class="col-lg-6">
        <p class="small text-emerald fw-semibold text-uppercase mb-2"><?= e(t('hero_kicker')) ?></p>
        <h1 class="display-5 fw-bold mb-3"><?= e(t('hero_title')) ?></h1>
        <p class="lead text-muted-custom mb-4"><?= e(t('hero_subtitle')) ?></p>
        <div class="d-flex flex-wrap gap-3">
          <a href="<?= BASE_URL ?>/shop.php" class="btn btn-accent px-4 py-2 fw-semibold"><?= e(t('explore_collection')) ?></a>
          <a href="<?= BASE_URL ?>/shop.php?sort=popular" class="btn btn-outline-light px-4 py-2 fw-semibold"><?= e(t('best_sellers')) ?></a>
        </div>
      </div>
      <div class="col-lg-6">
        <div class="rounded-4 overflow-hidden surface-card shadow-lg">
          <img src="<?= BASE_URL ?>/assets/images/hero.jpg" alt="<?= e(t('hero_title')) ?>" class="w-100 object-fit-cover" style="max-height:380px;">
        </div>
      </div>
    </div>
  </div>
</section>

<section class="container py-5 reveal-on-scroll">
  <div class="d-flex justify-content-between align-items-end mb-4">
    <h2 class="h3 fw-bold text-main mb-0"><?= e(t('featured_instruments')) ?></h2>
    <a href="<?= BASE_URL ?>/shop.php" class="text-decoration-none fw-semibold small text-accent"><?= e(t('shop')) ?> &rarr;</a>
  </div>
  <div class="row g-4">
    <?php foreach ($featured as $item): ?>
      <div class="col-md-6 col-lg-4">
        <div class="product-card h-100 d-flex flex-column">
          <img src="<?= BASE_URL ?>/<?= e($item['image_url']) ?>" alt="<?= e(localizedField($item, 'name')) ?>">
          <div class="p-4 d-flex flex-column flex-grow-1">
            <div class="small text-muted-custom mb-1"><?= e(localizedField($item, 'cat')) ?> · <?= e($item['sku']) ?></div>
            <h3 class="h6 fw-bold mb-2">
              <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="text-decoration-none text-main"><?= e(localizedField($item, 'name')) ?></a>
            </h3>
            <div class="mt-auto pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
              <span class="font-mono fw-bold text-main">$<?= number_format((float)$item['price'], 2) ?></span>
              <form method="post" action="<?= BASE_URL ?>/cart.php">
                <?= csrfField() ?>
                <input type="hidden" name="action" value="add">
                <input type="hidden" name="product_id" value="<?= (int)$item['id'] ?>">
                <button type="submit" class="btn btn-sm btn-accent" <?= (int)$item['stock'] <= 0 ? 'disabled' : '' ?>><?= e(t('add_to_bag')) ?></button>
              </form>
            </div>
          </div>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</section>

<section class="surface-secondary border-top border-bottom py-5 reveal-on-scroll">
  <div class="container">
    <h2 class="h3 fw-bold text-main mb-4"><?= e(t('shop_by_collection')) ?></h2>
    <div class="row g-4 mb-5">
      <?php foreach ($categories as $cat): ?>
        <div class="col-sm-6 col-lg-3">
          <a href="<?= BASE_URL ?>/shop.php?category=<?= (int)$cat['id'] ?>" class="card surface-card card-hover h-100 text-decoration-none overflow-hidden">
            <img src="<?= BASE_URL ?>/<?= e($cat['image_url']) ?>" alt="<?= e(localizedField($cat, 'name')) ?>" class="card-img-top object-fit-cover" style="aspect-ratio:4/3;">
            <div class="card-body">
              <h3 class="h6 fw-bold text-main mb-1"><?= e(localizedField($cat, 'name')) ?></h3>
              <p class="small text-muted-custom mb-0"><?= e(localizedField($cat, 'description')) ?></p>
            </div>
          </a>
        </div>
      <?php endforeach; ?>
    </div>

    <h2 class="h3 fw-bold text-main mb-4"><?= e(t('best_sellers')) ?></h2>
    <div class="row g-4">
      <?php foreach ($bestSellers as $item): ?>
        <div class="col-md-6 col-lg-4">
          <div class="product-card h-100 d-flex flex-column">
            <img src="<?= BASE_URL ?>/<?= e($item['image_url']) ?>" alt="<?= e(localizedField($item, 'name')) ?>">
            <div class="p-4 d-flex flex-column flex-grow-1">
              <div class="small text-muted-custom mb-1"><?= e(localizedField($item, 'cat')) ?></div>
              <h3 class="h6 fw-bold mb-2">
                <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="text-decoration-none text-main"><?= e(localizedField($item, 'name')) ?></a>
              </h3>
              <div class="mt-auto pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                <span class="font-mono fw-bold text-main">$<?= number_format((float)$item['price'], 2) ?></span>
                <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="btn btn-sm btn-outline-light"><?= e(t('shop')) ?></a>
              </div>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="container py-5 reveal-on-scroll">
  <?php if (!empty($reviews)): ?>
    <h2 class="h3 fw-bold text-main mb-4"><?= e(t('verified_reviews')) ?></h2>
    <div class="row g-4 mb-5">
      <?php foreach ($reviews as $rev): ?>
        <div class="col-md-4">
          <div class="surface-card card-hover rounded-4 p-4 h-100">
            <div class="text-warning mb-2"><?= str_repeat('★', (int)$rev['rating']) ?></div>
            <p class="small text-muted-custom mb-3">“<?= e($rev['comment']) ?>”</p>
            <strong class="small text-main"><?= e($rev['author_name']) ?></strong>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>

  <div class="surface-card rounded-4 p-4 p-lg-5">
    <div class="row align-items-center g-4">
      <div class="col-lg-6">
        <h2 class="h4 fw-bold text-main mb-1"><?= e(t('newsletter_title')) ?></h2>
        <p class="small text-muted-custom mb-0"><?= e(t('newsletter_subtitle')) ?></p>
      </div>
      <div class="col-lg-6">
        <form method="post" class="d-flex flex-column flex-sm-row gap-2">
          <?= csrfField() ?>
          <input type="email" name="newsletter_email" class="form-control" placeholder="<?= e(t('email')) ?>" required>
          <button type="submit" class="btn btn-teal flex-shrink-0"><?= e(t('subscribe')) ?></button>
        </form>
      </div>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
