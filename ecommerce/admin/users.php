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
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('users')) ?></h1>
        <span class="sub font-mono"><?= count($users) ?></span>
      </div>
    </div>

    <div class="dash-content">
      <div class="panel">
        <div class="panel-head"><h3><?= e(t('users')) ?></h3></div>
        <div class="panel-body flush">
          <div class="table-wrap">
            <table class="table-nova table-responsive-stack">
              <thead>
                <tr>
                  <th><?= e(t('full_name')) ?></th>
                  <th><?= e(t('email')) ?></th>
                  <th>Role</th>
                  <th class="text-end"><?= e(t('account')) ?></th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($users as $u): ?>
                  <tr>
                    <td data-label="<?= e(t('full_name')) ?>"><strong><?= e($u['full_name']) ?></strong></td>
                    <td data-label="<?= e(t('email')) ?>"><?= e($u['email']) ?></td>
                    <td data-label="Role"><span class="badge-nova badge-soft <?= $u['role'] === 'admin' ? 'badge-primary' : 'badge-secondary' ?> font-mono text-uppercase"><?= e($u['role']) ?></span></td>
                    <td data-label="<?= e(t('account')) ?>" class="text-end">
                      <form method="post" class="d-inline">
                        <?= csrfField() ?>
                        <input type="hidden" name="toggle_user_id" value="<?= (int)$u['id'] ?>">
                        <button type="submit" class="btn btn-sm <?= (int)$u['is_active'] === 1 ? 'btn-outline-info' : 'btn-outline-danger' ?>">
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
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
