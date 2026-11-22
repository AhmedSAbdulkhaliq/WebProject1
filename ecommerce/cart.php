<?php
declare(strict_types=1);
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pdo = getPDO();
$_SESSION['cart'] = $_SESSION['cart'] ?? [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $action = (string)($_POST['action'] ?? '');
    $productId = (int)($_POST['product_id'] ?? 0);
    $qty = max(1, (int)($_POST['quantity'] ?? 1));

    if ($action === 'add' && $productId > 0) {
        $stmt = $pdo->prepare('SELECT stock FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$productId]);
        $row = $stmt->fetch();
        if ($row && (int)$row['stock'] > 0) {
            $current = (int)($_SESSION['cart'][$productId] ?? 0);
            $_SESSION['cart'][$productId] = min((int)$row['stock'], $current + $qty);
            setFlash('success', 'Item added to shopping bag.');
        }
        redirect('cart.php');
    } elseif ($action === 'update' && $productId > 0) {
        $newQty = (int)($_POST['quantity'] ?? 0);
        if ($newQty <= 0) {
            unset($_SESSION['cart'][$productId]);
        } else {
            $_SESSION['cart'][$productId] = $newQty;
        }
        redirect('cart.php');
    } elseif ($action === 'remove' && $productId > 0) {
        unset($_SESSION['cart'][$productId]);
        redirect('cart.php');
    }
}

$settings = getStoreSettings($pdo);
$items = [];
$subtotal = 0.0;

if (!empty($_SESSION['cart'])) {
    $ids = array_keys($_SESSION['cart']);
    $placeholders = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id IN ($placeholders)");
    $stmt->execute($ids);
    foreach ($stmt->fetchAll() as $prod) {
        $q = min((int)$prod['stock'], (int)$_SESSION['cart'][$prod['id']]);
        if ($q <= 0) continue;
        $lineTotal = (float)$prod['price'] * $q;
        $subtotal += $lineTotal;
        $items[] = ['product' => $prod, 'qty' => $q, 'line_total' => $lineTotal];
    }
}

$shipping = ($subtotal === 0.0 || $subtotal >= (float)$settings['free_shipping_threshold']) ? 0.0 : (float)$settings['flat_shipping_fee'];
$total = $subtotal + $shipping;

$pageTitle = t('shopping_bag');
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<section class="container py-5">
  <h1 class="h2 fw-bold text-main mb-4"><?= e(t('shopping_bag')) ?></h1>
  <?php if (empty($items)): ?>
    <div class="surface-card rounded-4 p-5 text-center">
      <p class="text-muted-custom mb-3"><?= e(t('empty_bag')) ?></p>
      <a href="<?= BASE_URL ?>/shop.php" class="btn btn-accent"><?= e(t('shop')) ?></a>
    </div>
  <?php else: ?>
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="surface-card rounded-4 p-4 table-responsive">
          <table class="table align-middle table-responsive-stack mb-0">
            <thead>
              <tr class="small text-muted-custom">
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th class="text-end">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($items as $entry): $p = $entry['product']; ?>
                <tr>
                  <td data-label="Product" class="fw-semibold text-main"><?= e(localizedField($p, 'name')) ?></td>
                  <td data-label="Price" class="font-mono">$<?= number_format((float)$p['price'], 2) ?></td>
                  <td data-label="Qty">
                    <form method="post" class="d-inline-flex gap-1">
                      <?= csrfField() ?>
                      <input type="hidden" name="action" value="update">
                      <input type="hidden" name="product_id" value="<?= (int)$p['id'] ?>">
                      <input type="number" name="quantity" value="<?= (int)$entry['qty'] ?>" min="1" max="<?= (int)$p['stock'] ?>" class="form-control form-control-sm font-mono" style="width:75px">
                      <button type="submit" class="btn btn-sm btn-outline-light">Update</button>
                    </form>
                  </td>
                  <td data-label="Total" class="text-end font-mono fw-semibold text-emerald">$<?= number_format($entry['line_total'], 2) ?></td>
                  <td class="text-end">
                    <form method="post" class="d-inline">
                      <?= csrfField() ?>
                      <input type="hidden" name="action" value="remove">
                      <input type="hidden" name="product_id" value="<?= (int)$p['id'] ?>">
                      <button type="submit" class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i></button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="surface-card rounded-4 p-4">
          <h2 class="h5 fw-bold text-main mb-3">Summary</h2>
          <div class="d-flex justify-content-between small text-muted-custom mb-2"><span><?= e(t('subtotal')) ?></span><span class="font-mono text-main">$<?= number_format($subtotal, 2) ?></span></div>
          <div class="d-flex justify-content-between small text-muted-custom mb-3"><span><?= e(t('shipping')) ?></span><span class="font-mono text-emerald"><?= $shipping === 0.0 ? e(t('free')) : '$' . number_format($shipping, 2) ?></span></div>
          <div class="d-flex justify-content-between fw-bold border-top border-secondary border-opacity-25 pt-3 mb-4 text-main"><span><?= e(t('total')) ?></span><span class="font-mono">$<?= number_format($total, 2) ?></span></div>
          <a href="<?= BASE_URL ?>/checkout.php" class="btn btn-teal w-100"><?= e(t('proceed_checkout')) ?></a>
        </div>
      </div>
    </div>
  <?php endif; ?>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
