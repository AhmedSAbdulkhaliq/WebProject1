<?php
declare(strict_types=1);
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pdo = getPDO();



$featured = $pdo->query('SELECT p.*, c.name_en AS cat_en, c.name_ar AS cat_ar FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_featured = 1 ORDER BY p.popularity_score DESC LIMIT 3')->fetchAll();
$bestSellers = $pdo->query('SELECT p.*, c.name_en AS cat_en, c.name_ar AS cat_ar FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_best_seller = 1 ORDER BY p.popularity_score DESC LIMIT 3')->fetchAll();
$categories = $pdo->query('SELECT * FROM categories ORDER BY id ASC')->fetchAll();
$reviews = $pdo->query('SELECT * FROM reviews ORDER BY created_at DESC LIMIT 3')->fetchAll();

$heroItem = $featured[0] ?? null;
$catIcons = ['bi-headphones', 'bi-watch', 'bi-lamp', 'bi-speaker', 'bi-laptop', 'bi-cpu'];

$pageTitle = t('home');
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<section class="hero">
  <div class="container-nova hero-grid">
    <div>
      <div class="hero-badge">
        <span class="dot"></span>
        <span><?= e(t('hero_kicker')) ?></span>
      </div>
      <h1>
        <?php if (CURRENT_LANG === 'ar'): ?>
          أدوات <span class="grad">دقيقة الصنع</span> لتركيزٍ هادئ.
        <?php else: ?>
          Precision tools <span class="grad">crafted for</span> quiet focus.
        <?php endif; ?>
      </h1>
      <p class="lead"><?= e(t('hero_subtitle')) ?></p>
      <div class="hero-cta">
        <a href="<?= BASE_URL ?>/shop.php" class="btn btn-lg btn-primary">
          <span><?= e(t('explore_collection')) ?></span>
          <i class="bi bi-arrow-<?= TEXT_DIR === 'rtl' ? 'left' : 'right' ?>"></i>
        </a>
        <a href="<?= BASE_URL ?>/shop.php?sort=popular" class="btn btn-lg btn-ghost"><?= e(t('best_sellers')) ?></a>
      </div>
      <div class="hero-stats">
        <div class="hero-stat">
          <strong><?= e(t('hero_stat_1_val')) ?></strong>
          <span><?= e(t('hero_stat_1_lbl')) ?></span>
        </div>
        <div class="hero-stat">
          <strong><?= e(t('hero_stat_2_val')) ?></strong>
          <span><?= e(t('hero_stat_2_lbl')) ?></span>
        </div>
        <div class="hero-stat">
          <strong><?= e(t('hero_stat_3_val')) ?></strong>
          <span><?= e(t('hero_stat_3_lbl')) ?></span>
        </div>
      </div>
    </div>

    <div class="hero-visual">
      <div class="hero-orb"></div>
      <div class="hero-card">
        <img src="<?= BASE_URL ?>/assets/images/hero.jpg" alt="<?= e(t('hero_title')) ?>">
        <div class="hero-card-body">
          <div>
            <h4><?= e($heroItem ? localizedField($heroItem, 'name') : t('brand')) ?></h4>
            <small><?= e($heroItem ? localizedField($heroItem, 'cat') : t('tagline')) ?></small>
          </div>
          <span class="hero-card-price font-mono"><?= $heroItem ? '$' . number_format((float)$heroItem['price'], 2) : e(t('cod_title')) ?></span>
        </div>
      </div>
      <div class="hero-float f1">
        <i class="bi bi-shield-check text-emerald"></i>
        <div>
          <span><?= e(t('trust_warranty_title')) ?></span>
          <small><?= e(t('hero_stat_2_lbl')) ?></small>
        </div>
      </div>
      <div class="hero-float f2">
        <i class="bi bi-truck text-accent"></i>
        <div>
          <span><?= e(t('trust_cod_title')) ?></span>
          <small><?= e(t('free')) ?> &gt; $250</small>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container-nova">
    <div class="section-head">
      <div>
        <span class="eyebrow"><?= e(t('collections')) ?></span>
        <h2><?= e(t('featured_instruments')) ?></h2>
      </div>
      <a href="<?= BASE_URL ?>/shop.php" class="btn btn-sm btn-outline">
        <span><?= e(t('shop')) ?></span>
        <i class="bi bi-arrow-<?= TEXT_DIR === 'rtl' ? 'left' : 'right' ?>"></i>
      </a>
    </div>

    <div class="product-grid">
      <?php foreach ($featured as $item): ?>
        <article class="product-card">
          <div class="product-media">
            <div class="product-badges">
              <span class="badge-nova badge-featured"><?= e(t('featured_instruments')) ?></span>
              <?php if (!empty($item['compare_at_price']) && (float)$item['compare_at_price'] > (float)$item['price']): ?>
                <span class="badge-nova badge-sale">-<?= (int)round(((float)$item['compare_at_price'] - (float)$item['price']) / (float)$item['compare_at_price'] * 100) ?>%</span>
              <?php endif; ?>
            </div>
              <?= csrfField() ?>
              <input type="hidden" name="toggle_product_id" value="<?= (int)$item['id'] ?>">
            </form>
            <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="d-block w-100 h-100">
              <img src="<?= BASE_URL ?>/<?= e($item['image_url']) ?>" alt="<?= e(localizedField($item, 'name')) ?>">
            </a>
            <div class="product-quick">
              <form method="post" action="<?= BASE_URL ?>/cart.php" class="flex-fill d-flex">
                <?= csrfField() ?>
                <input type="hidden" name="action" value="add">
                <input type="hidden" name="product_id" value="<?= (int)$item['id'] ?>">
                <button type="submit" class="btn btn-primary w-100" <?= (int)$item['stock'] <= 0 ? 'disabled' : '' ?>><?= e(t('add_to_bag')) ?></button>
              </form>
              <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="btn btn-ghost"><?= e(t('view_details')) ?></a>
            </div>
          </div>
          <div class="product-body">
            <span class="product-cat"><?= e(localizedField($item, 'cat')) ?> · <?= e($item['sku']) ?></span>
            <h3 class="product-title">
              <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>"><?= e(localizedField($item, 'name')) ?></a>
            </h3>
            <p class="product-desc"><?= e(localizedField($item, 'description')) ?></p>
            <div class="product-meta">
              <span class="font-mono <?= (int)$item['stock'] <= 0 ? 'text-danger' : 'text-emerald' ?>">
                <?= (int)$item['stock'] <= 0 ? e(t('out_of_stock')) : e(t('in_stock')) ?>
              </span>
            </div>
            <div class="product-price-row">
              <div>
                <span class="price-now font-mono">$<?= number_format((float)$item['price'], 2) ?></span>
                <?php if (!empty($item['compare_at_price']) && (float)$item['compare_at_price'] > (float)$item['price']): ?>
                  <span class="price-was font-mono ms-1">$<?= number_format((float)$item['compare_at_price'], 2) ?></span>
                <?php endif; ?>
              </div>
              <form method="post" action="<?= BASE_URL ?>/cart.php">
                <?= csrfField() ?>
                <input type="hidden" name="action" value="add">
                <input type="hidden" name="product_id" value="<?= (int)$item['id'] ?>">
                <button type="submit" class="btn btn-sm btn-primary" <?= (int)$item['stock'] <= 0 ? 'disabled' : '' ?>><?= e(t('add_to_bag')) ?></button>
              </form>
            </div>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="section reveal" style="background: rgba(10, 20, 40, .55); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);">
  <div class="container-nova">
    <div class="section-head">
      <div>
        <span class="eyebrow"><?= e(t('categories')) ?></span>
        <h2><?= e(t('shop_by_collection')) ?></h2>
      </div>
    </div>

    <div class="cat-grid mb-5">
      <?php foreach ($categories as $idx => $cat): ?>
        <a href="<?= BASE_URL ?>/shop.php?category=<?= (int)$cat['id'] ?>" class="cat-card">
          <div class="cat-icon"><i class="bi <?= $catIcons[$idx % count($catIcons)] ?>"></i></div>
          <h3><?= e(localizedField($cat, 'name')) ?></h3>
          <small><?= e(localizedField($cat, 'description')) ?></small>
        </a>
      <?php endforeach; ?>
    </div>

    <div class="section-head mt-5">
      <div>
        <span class="eyebrow"><?= e(t('best_sellers')) ?></span>
        <h2><?= e(t('best_sellers')) ?></h2>
      </div>
      <a href="<?= BASE_URL ?>/shop.php?sort=popular" class="btn btn-sm btn-outline"><?= e(t('shop')) ?></a>
    </div>

    <div class="product-grid">
      <?php foreach ($bestSellers as $item): ?>
        <article class="product-card">
          <div class="product-media">
            <div class="product-badges">
              <span class="badge-nova badge-new"><?= e(t('best_sellers')) ?></span>
            </div>
            <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="d-block w-100 h-100">
              <img src="<?= BASE_URL ?>/<?= e($item['image_url']) ?>" alt="<?= e(localizedField($item, 'name')) ?>">
            </a>
          </div>
          <div class="product-body">
            <span class="product-cat"><?= e(localizedField($item, 'cat')) ?></span>
            <h3 class="product-title">
              <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>"><?= e(localizedField($item, 'name')) ?></a>
            </h3>
            <p class="product-desc"><?= e(localizedField($item, 'description')) ?></p>
            <div class="product-price-row mt-auto pt-2">
              <div>
                <span class="price-now font-mono">$<?= number_format((float)$item['price'], 2) ?></span>
                <?php if (!empty($item['compare_at_price']) && (float)$item['compare_at_price'] > (float)$item['price']): ?>
                  <span class="price-was font-mono ms-1">$<?= number_format((float)$item['compare_at_price'], 2) ?></span>
                <?php endif; ?>
              </div>
              <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="btn btn-sm btn-ghost"><?= e(t('view_details')) ?></a>
            </div>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="section-sm reveal">
  <div class="container-nova">
    <div class="offer-banner">
      <div>
        <span class="eyebrow"><?= e(t('offer_eyebrow')) ?></span>
        <h2><?= e(t('offer_title')) ?></h2>
        <p><?= e(t('offer_desc')) ?></p>
        <a href="<?= BASE_URL ?>/shop.php" class="btn btn-emerald">
          <span><?= e(t('explore_collection')) ?></span>
          <i class="bi bi-arrow-<?= TEXT_DIR === 'rtl' ? 'left' : 'right' ?>"></i>
        </a>
      </div>
      <div class="offer-visual">
        <img src="<?= BASE_URL ?>/assets/images/headphones.jpg" alt="<?= e(t('offer_title')) ?>">
      </div>
    </div>
  </div>
</section>

<section class="section-sm reveal">
  <div class="container-nova">
    <div class="trust-grid">
      <div class="trust-item">
        <i class="bi bi-truck"></i>
        <div>
          <h4><?= e(t('trust_shipping_title')) ?></h4>
          <p><?= e(t('trust_shipping_desc')) ?></p>
        </div>
      </div>
      <div class="trust-item">
        <i class="bi bi-shield-check"></i>
        <div>
          <h4><?= e(t('trust_warranty_title')) ?></h4>
          <p><?= e(t('trust_warranty_desc')) ?></p>
        </div>
      </div>
      <div class="trust-item">
        <i class="bi bi-cash-coin"></i>
        <div>
          <h4><?= e(t('trust_cod_title')) ?></h4>
          <p><?= e(t('trust_cod_desc')) ?></p>
        </div>
      </div>
      <div class="trust-item">
        <i class="bi bi-headset"></i>
        <div>
          <h4><?= e(t('trust_support_title')) ?></h4>
          <p><?= e(t('trust_support_desc')) ?></p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container-nova">
    <?php if (!empty($reviews)): ?>
      <div class="section-head">
        <div>
          <span class="eyebrow"><?= e(t('verified_reviews')) ?></span>
          <h2><?= e(t('verified_reviews')) ?></h2>
        </div>
      </div>
      <div class="review-grid mb-5">
        <?php foreach ($reviews as $rev): ?>
          <article class="review-card">
            <span class="quote">&ldquo;</span>
            <div class="stars lg"><?= str_repeat('★', (int)$rev['rating']) ?></div>
            <p>&ldquo;<?= e($rev['comment']) ?>&rdquo;</p>
            <div class="review-author">
              <div class="avatar"><?= e(mb_strtoupper(mb_substr($rev['author_name'], 0, 1))) ?></div>
              <div>
                <strong><?= e($rev['author_name']) ?></strong>
                <small><?= e(t('verified_reviews')) ?></small>
              </div>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>

    
  </div>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
