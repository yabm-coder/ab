(function () {
  'use strict';

  function debounce(fn, wait) {
    var timeout;
    return function () {
      var args = arguments;
      var context = this;
      clearTimeout(timeout);
      timeout = setTimeout(function () { fn.apply(context, args); }, wait || 150);
    };
  }

  function trapFocus(container, elementToFocus) {
    var focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    var focusable = container.querySelectorAll(focusableSelectors);
    if (focusable.length === 0) return function () {};
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    function handleKeydown(event) {
      if (event.key !== 'Tab') return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    container.addEventListener('keydown', handleKeydown);
    (elementToFocus || first).focus();

    return function releaseFocus() {
      container.removeEventListener('keydown', handleKeydown);
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var yearEl = document.querySelector('[data-current-year]');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* Header scroll state */
    var header = document.querySelector('[data-site-header]');
    function updateHeaderScrollState() {
      if (!header || !header.classList.contains('site-header--transparent')) return;
      if (window.scrollY > 40) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    }
    if (header) {
      updateHeaderScrollState();
      window.addEventListener('scroll', debounce(updateHeaderScrollState, 10), { passive: true });
    }

    /* Mobile menu */
    var menuToggles = document.querySelectorAll('[data-menu-toggle]');
    var mobileMenu = document.querySelector('[data-mobile-menu]');
    var releaseMenuFocus = null;

    function openMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.hidden = false;
      menuToggles.forEach(function (btn) { btn.setAttribute('aria-expanded', 'true'); });
      releaseMenuFocus = trapFocus(mobileMenu.querySelector('.mobile-menu__panel'));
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

    /* Search panel */
    var searchToggles = document.querySelectorAll('[data-search-toggle]');
    var searchPanel = document.querySelector('[data-search-panel]');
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
    searchToggles.forEach(function (btn) { btn.addEventListener('click', toggleSearch); });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (mobileMenu && !mobileMenu.hidden) closeMobileMenu();
      if (cartDrawer && cartDrawer.hasAttribute('data-open')) closeCart();
    });

    /* Scroll reveal animations */
    var animateTargets = document.querySelectorAll('[data-animate]');
    if (animateTargets.length) {
      if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
        );
        animateTargets.forEach(function (el) { observer.observe(el); });
      } else {
        animateTargets.forEach(function (el) { el.classList.add('is-visible'); });
      }
    }

    /* Demo cart drawer (visual only — no real checkout in this preview) */
    var cartDrawer = document.getElementById('CartDrawer');
    var cartToggles = document.querySelectorAll('[data-cart-toggle]');
    var cartEmpty = document.querySelector('[data-cart-empty]');
    var cartItemsList = document.querySelector('[data-cart-items]');
    var cartFooter = document.querySelector('[data-cart-footer]');
    var cartCount = document.querySelector('[data-cart-count]');
    var cartSubtotal = document.querySelector('[data-cart-subtotal]');
    var releaseCartFocus = null;
    var demoCart = [];

    function parsePrice(text) {
      return parseFloat(text.replace(/[^\d,.]/g, '').replace(',', '.')) || 0;
    }

    function formatPrice(amount) {
      return '€' + amount.toFixed(2).replace('.', ',');
    }

    function renderCart() {
      if (!cartItemsList) return;
      cartItemsList.innerHTML = '';
      if (demoCart.length === 0) {
        cartEmpty.hidden = false;
        cartItemsList.hidden = true;
        cartFooter.hidden = true;
        cartCount.textContent = '0';
        cartCount.hidden = true;
        return;
      }
      cartEmpty.hidden = true;
      cartItemsList.hidden = false;
      cartFooter.hidden = false;

      var subtotal = 0;
      demoCart.forEach(function (item) {
        subtotal += item.price;
        var li = document.createElement('li');
        li.className = 'cart-drawer__item';
        li.innerHTML =
          '<span class="cart-drawer__item-title">' + item.name + '</span>' +
          '<span class="cart-drawer__item-price">' + formatPrice(item.price) + '</span>';
        cartItemsList.appendChild(li);
      });
      cartSubtotal.textContent = formatPrice(subtotal);
      cartCount.textContent = String(demoCart.length);
      cartCount.hidden = false;
    }

    function openCart() {
      if (!cartDrawer) return;
      cartDrawer.setAttribute('data-open', '');
      cartDrawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      var panel = cartDrawer.querySelector('.cart-drawer__panel');
      releaseCartFocus = trapFocus(panel, panel.querySelector('.cart-drawer__close'));
    }
    function closeCart() {
      if (!cartDrawer) return;
      cartDrawer.removeAttribute('data-open');
      cartDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (releaseCartFocus) { releaseCartFocus(); releaseCartFocus = null; }
    }
    cartToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (cartDrawer.hasAttribute('data-open')) closeCart();
        else openCart();
      });
    });

    document.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        demoCart.push({
          name: btn.dataset.productName,
          price: parsePrice(btn.dataset.productPrice)
        });
        renderCart();
        openCart();
        var region = document.getElementById('cart-drawer-notification-region');
        if (region) region.textContent = btn.dataset.productName + ' toegevoegd aan je winkelwagen';
      });
    });

    document.querySelectorAll('[data-view-product]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var article = btn.closest('.featured-product');
        if (article) article.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    renderCart();

    /* Craftsmanship video: force a fallback source if the primary one
       never becomes playable (covers browsers/builds that silently fail
       to decode the first <source> without advancing to the next one,
       which can happen with data: URIs). */
    var craftVideo = document.querySelector('.video-showcase__video');
    if (craftVideo) {
      var triedFallback = false;
      var fallbackTimer = setTimeout(function () {
        if (craftVideo.readyState === 0) tryNextSource();
      }, 2500);

      function tryNextSource() {
        if (triedFallback) return;
        triedFallback = true;
        clearTimeout(fallbackTimer);
        var sources = craftVideo.querySelectorAll('source');
        var next = null;
        for (var i = 0; i < sources.length; i++) {
          if (sources[i].src !== craftVideo.currentSrc) { next = sources[i]; break; }
        }
        if (next) {
          craftVideo.src = next.src;
          craftVideo.load();
          craftVideo.play().catch(function () {});
        }
      }

      craftVideo.addEventListener('error', tryNextSource);
      craftVideo.addEventListener('loadedmetadata', function () { clearTimeout(fallbackTimer); });
    }

    /* Newsletter (demo submit) */
    var newsletterForm = document.querySelector('[data-newsletter-form]');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var message = newsletterForm.querySelector('[data-newsletter-message]');
        if (message) message.hidden = false;
        newsletterForm.reset();
      });
    }
  });
})();
