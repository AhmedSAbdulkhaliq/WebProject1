<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
if (currentUser($pdo)) {
    redirect($_SESSION['user_role'] === 'admin' ? 'admin/dashboard.php' : 'user/dashboard.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $password = (string)($_POST['password'] ?? '');
    $remember = !empty($_POST['remember']);

    $stmt = $pdo->prepare('SELECT id, full_name, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        $error = 'Invalid email or password.';
    } elseif ((int)$user['is_active'] !== 1) {
        $error = 'Your account has been suspended by an administrator.';
    } else {
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['user_role'] = $user['role'];

        if ($remember) {
            $rawToken = bin2hex(random_bytes(32));
            $tokenHash = hash('sha256', $rawToken);
            $pdo->prepare('UPDATE users SET remember_token = ? WHERE id = ?')->execute([$tokenHash, $user['id']]);
            setcookie('vespera_remember', $rawToken, [
                'expires' => time() + (86400 * 30),
                'path' => '/',
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
        }

        setFlash('success', 'Welcome back, ' . $user['full_name']);
        redirect($user['role'] === 'admin' ? 'admin/dashboard.php' : 'user/dashboard.php');
    }
}

$pageTitle = t('login');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<div class="container py-5">
  <div class="row justify-content-center">
    <div class="col-md-6 col-lg-5">
      <div class="card border shadow-sm rounded-4 p-4">
        <h1 class="h4 fw-bold text-navy mb-3"><?= e(t('login')) ?></h1>
        <?php if ($error): ?>
          <div class="alert alert-danger small"><?= e($error) ?></div>
        <?php endif; ?>
        <form method="post" novalidate>
          <?= csrfField() ?>
          <div class="mb-3">
            <label for="email" class="form-label small fw-semibold"><?= e(t('email')) ?></label>
            <input type="email" class="form-control" id="email" name="email" required>
          </div>
          <div class="mb-3">
            <label for="password" class="form-label small fw-semibold"><?= e(t('password')) ?></label>
            <input type="password" class="form-control" id="password" name="password" required>
          </div>
          <div class="form-check mb-3">
            <input class="form-check-input" type="checkbox" id="remember" name="remember">
            <label class="form-check-label small" for="remember"><?= e(t('remember_me')) ?></label>
          </div>
          <button type="submit" class="btn btn-navy w-100 fw-semibold"><?= e(t('login')) ?></button>
        </form>
        <div class="mt-3 text-center small">
          <a href="<?= BASE_URL ?>/auth/signup.php" class="text-decoration-none"><?= e(t('signup')) ?></a>
        </div>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
