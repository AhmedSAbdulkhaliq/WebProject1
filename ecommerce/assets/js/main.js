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

  // Auto-dismiss flash alerts
  document.querySelectorAll('.alert-dismissible').forEach((alert) => {
    window.setTimeout(() => {
      alert.classList.remove('show');
    }, 5000);
  });
});
