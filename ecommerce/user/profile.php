<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
$user = requireLogin($pdo);
$isCustomerLayout = true;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    if (isset($_POST['save_profile'])) {
        $name = trim((string)($_POST['full_name'] ?? ''));
        $phone = trim((string)($_POST['phone'] ?? ''));
        if (mb_strlen($name) >= 2) {
            $pdo->prepare('UPDATE users SET full_name = ?, phone = ? WHERE id = ?')->execute([$name, $phone ?: null, $user['id']]);
            setFlash('success', 'Profile updated.');
            redirect('user/profile.php');
        }
    } elseif (isset($_POST['change_password'])) {
        $current = (string)($_POST['current_password'] ?? '');
        $next = (string)($_POST['new_password'] ?? '');
        $confirm = (string)($_POST['confirm_password'] ?? '');
        $stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = ?');
        $stmt->execute([$user['id']]);
        $row = $stmt->fetch();
        if (!$row || !password_verify($current, $row['password_hash'])) {
            setFlash('danger', 'Current password is incorrect.');
        } elseif (strlen($next) < 8 || $next !== $confirm) {
            setFlash('danger', 'New password must be at least 8 characters and match confirmation.');
        } else {
            $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($next, PASSWORD_DEFAULT), $user['id']]);
            setFlash('success', 'Password changed successfully.');
        }
        redirect('user/profile.php');
    }
}

$pageTitle = t('profile');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="dash-shell">
  <?php require __DIR__ . '/../includes/sidebar.php'; ?>
  <div class="dash-main">
    <div class="dash-topbar">
      <button type="button" class="dash-toggle" id="dashToggle" aria-label="Toggle menu"><i class="bi bi-list"></i></button>
      <div>
        <h1><?= e(t('profile')) ?></h1>
        <span class="sub"><?= e($user['email']) ?></span>
      </div>
    </div>

    <div class="dash-content">
      <div class="row g-4">
        <div class="col-md-6">
          <div class="panel">
            <div class="panel-head"><h3><?= e(t('profile')) ?></h3></div>
            <form method="post" class="panel-body d-grid gap-3">
              <?= csrfField() ?>
              <input type="hidden" name="save_profile" value="1">
              <div>
                <label class="form-label"><?= e(t('full_name')) ?></label>
                <input type="text" name="full_name" class="form-control" value="<?= e($user['full_name']) ?>" required>
              </div>
              <div>
                <label class="form-label"><?= e(t('email')) ?></label>
                <input type="email" class="form-control" value="<?= e($user['email']) ?>" disabled>
              </div>
              <div>
                <label class="form-label"><?= e(t('phone')) ?></label>
                <input type="tel" name="phone" class="form-control" value="<?= e($user['phone']) ?>">
              </div>
              <div>
                <button type="submit" class="btn btn-primary"><?= e(t('save_changes')) ?></button>
              </div>
            </form>
          </div>
        </div>

        <div class="col-md-6">
          <div class="panel">
            <div class="panel-head"><h3><?= e(t('change_password')) ?></h3></div>
            <form method="post" class="panel-body d-grid gap-3">
              <?= csrfField() ?>
              <input type="hidden" name="change_password" value="1">
              <div>
                <label class="form-label"><?= e(t('current_password')) ?></label>
                <input type="password" name="current_password" class="form-control" required>
              </div>
              <div>
                <label for="new_pw_field" class="form-label"><?= e(t('new_password')) ?></label>
                <div class="input-group-nova">
                  <i class="bi bi-lock input-icon"></i>
                  <input type="password" id="new_pw_field" name="new_password" class="form-control" minlength="8" required>
                  <button class="input-toggle" type="button" data-toggle-password="new_pw_field" aria-label="Show new password"><i class="bi bi-eye"></i></button>
                </div>
              </div>
              <div>
                <label class="form-label"><?= e(t('confirm_password')) ?></label>
                <input type="password" name="confirm_password" class="form-control" minlength="8" required>
              </div>
              <div>
                <button type="submit" class="btn btn-emerald"><?= e(t('update_password')) ?></button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
