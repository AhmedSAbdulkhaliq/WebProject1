<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

$pdo = getPDO();
if (currentUser($pdo)) {
    redirect('user/dashboard.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $fullName = trim((string)($_POST['full_name'] ?? ''));
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $phone = trim((string)($_POST['phone'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    $confirm = (string)($_POST['confirm_password'] ?? '');

    if (mb_strlen($fullName) < 2) {
        $error = 'Full name is required.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Please enter a valid email address.';
    } elseif (strlen($password) < 8 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/[0-9]/', $password)) {
        $error = 'Password must be at least 8 characters and contain letters and numbers.';
    } elseif ($password !== $confirm) {
        $error = 'Passwords do not match.';
    } else {
        $check = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $check->execute([$email]);
        if ($check->fetch()) {
            $error = 'An account with this email already exists.';
        } else {
            // Strictly force role = 'customer' on public signup
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $insert = $pdo->prepare('INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, "customer")');
            $insert->execute([$fullName, $email, $phone ?: null, $hash]);

            session_regenerate_id(true);
            $_SESSION['user_id'] = (int)$pdo->lastInsertId();
            $_SESSION['user_role'] = 'customer';
            setFlash('success', 'Account created successfully.');
            redirect('user/dashboard.php');
        }
    }
}

$pageTitle = t('signup');
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>
<section class="hero-atmosphere py-5">
  <div class="container py-4">
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <div class="glass-card rounded-4 p-4 p-sm-5">
          <div class="small fw-semibold text-emerald mb-1"><i class="bi bi-lock me-1"></i><?= e(t('brand')) ?></div>
          <h1 class="h4 fw-bold text-main mb-3"><?= e(t('signup')) ?></h1>
          <?php if ($error): ?>
            <div class="alert alert-danger small"><?= e($error) ?></div>
          <?php endif; ?>
          <form method="post">
            <?= csrfField() ?>
            <div class="mb-3">
              <label for="full_name" class="form-label small fw-semibold text-light"><?= e(t('full_name')) ?></label>
              <input type="text" class="form-control" id="full_name" name="full_name" required>
            </div>
            <div class="mb-3">
              <label for="email" class="form-label small fw-semibold text-light"><?= e(t('email')) ?></label>
              <input type="email" class="form-control" id="email" name="email" required>
            </div>
            <div class="mb-3">
              <label for="phone" class="form-label small fw-semibold text-light"><?= e(t('phone')) ?></label>
              <input type="tel" class="form-control" id="phone" name="phone">
            </div>
            <div class="mb-3">
              <label for="password" class="form-label small fw-semibold text-light"><?= e(t('password')) ?></label>
              <div class="input-group">
                <input type="password" class="form-control" id="password" name="password" minlength="8" required>
                <button class="btn btn-outline-secondary" type="button" data-toggle-password="password" aria-label="Show password">
                  <i class="bi bi-eye"></i>
                </button>
              </div>
            </div>
            <div class="mb-4">
              <label for="confirm_password" class="form-label small fw-semibold text-light"><?= e(t('confirm_password')) ?></label>
              <div class="input-group">
                <input type="password" class="form-control" id="confirm_password" name="confirm_password" minlength="8" required>
                <button class="btn btn-outline-secondary" type="button" data-toggle-password="confirm_password" aria-label="Show confirm password">
                  <i class="bi bi-eye"></i>
                </button>
              </div>
            </div>
            <button type="submit" class="btn btn-accent w-100 fw-semibold"><?= e(t('signup')) ?></button>
          </form>
          <div class="mt-4 pt-3 border-top border-secondary border-opacity-25 text-center small">
            <a href="<?= BASE_URL ?>/auth/login.php" class="text-decoration-none text-accent fw-semibold"><?= e(t('login')) ?></a>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
