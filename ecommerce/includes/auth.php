<?php
declare(strict_types=1);

function currentUser(PDO $pdo): ?array
{
    if (!empty($_SESSION['user_id'])) {
        $stmt = $pdo->prepare('SELECT id, full_name, email, phone, role, is_active FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([(int)$_SESSION['user_id']]);
        $user = $stmt->fetch();
        if ($user && (int)$user['is_active'] === 1) {
            return $user;
        }
        unset($_SESSION['user_id'], $_SESSION['user_role']);
    }

    if (!empty($_COOKIE['vespera_remember'])) {
        $tokenHash = hash('sha256', (string)$_COOKIE['vespera_remember']);
        $stmt = $pdo->prepare('SELECT id, full_name, email, phone, role, is_active FROM users WHERE remember_token = ? LIMIT 1');
        $stmt->execute([$tokenHash]);
        $user = $stmt->fetch();
        if ($user && (int)$user['is_active'] === 1) {
            session_regenerate_id(true);
            $_SESSION['user_id'] = (int)$user['id'];
            $_SESSION['user_role'] = $user['role'];
            return $user;
        }
    }

    return null;
}

function requireLogin(PDO $pdo): array
{
    $user = currentUser($pdo);
    if (!$user) {
        setFlash('warning', 'Please sign in to access this page.');
        redirect('auth/login.php');
    }
    return $user;
}

function requireAdmin(PDO $pdo): array
{
    $user = requireLogin($pdo);
    if ($user['role'] !== 'admin') {
        http_response_code(403);
        setFlash('danger', 'Unauthorized: Administrator privileges required.');
        redirect('user/dashboard.php');
    }
    return $user;
}
