<?php
declare(strict_types=1);
$pageTitle = $pageTitle ?? APP_NAME;
$isRtl = TEXT_DIR === 'rtl';
?>
<!doctype html>
<html lang="<?= e(CURRENT_LANG) ?>" dir="<?= e(TEXT_DIR) ?>" data-bs-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($pageTitle) ?> — <?= e(t('brand')) ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
  <?php if ($isRtl): ?>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css">
  <?php else: ?>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <?php endif; ?>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
  <link rel="stylesheet" href="<?= BASE_URL ?>/assets/css/style.css">
  <link rel="stylesheet" href="<?= BASE_URL ?>/assets/css/responsive.css">
  <?php if (!empty($isAdminLayout) || !empty($isCustomerLayout)): ?>
    <link rel="stylesheet" href="<?= BASE_URL ?>/assets/css/admin.css">
  <?php endif; ?>
</head>
<body class="d-flex flex-column min-vh-100">
  <div class="page-loader" id="pageLoader" aria-hidden="true">
    <div class="spinner-border text-primary" role="status"></div>
  </div>
