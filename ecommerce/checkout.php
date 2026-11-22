<?php
declare(strict_types=1);
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pdo = getPDO();
$cart = $_SESSION['cart'] ?? [];
$authUser = currentUser($pdo);
$settings = getStoreSettings($pdo);
$confirmedOrderNumber = null;
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $name = trim((string)($_POST['customer_name'] ?? ''));
    $email = strtolower(trim((string)($_POST['customer_email'] ?? '')));
    $phone = trim((string)($_POST['customer_phone'] ?? ''));
    $address = trim((string)($_POST['shipping_address'] ?? ''));
    $city = trim((string)($_POST['shipping_city'] ?? ''));
    $postal = trim((string)($_POST['postal_code'] ?? ''));
    $notes = trim((string)($_POST['notes'] ?? ''));

    if (empty($cart)) {
        $error = 'Your shopping bag is empty.';
    } elseif (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($phone) < 6 || mb_strlen($address) < 5 || mb_strlen($city) < 2) {
        $error = 'Please complete all required delivery fields.';
    } else {
        try {
            // Transactional Stock-Safe COD Order Placement
            $pdo->beginTransaction();

            $subtotal = 0.0;
            $lineItems = [];

            foreach ($cart as $pid => $qty) {
                $pid = (int)$pid;
                $qty = (int)$qty;
                $lockStmt = $pdo->prepare('SELECT id, name_en, name_ar, price, stock FROM products WHERE id = ? FOR UPDATE');
                $lockStmt->execute([$pid]);
                $prod = $lockStmt->fetch();

                if (!$prod || $qty <= 0 || (int)$prod['stock'] < $qty) {
                    throw new RuntimeException('Insufficient stock for one or more items in your bag.');
                }

                $upd = $pdo->prepare('UPDATE products SET stock = stock - ?, popularity_score = popularity_score + ? WHERE id = ? AND stock >= ?');
                $upd->execute([$qty, $qty * 5, $pid, $qty]);
                if ($upd->rowCount() !== 1) {
                    throw new RuntimeException('Stock changed during checkout. Please review your bag.');
                }

                $lineTotal = (float)$prod['price'] * $qty;
                $subtotal += $lineTotal;
                $lineItems[] = [
                    'product_id' => $pid,
                    'name_en' => $prod['name_en'],
                    'name_ar' => $prod['name_ar'],
                    'unit_price' => (float)$prod['price'],
                    'quantity' => $qty,
                    'line_total' => $lineTotal,
                ];
            }

            $shippingFee = ($subtotal >= (float)$settings['free_shipping_threshold']) ? 0.0 : (float)$settings['flat_shipping_fee'];
            $total = $subtotal + $shippingFee;
            $orderNumber = 'VSP-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));

            $orderStmt = $pdo->prepare('INSERT INTO orders (order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, shipping_city, postal_code, notes, payment_method, status, subtotal, shipping_fee, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, "COD", "pending", ?, ?, ?)');
            $orderStmt->execute([
                $orderNumber,
                $authUser['id'] ?? null,
                $name,
                $email,
                $phone,
                $address,
                $city,
                $postal ?: null,
                $notes ?: null,
                $subtotal,
                $shippingFee,
                $total,
            ]);
            $orderId = (int)$pdo->lastInsertId();

            $itemStmt = $pdo->prepare('INSERT INTO order_items (order_id, product_id, product_name_en, product_name_ar, unit_price, quantity, line_total) VALUES (?, ?, ?, ?, ?, ?, ?)');
            foreach ($lineItems as $li) {
                $itemStmt->execute([
                    $orderId,
                    $li['product_id'],
                    $li['name_en'],
                    $li['name_ar'],
                    $li['unit_price'],
                    $li['quantity'],
                    $li['line_total'],
                ]);
            }

            $pdo->commit();
            $_SESSION['cart'] = [];
            $confirmedOrderNumber = $orderNumber;
        } catch (Throwable $ex) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            $error = $ex->getMessage();
        }
    }
}

$pageTitle = t('checkout_title');
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<section class="container py-5">
  <?php if ($confirmedOrderNumber): ?>
    <div class="surface-card rounded-4 p-5 mx-auto" style="max-width:640px;">
      <h1 class="h3 fw-bold text-emerald mb-2"><?= e(t('order_confirmed')) ?></h1>
      <p class="text-muted-custom mb-3">Cash on Delivery order placed successfully. Reference: <strong class="font-mono text-main"><?= e($confirmedOrderNumber) ?></strong></p>
      <a href="<?= BASE_URL ?>/shop.php" class="btn btn-accent"><?= e(t('shop')) ?></a>
    </div>
  <?php else: ?>
    <h1 class="h2 fw-bold text-main mb-4"><?= e(t('checkout_title')) ?></h1>
    <?php if ($error): ?>
      <div class="alert alert-danger"><?= e($error) ?></div>
    <?php endif; ?>
    <form method="post" class="row g-4">
      <?= csrfField() ?>
      <div class="col-lg-8">
        <div class="surface-card rounded-4 p-4 row g-3">
          <div class="col-md-6">
            <label class="form-label small fw-semibold text-light"><?= e(t('full_name')) ?></label>
            <input type="text" name="customer_name" class="form-control" value="<?= e($authUser['full_name'] ?? '') ?>" required>
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold text-light"><?= e(t('email')) ?></label>
            <input type="email" name="customer_email" class="form-control" value="<?= e($authUser['email'] ?? '') ?>" required>
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold text-light"><?= e(t('phone')) ?></label>
            <input type="tel" name="customer_phone" class="form-control" value="<?= e($authUser['phone'] ?? '') ?>" required>
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold text-light"><?= e(t('city')) ?></label>
            <input type="text" name="shipping_city" class="form-control" required>
          </div>
          <div class="col-md-8">
            <label class="form-label small fw-semibold text-light"><?= e(t('address')) ?></label>
            <input type="text" name="shipping_address" class="form-control" required>
          </div>
          <div class="col-md-4">
            <label class="form-label small fw-semibold text-light"><?= e(t('postal_code')) ?></label>
            <input type="text" name="postal_code" class="form-control">
          </div>
          <div class="col-12">
            <label class="form-label small fw-semibold text-light"><?= e(t('notes')) ?></label>
            <textarea name="notes" rows="2" class="form-control"></textarea>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="surface-card rounded-4 p-4">
          <h2 class="h5 fw-bold text-main mb-2">Cash on Delivery (COD)</h2>
          <p class="small text-muted-custom mb-4">Pay in cash upon delivery at your doorstep.</p>
          <button type="submit" class="btn btn-teal w-100"><?= e(t('place_order')) ?></button>
        </div>
      </div>
    </form>
  <?php endif; ?>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
