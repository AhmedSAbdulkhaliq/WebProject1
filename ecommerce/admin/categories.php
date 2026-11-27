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
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('categories')) ?></h1>
        <span class="sub font-mono"><?= count($categories) ?></span>
      </div>
    </div>

    <div class="dash-content">
      <div class="panel">
        <div class="panel-head"><h3><?= e(t('categories')) ?></h3></div>
        <div class="panel-body">
          <form method="post" class="row g-3 align-items-end">
            <?= csrfField() ?>
            <input type="hidden" name="add_category" value="1">
            <div class="col-md-5"><label class="form-label">Name (EN)</label><input type="text" name="name_en" class="form-control" required></div>
            <div class="col-md-5"><label class="form-label">Name (AR)</label><input type="text" name="name_ar" class="form-control"></div>
            <div class="col-md-2"><button type="submit" class="btn btn-primary w-100">Add</button></div>
          </form>
        </div>
      </div>

      <div class="panel">
        <div class="panel-body flush">
          <div class="table-wrap">
            <table class="table-nova table-responsive-stack">
              <thead>
                <tr>
                  <th>Name (EN)</th>
                  <th>Name (AR)</th>
                  <th class="text-end"><?= e(t('actions_label')) ?></th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($categories as $c): ?>
                  <tr>
                    <td data-label="Name (EN)"><strong><?= e($c['name_en']) ?></strong></td>
                    <td data-label="Name (AR)"><?= e($c['name_ar']) ?></td>
                    <td data-label="<?= e(t('actions_label')) ?>" class="text-end">
                      <form method="post" class="d-inline">
                        <?= csrfField() ?>
                        <input type="hidden" name="delete_id" value="<?= (int)$c['id'] ?>">
                        <button type="submit" class="btn btn-sm btn-outline-danger" data-confirm="Delete this category?"><?= e(t('delete')) ?></button>
                      </form>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
