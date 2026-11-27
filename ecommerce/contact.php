<?php
declare(strict_types=1);
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pdo = getPDO();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfOrFail();
    $name = trim((string)($_POST['name'] ?? ''));
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $subject = trim((string)($_POST['subject'] ?? 'General Inquiry'));
    $message = trim((string)($_POST['message'] ?? ''));

    if (mb_strlen($name) >= 2 && filter_var($email, FILTER_VALIDATE_EMAIL) && mb_strlen($message) >= 5) {
        $stmt = $pdo->prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)');
        $stmt->execute([$name, $email, $subject, $message]);
        setFlash('success', 'Message received. Our concierge team will respond shortly.');
        redirect('contact.php');
    }
    setFlash('danger', 'Please complete all fields.');
}

$pageTitle = t('contact');
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<section class="container py-5">
  <div class="row justify-content-center">
    <div class="col-lg-7">
      <div class="surface-card rounded-4 p-4 p-lg-5">
        <h1 class="h3 fw-bold text-main mb-3"><?= e(t('contact')) ?></h1>
        <form action="https://formspree.io/f/xvzeewpo"  method="post">
          <?= csrfField() ?>
          <div class="mb-3"><label class="form-label small fw-semibold text-light"><?= e(t('full_name')) ?></label><input type="text" name="name" class="form-control" required></div>
          <div class="mb-3"><label class="form-label small fw-semibold text-light"><?= e(t('email')) ?></label><input type="email" name="email" class="form-control" required></div>
          <div class="mb-3"><label class="form-label small fw-semibold text-light">Subject</label><input type="text" name="subject" class="form-control" required></div>
          <div class="mb-3"><label class="form-label small fw-semibold text-light">Message</label><textarea name="message" rows="4" class="form-control" required></textarea></div>
          <button type="submit" class="btn btn-accent fw-semibold">Send Message</button>
        </form>
        <div id="form-status" class="mt-3"></div>

<script>
  const form = document.querySelector('form[action*="formspree.io"]');
  const statusBox = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const formData = new FormData(form);

      try {
        const response = await fetch(form.action, {
          method: form.method || 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          statusBox.innerHTML = '<div class="alert alert-success">تم إرسال رسالتك بنجاح!</div>';
          form.reset();
        } else {
          statusBox.innerHTML = '<div class="alert alert-danger">حصلت مشكلة أثناء الإرسال، حاول تاني.</div>';
        }
      } catch (error) {
        statusBox.innerHTML = '<div class="alert alert-danger">تعذر الاتصال، تأكد من الإنترنت وحاول تاني.</div>';
      }
    });
  }
</script>
      </div>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
