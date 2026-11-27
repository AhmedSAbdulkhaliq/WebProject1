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

  // Auto-dismiss flash toasts
  document.querySelectorAll('.flash').forEach((flash) => {
    const closeBtn = flash.querySelector('.flash-close');
    const dismiss = () => {
      flash.classList.add('hide');
      window.setTimeout(() => flash.remove(), 260);
    };
    if (closeBtn) closeBtn.addEventListener('click', dismiss);
    window.setTimeout(dismiss, 5000);
  });

  // Mobile storefront navigation drawer
  const mobileNav = document.getElementById('mobileNav');
  const navToggle = document.getElementById('navToggle');
  const navClose = document.getElementById('navClose');
  const navBackdrop = document.getElementById('navBackdrop');
  if (mobileNav && navToggle) {
    const openNav = () => mobileNav.classList.add('open');
    const closeNav = () => mobileNav.classList.remove('open');
    navToggle.addEventListener('click', openNav);
    if (navClose) navClose.addEventListener('click', closeNav);
    if (navBackdrop) navBackdrop.addEventListener('click', closeNav);
  }

  // Mobile dashboard sidebar drawer
  const dashSidebar = document.getElementById('dashSidebar');
  const dashToggle = document.getElementById('dashToggle');
  const dashBackdrop = document.getElementById('dashBackdrop');
  if (dashSidebar && dashToggle) {
    const closeDash = () => {
      dashSidebar.classList.remove('open');
      if (dashBackdrop) dashBackdrop.classList.remove('open');
    };
    dashToggle.addEventListener('click', () => {
      dashSidebar.classList.toggle('open');
      if (dashBackdrop) dashBackdrop.classList.toggle('open');
    });
    if (dashBackdrop) dashBackdrop.addEventListener('click', closeDash);
  }

  // Quantity +/- controls
  document.querySelectorAll('.qty-control').forEach((ctrl) => {
    const input = ctrl.querySelector('input[type="number"]');
    const dec = ctrl.querySelector('[data-qty-dec]');
    const inc = ctrl.querySelector('[data-qty-inc]');
    if (!input) return;
    if (dec) {
      dec.addEventListener('click', () => {
        const min = Number(input.getAttribute('min') || 1);
        input.value = String(Math.max(min, Number(input.value || 1) - 1));
      });
    }
    if (inc) {
      inc.addEventListener('click', () => {
        const max = Number(input.getAttribute('max') || 999);
        input.value = String(Math.min(max, Number(input.value || 1) + 1));
      });
    }
  });
});
