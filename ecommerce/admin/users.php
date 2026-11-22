<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
$admin = requireAdmin($pdo);
$isAdminLayout = true;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['toggle_user_id'])) {
    verifyCsrfOrFail();
    $targetId = (int)$_POST['toggle_user_id'];
    if ($targetId === (int)$admin['id']) {
        setFlash('danger', 'You cannot deactivate your own active administrator account.');
    } else {
        $pdo->prepare('UPDATE users SET is_active = NOT is_active WHERE id = ?')->execute([$targetId]);
        setFlash('success', 'User status updated.');
    }
    redirect('admin/users.php');
}

$users = $pdo->query('SELECT id, full_name, email, role, is_active, created_at FROM users ORDER BY created_at DESC')->fetchAll();
$pageTitle = t('users');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row g-4">
    <div class="col-lg-3"><?php require __DIR__ . '/../includes/sidebar.php'; ?></div>
    <div class="col-lg-9">
      <div class="surface-card rounded-4 p-4 table-responsive">
        <h1 class="h4 fw-bold text-main mb-4"><?= e(t('users')) ?></h1>
        <table class="table align-middle mb-0">
          <thead><tr class="small text-muted-custom"><th>Name</th><th>Email</th><th>Role</th><th class="text-end">Account</th></tr></thead>
          <tbody>
            <?php foreach ($users as $u): ?>
              <tr>
                <td class="fw-semibold text-main"><?= e($u['full_name']) ?></td>
                <td class="small text-muted-custom"><?= e($u['email']) ?></td>
                <td class="font-mono small text-uppercase text-accent"><?= e($u['role']) ?></td>
                <td class="text-end">
                  <form method="post" class="d-inline">
                    <?= csrfField() ?>
                    <input type="hidden" name="toggle_user_id" value="<?= (int)$u['id'] ?>">
                    <button type="submit" class="btn btn-sm <?= (int)$u['is_active'] === 1 ? 'btn-outline-info' : 'btn-outline-secondary' ?>">
                      <?= (int)$u['is_active'] === 1 ? 'Active' : 'Suspended' ?>
                    </button>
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
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
