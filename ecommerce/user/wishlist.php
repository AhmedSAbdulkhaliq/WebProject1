<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
$user = requireLogin($pdo);
$isCustomerLayout = true;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['toggle_product_id'])) {
    verifyCsrfOrFail();
    $pid = (int)$_POST['toggle_product_id'];
    $chk = $pdo->prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?');
    $chk->execute([$user['id'], $pid]);
    if ($chk->fetch()) {
        $pdo->prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?')->execute([$user['id'], $pid]);
    } else {
        $pdo->prepare('INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)')->execute([$user['id'], $pid]);
    }
    redirect('user/wishlist.php');
}

$stmt = $pdo->prepare('SELECT p.* FROM wishlist w JOIN products p ON p.id = w.product_id WHERE w.user_id = ? ORDER BY w.created_at DESC');
$stmt->execute([$user['id']]);
$items = $stmt->fetchAll();

$pageTitle = t('wishlist');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <div class="surface-card rounded-4 p-4">
        <h1 class="h4 fw-bold text-main mb-4"><?= e(t('wishlist')) ?></h1>
        <div class="row g-3">
          <?php foreach ($items as $p): ?>
            <div class="col-md-6">
              <div class="surface-secondary border rounded-3 p-3 d-flex gap-3 align-items-center">
                <img src="<?= BASE_URL ?>/<?= e($p['image_url']) ?>" alt="<?= e(localizedField($p, 'name')) ?>" class="rounded" style="width:72px;height:56px;object-fit:cover;">
                <div class="flex-grow-1">
                  <a href="<?= BASE_URL ?>/product.php?id=<?= (int)$p['id'] ?>" class="fw-semibold text-decoration-none text-main d-block small"><?= e(localizedField($p, 'name')) ?></a>
                  <span class="font-mono small text-emerald">$<?= number_format((float)$p['price'], 2) ?></span>
                </div>
                <form method="post">
                  <?= csrfField() ?>
                  <input type="hidden" name="toggle_product_id" value="<?= (int)$p['id'] ?>">
                  <button type="submit" class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i></button>
                </form>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
