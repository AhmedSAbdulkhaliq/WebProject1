document.addEventListener('DOMContentLoaded', () => {
  // Confirmation dialogs for destructive actions
  document.querySelectorAll('[data-confirm]').forEach((el) => {
    el.addEventListener('click', (event) => {
      const msg = el.getAttribute('data-confirm') || 'Confirm this action?';
      if (!window.confirm(msg)) {
        event.preventDefault();
      }
    });
  });

  // Password visibility toggle buttons
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const isPassword = input.getAttribute('type') === 'password';
      input.setAttribute('type', isPassword ? 'text' : 'password');
      btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.toggle('bi-eye', !isPassword);
        icon.classList.toggle('bi-eye-slash', isPassword);
      }
    });
  });

  // Auto-dismiss flash alerts
  document.querySelectorAll('.alert-dismissible').forEach((alert) => {
    window.setTimeout(() => {
      alert.classList.remove('show');
    }, 5000);
  });
});
