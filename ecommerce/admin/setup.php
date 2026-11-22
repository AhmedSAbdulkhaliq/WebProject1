<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';

$pdo = getPDO();
$adminExists = (int)$pdo->query('SELECT COUNT(*) FROM users WHERE role = "admin"')->fetchColumn() > 0;
if ($adminExists) {
    setFlash('info', 'An administrator account already exists. Please sign in.');
    redirect('auth/login.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $fullName = trim((string)($_POST['full_name'] ?? ''));
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $password = (string)($_POST['password'] ?? '');
    $confirm = (string)($_POST['confirm_password'] ?? '');

    if (mb_strlen($fullName) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Valid administrator name and email are required.';
    } elseif (strlen($password) < 8 || $password !== $confirm) {
        $error = 'Password must be at least 8 characters and match confirmation.';
    } else {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, "admin")');
        $stmt->execute([$fullName, $email, $hash]);
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$pdo->lastInsertId();
        $_SESSION['user_role'] = 'admin';
        setFlash('success', 'Initial administrator account created.');
        redirect('admin/dashboard.php');
    }
}

$pageTitle = 'First-Run Admin Setup';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<section class="hero-atmosphere py-5">
  <div class="container py-4">
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <div class="glass-card rounded-4 p-4 p-sm-5">
          <div class="small fw-semibold text-emerald mb-1"><i class="bi bi-shield-check me-1"></i><?= e(t('brand')) ?></div>
          <h1 class="h4 fw-bold text-main mb-2">Initial Administrator Setup</h1>
          <p class="small text-muted-custom mb-3">Create the first administrator account. This setup route locks automatically once complete.</p>
          <?php if ($error): ?><div class="alert alert-danger small"><?= e($error) ?></div><?php endif; ?>
          <form method="post">
            <?= csrfField() ?>
            <div class="mb-3"><label class="form-label small fw-semibold text-light"><?= e(t('full_name')) ?></label><input type="text" name="full_name" class="form-control" required></div>
            <div class="mb-3"><label class="form-label small fw-semibold text-light"><?= e(t('email')) ?></label><input type="email" name="email" class="form-control" required></div>
            <div class="mb-3">
              <label for="adm_pw" class="form-label small fw-semibold text-light"><?= e(t('password')) ?></label>
              <div class="input-group">
                <input type="password" id="adm_pw" name="password" class="form-control" minlength="8" required>
                <button class="btn btn-outline-secondary" type="button" data-toggle-password="adm_pw" aria-label="Show password"><i class="bi bi-eye"></i></button>
              </div>
            </div>
            <div class="mb-4">
              <label for="adm_pw_conf" class="form-label small fw-semibold text-light"><?= e(t('confirm_password')) ?></label>
              <div class="input-group">
                <input type="password" id="adm_pw_conf" name="confirm_password" class="form-control" minlength="8" required>
                <button class="btn btn-outline-secondary" type="button" data-toggle-password="adm_pw_conf" aria-label="Show confirm password"><i class="bi bi-eye"></i></button>
              </div>
            </div>
            <button type="submit" class="btn btn-teal w-100 fw-bold">Create Administrator</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
