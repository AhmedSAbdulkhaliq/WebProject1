<?php
declare(strict_types=1);
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pdo = getPDO();
$productId = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT p.*, c.name_en AS cat_en, c.name_ar AS cat_ar FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ? LIMIT 1');
$stmt->execute([$productId]);
$product = $stmt->fetch();

if (!$product) {
    http_response_code(404);
    exit('Product not found.');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    if (isset($_POST['review_submit'])) {
        $author = trim((string)($_POST['author_name'] ?? ''));
        $rating = max(1, min(5, (int)($_POST['rating'] ?? 5)));
        $comment = trim((string)($_POST['comment'] ?? ''));
        $user = currentUser($pdo);
        if ($user) {
            $author = $user['full_name'];
        }
        if (mb_strlen($author) >= 2 && mb_strlen($comment) >= 4) {
            $ins = $pdo->prepare('INSERT INTO reviews (product_id, user_id, author_name, rating, comment) VALUES (?, ?, ?, ?, ?)');
            $ins->execute([$productId, $user['id'] ?? null, $author, $rating, $comment]);
            setFlash('success', 'Review submitted.');
            redirect('product.php?id=' . $productId);
        }
    }
}

$revStmt = $pdo->prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC');
$revStmt->execute([$productId]);
$reviews = $revStmt->fetchAll();

$pageTitle = localizedField($product, 'name');
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<section class="container py-5">
  <div class="row g-5 align-items-start">
    <div class="col-lg-7">
      <div class="rounded-4 overflow-hidden surface-card shadow-lg">
        <img src="<?= BASE_URL ?>/<?= e($product['image_url']) ?>" alt="<?= e(localizedField($product, 'name')) ?>" class="w-100 object-fit-cover" style="aspect-ratio:4/3;">
      </div>
    </div>
    <div class="col-lg-5">
      <div class="surface-card rounded-4 p-4">
        <div class="small text-muted-custom mb-2"><?= e(localizedField($product, 'cat')) ?> · <?= e($product['sku']) ?></div>
        <h1 class="h3 fw-bold text-main mb-3"><?= e(localizedField($product, 'name')) ?></h1>
        <div class="d-flex align-items-baseline gap-3 mb-3">
          <span class="h4 font-mono fw-bold text-main mb-0">$<?= number_format((float)$product['price'], 2) ?></span>
          <span class="small fw-semibold <?= (int)$product['stock'] > 0 ? 'text-emerald' : 'text-danger' ?>">
            <?= (int)$product['stock'] > 0 ? e(t('in_stock')) . ' (' . (int)$product['stock'] . ')' : e(t('out_of_stock')) ?>
          </span>
        </div>
        <p class="text-muted-custom small mb-4"><?= nl2br(e(localizedField($product, 'description'))) ?></p>
        <form method="post" action="<?= BASE_URL ?>/cart.php" class="d-grid gap-2 mb-2">
          <?= csrfField() ?>
          <input type="hidden" name="action" value="add">
          <input type="hidden" name="product_id" value="<?= (int)$product['id'] ?>">
          <div class="input-group mb-2">
            <span class="input-group-text">Qty</span>
            <input type="number" name="quantity" value="1" min="1" max="<?= max(1, (int)$product['stock']) ?>" class="form-control font-mono">
          </div>
          <button type="submit" class="btn btn-accent fw-semibold" <?= (int)$product['stock'] <= 0 ? 'disabled' : '' ?>><?= e(t('add_to_bag')) ?></button>
        </form>
        <form method="post" action="<?= BASE_URL ?>/user/wishlist.php">
          <?= csrfField() ?>
          <input type="hidden" name="toggle_product_id" value="<?= (int)$product['id'] ?>">
          <button type="submit" class="btn btn-outline-light w-100 btn-sm"><?= e(t('wishlist_save')) ?></button>
        </form>
      </div>
    </div>
  </div>

  <hr class="my-5 border-secondary border-opacity-25">
  <div class="row g-4">
    <div class="col-lg-7">
      <h2 class="h4 fw-bold text-main mb-3"><?= e(t('verified_reviews')) ?> (<?= count($reviews) ?>)</h2>
      <?php foreach ($reviews as $rev): ?>
        <div class="surface-card rounded-3 p-3 mb-3">
          <div class="d-flex justify-content-between small mb-1">
            <strong class="text-main"><?= e($rev['author_name']) ?></strong>
            <span class="text-warning"><?= str_repeat('★', (int)$rev['rating']) ?></span>
          </div>
          <p class="small text-muted-custom mb-0"><?= e($rev['comment']) ?></p>
        </div>
      <?php endforeach; ?>
    </div>
    <div class="col-lg-5">
      <form method="post" class="surface-card rounded-4 p-4">
        <?= csrfField() ?>
        <input type="hidden" name="review_submit" value="1">
        <h3 class="h5 fw-bold text-main mb-3">Write a Review</h3>
        <?php if (!currentUser($pdo)): ?>
          <div class="mb-3">
            <label class="form-label small fw-semibold text-light"><?= e(t('full_name')) ?></label>
            <input type="text" name="author_name" class="form-control" required>
          </div>
        <?php endif; ?>
        <div class="mb-3">
          <label class="form-label small fw-semibold text-light">Rating</label>
          <select name="rating" class="form-select">
            <option value="5">5 / 5</option>
            <option value="4">4 / 5</option>
            <option value="3">3 / 5</option>
            <option value="2">2 / 5</option>
            <option value="1">1 / 5</option>
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-semibold text-light">Comment</label>
          <textarea name="comment" rows="3" class="form-control" required></textarea>
        </div>
        <button type="submit" class="btn btn-accent w-100">Submit Review</button>
      </form>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
