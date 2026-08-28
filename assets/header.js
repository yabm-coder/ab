(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('[data-site-header]');
    var menuToggles = document.querySelectorAll('[data-menu-toggle]');
    var mobileMenu = document.querySelector('[data-mobile-menu]');
    var searchToggles = document.querySelectorAll('[data-search-toggle]');
    var searchPanel = document.querySelector('[data-search-panel]');
    var releaseMenuFocus = null;

    function updateHeaderScrollState() {
      if (!header || !header.classList.contains('site-header--transparent')) return;
      if (window.scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    if (header) {
      updateHeaderScrollState();
      window.addEventListener('scroll', window.AtelierMaroc.debounce(updateHeaderScrollState, 10), { passive: true });
    }

    function openMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.hidden = false;
      menuToggles.forEach(function (btn) { btn.setAttribute('aria-expanded', 'true'); });
      releaseMenuFocus = window.AtelierMaroc.trapFocus(mobileMenu.querySelector('.mobile-menu__panel'));
      document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.hidden = true;
      menuToggles.forEach(function (btn) { btn.setAttribute('aria-expanded', 'false'); });
      if (releaseMenuFocus) releaseMenuFocus();
      document.body.style.overflow = '';
    }

    menuToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (mobileMenu.hidden) openMobileMenu();
        else closeMobileMenu();
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileMenu && !mobileMenu.hidden) closeMobileMenu();
    });

    function toggleSearch() {
      if (!searchPanel) return;
      var isHidden = searchPanel.hidden;
      searchPanel.hidden = !isHidden;
      searchToggles.forEach(function (btn) { btn.setAttribute('aria-expanded', String(isHidden)); });
      if (isHidden) {
        var input = searchPanel.querySelector('input[type="search"]');
        if (input) input.focus();
      }
    }

    searchToggles.forEach(function (btn) {
      btn.addEventListener('click', toggleSearch);
    });
  });
})();
