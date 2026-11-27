<?php
declare(strict_types=1);
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pdo = getPDO();
$search = trim((string)($_GET['q'] ?? ''));
$categoryId = isset($_GET['category']) && $_GET['category'] !== '' ? (int)$_GET['category'] : null;
$minPrice = isset($_GET['min_price']) && $_GET['min_price'] !== '' ? (float)$_GET['min_price'] : null;
$maxPrice = isset($_GET['max_price']) && $_GET['max_price'] !== '' ? (float)$_GET['max_price'] : null;
$sort = (string)($_GET['sort'] ?? 'popular');

$where = ['1=1'];
$params = [];

if ($search !== '') {
    $where[] = '(p.name_en LIKE ? OR p.name_ar LIKE ? OR p.sku LIKE ?)';
    $like = '%' . $search . '%';
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
}
if ($categoryId) {
    $where[] = 'p.category_id = ?';
    $params[] = $categoryId;
}
if ($minPrice !== null) {
    $where[] = 'p.price >= ?';
    $params[] = $minPrice;
}
if ($maxPrice !== null) {
    $where[] = 'p.price <= ?';
    $params[] = $maxPrice;
}

$orderBy = match ($sort) {
    'price_asc'  => 'p.price ASC',
    'price_desc' => 'p.price DESC',
    'newest'     => 'p.created_at DESC',
    default      => 'p.popularity_score DESC',
};

$sql = 'SELECT p.*, c.name_en AS cat_en, c.name_ar AS cat_ar FROM products p JOIN categories c ON c.id = p.category_id WHERE ' . implode(' AND ', $where) . ' ORDER BY ' . $orderBy;
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$products = $stmt->fetchAll();
$categories = $pdo->query('SELECT * FROM categories ORDER BY id ASC')->fetchAll();

$pageTitle = t('shop');
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<section class="container py-5">
  <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3 pb-3 border-bottom border-secondary border-opacity-25">
    <div>
      <h1 class="h2 fw-bold text-main mb-1"><?= e(t('shop')) ?></h1>
      <p class="small text-muted-custom mb-0 font-mono"><?= count($products) ?> items</p>
    </div>
    <form method="get" class="row g-2 align-items-center">
      <div class="col-auto">
        <input type="search" name="q" value="<?= e($search) ?>" class="form-control" placeholder="<?= e(t('search_placeholder')) ?>">
      </div>
      <div class="col-auto">
        <select name="category" class="form-select">
          <option value=""><?= e(t('all_categories')) ?></option>
          <?php foreach ($categories as $cat): ?>
            <option value="<?= (int)$cat['id'] ?>" <?= $categoryId === (int)$cat['id'] ? 'selected' : '' ?>><?= e(localizedField($cat, 'name')) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-auto">
        <input type="number" name="min_price" value="<?= $minPrice !== null ? e((string)$minPrice) : '' ?>" class="form-control font-mono" style="width:105px" placeholder="Min $">
      </div>
      <div class="col-auto">
        <input type="number" name="max_price" value="<?= $maxPrice !== null ? e((string)$maxPrice) : '' ?>" class="form-control font-mono" style="width:105px" placeholder="Max $">
      </div>
      <div class="col-auto">
        <select name="sort" class="form-select">
          <option value="popular" <?= $sort === 'popular' ? 'selected' : '' ?>><?= e(t('sort_popular')) ?></option>
          <option value="price_asc" <?= $sort === 'price_asc' ? 'selected' : '' ?>><?= e(t('sort_price_asc')) ?></option>
          <option value="price_desc" <?= $sort === 'price_desc' ? 'selected' : '' ?>><?= e(t('sort_price_desc')) ?></option>
          <option value="newest" <?= $sort === 'newest' ? 'selected' : '' ?>><?= e(t('sort_newest')) ?></option>
        </select>
      </div>
      <div class="col-auto">
        <button type="submit" class="btn btn-accent">Filter</button>
      </div>
    </form>
  </div>

  <div class="row g-4">
    <?php foreach ($products as $item): ?>
      <div class="col-md-6 col-lg-4">
        <div class="product-card h-100 d-flex flex-column">
          <img src="<?= BASE_URL ?>/<?= e($item['image_url']) ?>" alt="<?= e(localizedField($item, 'name')) ?>">
          <div class="p-4 d-flex flex-column flex-grow-1">
            <div class="small text-muted-custom mb-1"><?= e(localizedField($item, 'cat')) ?> · <?= e($item['sku']) ?></div>
            <h2 class="h6 fw-bold mb-2">
              <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$item['id'] ?>" class="text-decoration-none text-main"><?= e(localizedField($item, 'name')) ?></a>
            </h2>
            <div class="mt-auto pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
              <div>
                <span class="font-mono fw-bold text-main d-block">$<?= number_format((float)$item['price'], 2) ?></span>
                <small class="<?= (int)$item['stock'] <= 0 ? 'text-danger' : 'text-emerald' ?>">
                  <?= (int)$item['stock'] <= 0 ? e(t('out_of_stock')) : e(t('in_stock')) ?>
                </small>
              </div>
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
<?php require_once __DIR__ . '/includes/footer.php'; ?>
