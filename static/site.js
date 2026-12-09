/* dustindavis.me: theme toggle, mobile nav, copy-link. */
(() => {
  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const currentTheme = () => root.getAttribute('data-theme') || (darkQuery.matches ? 'dark' : 'light');

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      // Matching the OS again means "follow the OS" from now on
      if (theme === (darkQuery.matches ? 'dark' : 'light')) {
        localStorage.removeItem('theme');
        root.removeAttribute('data-theme');
      } else {
        localStorage.setItem('theme', theme);
      }
    } catch {
      // storage can be unavailable in private contexts; the attribute still applies
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });

    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('site-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
    }

    for (const button of document.querySelectorAll('[data-copy]')) {
      const label = button.querySelector('span');
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(button.dataset.copy);
          if (label) {
            label.textContent = 'Copied';
            setTimeout(() => {
              label.textContent = 'Copy link';
            }, 2000);
          }
        } catch {
          window.prompt('Copy this link', button.dataset.copy);
        }
      });
    }
  });
})();
