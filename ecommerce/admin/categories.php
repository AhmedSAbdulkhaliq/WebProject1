<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
requireAdmin($pdo);
$isAdminLayout = true;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    if (isset($_POST['add_category'])) {
        $nameEn = trim((string)($_POST['name_en'] ?? ''));
        $nameAr = trim((string)($_POST['name_ar'] ?? '')) ?: $nameEn;
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $nameEn), '-')) . '-' . random_int(10, 99);
        if (mb_strlen($nameEn) >= 2) {
            $pdo->prepare('INSERT INTO categories (slug, name_en, name_ar, description_en, description_ar, image_url) VALUES (?, ?, ?, ?, ?, "assets/images/speaker.jpg")')
                ->execute([$slug, $nameEn, $nameAr, $nameEn, $nameAr]);
            setFlash('success', 'Category added.');
        }
        redirect('admin/categories.php');
    } elseif (isset($_POST['delete_id'])) {
        $delId = (int)$_POST['delete_id'];
        $cntStmt = $pdo->prepare('SELECT COUNT(*) FROM products WHERE category_id = ?');
        $cntStmt->execute([$delId]);
        if ((int)$cntStmt->fetchColumn() > 0) {
            setFlash('danger', 'Cannot delete a category that still contains products.');
        } else {
            $pdo->prepare('DELETE FROM categories WHERE id = ?')->execute([$delId]);
            setFlash('success', 'Category deleted.');
        }
        redirect('admin/categories.php');
    }
}

$categories = $pdo->query('SELECT * FROM categories ORDER BY id ASC')->fetchAll();
$pageTitle = t('categories');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <h1 class="h3 fw-bold text-main mb-4"><?= e(t('categories')) ?></h1>
      <form method="post" class="surface-card rounded-4 p-4 row g-3 align-items-end mb-4">
        <?= csrfField() ?>
        <input type="hidden" name="add_category" value="1">
        <div class="col-md-5"><label class="form-label small fw-semibold text-light">Name (EN)</label><input type="text" name="name_en" class="form-control" required></div>
        <div class="col-md-5"><label class="form-label small fw-semibold text-light">Name (AR)</label><input type="text" name="name_ar" class="form-control"></div>
        <div class="col-md-2"><button type="submit" class="btn btn-accent w-100">Add</button></div>
      </form>
      <div class="surface-card rounded-4 p-4">
        <?php foreach ($categories as $c): ?>
          <div class="d-flex justify-content-between align-items-center py-2 border-bottom border-secondary border-opacity-25">
            <div><strong class="text-main"><?= e($c['name_en']) ?></strong> <span class="text-muted-custom small">· <?= e($c['name_ar']) ?></span></div>
            <form method="post" class="d-inline">
              <?= csrfField() ?>
              <input type="hidden" name="delete_id" value="<?= (int)$c['id'] ?>">
              <button type="submit" class="btn btn-sm btn-outline-danger" data-confirm="Delete this category?"><?= e(t('delete')) ?></button>
            </form>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
