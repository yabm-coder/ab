(function () {
  'use strict';

  var drawer;
  var releaseFocus = null;

  function getDrawer() {
    if (!drawer) drawer = document.getElementById('CartDrawer');
    return drawer;
  }

  function openDrawer() {
    var el = getDrawer();
    if (!el) return;
    el.setAttribute('data-open', '');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var panel = el.querySelector('.cart-drawer__panel');
    releaseFocus = window.AtelierMaroc.trapFocus(panel, panel.querySelector('.cart-drawer__close'));
  }

  function closeDrawer() {
    var el = getDrawer();
    if (!el) return;
    el.removeAttribute('data-open');
    el.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (releaseFocus) { releaseFocus(); releaseFocus = null; }
  }

  function announce(message) {
    var region = document.getElementById('cart-drawer-notification-region');
    if (region) region.textContent = message;
  }

  function updateHeaderCartCount(html) {
    var parsed = new DOMParser().parseFromString(html, 'text/html');
    var newCount = parsed.querySelector('[data-cart-count]');
    var currentCount = document.querySelector('[data-cart-count]');
    if (newCount && currentCount) {
      currentCount.textContent = newCount.textContent;
      if (newCount.hasAttribute('hidden')) currentCount.setAttribute('hidden', '');
      else currentCount.removeAttribute('hidden');
    }
  }

  function updateCartDrawer(html) {
    var parsed = new DOMParser().parseFromString(html, 'text/html');
    var newDrawer = parsed.getElementById('CartDrawer');
    var currentDrawer = getDrawer();
    if (newDrawer && currentDrawer) {
      var wasOpen = currentDrawer.hasAttribute('data-open');
      currentDrawer.innerHTML = newDrawer.innerHTML;
      if (wasOpen) currentDrawer.setAttribute('data-open', '');
    }
  }

  function refreshCartUI(sections) {
    if (sections['cart-drawer']) updateCartDrawer(sections['cart-drawer']);
    if (sections['header']) updateHeaderCartCount(sections['header']);
  }

  function postCartRequest(url, body) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json();
    });
  }

  function handleAddToCart(form) {
    var formData = new FormData(form);
    var payload = {
      items: [
        {
          id: formData.get('id'),
          quantity: parseInt(formData.get('quantity') || '1', 10)
        }
      ],
      sections: 'cart-drawer,header'
    };
    return postCartRequest(window.routes.cartAddUrl + '.js', payload).then(function (data) {
      if (data.status) {
        announce(data.description || 'Er ging iets mis.');
        return Promise.reject(data);
      }
      if (data.sections) refreshCartUI(data.sections);
      announce('Toegevoegd aan je winkelwagen');
      openDrawer();
      return data;
    });
  }

  function handleCartChange(line, quantity) {
    return postCartRequest(window.routes.cartChangeUrl + '.js', {
      line: line,
      quantity: quantity,
      sections: 'cart-drawer,header'
    }).then(function (data) {
      if (data.sections) refreshCartUI(data.sections);
      return data;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-cart-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = getDrawer();
        if (el && el.hasAttribute('data-open')) closeDrawer();
        else openDrawer();
      });
    });

    document.addEventListener('keydown', function (event) {
      var el = getDrawer();
      if (event.key === 'Escape' && el && el.hasAttribute('data-open')) closeDrawer();
    });

    document.body.addEventListener('submit', function (event) {
      var form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      var isAddToCartForm = form.action.indexOf('/cart/add') !== -1 || form.id === 'ProductForm' || !!form.closest('[data-quick-add-form]');
      if (!isAddToCartForm) return;

      event.preventDefault();
      var submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;

      handleAddToCart(form)
        .catch(function () {})
        .finally(function () {
          if (submitButton) submitButton.disabled = false;
        });
    });

    document.body.addEventListener('click', function (event) {
      var decreaseBtn = event.target.closest('[data-cart-quantity-decrease]');
      var increaseBtn = event.target.closest('[data-cart-quantity-increase]');
      var removeBtn = event.target.closest('[data-cart-remove]');

      if (decreaseBtn || increaseBtn) {
        var item = event.target.closest('[data-cart-item]');
        var input = item.querySelector('[data-cart-quantity-input]');
        var newValue = Math.max(0, parseInt(input.value, 10) + (increaseBtn ? 1 : -1));
        input.value = newValue;
        handleCartChange(item.dataset.line, newValue);
      }

      if (removeBtn) {
        var removeItem = event.target.closest('[data-cart-item]');
        handleCartChange(removeItem.dataset.line, 0);
      }
    });

    document.body.addEventListener(
      'change',
      window.AtelierMaroc.debounce(function (event) {
        if (!event.target.matches('[data-cart-quantity-input]')) return;
        var item = event.target.closest('[data-cart-item]');
        var newValue = Math.max(0, parseInt(event.target.value, 10) || 0);
        handleCartChange(item.dataset.line, newValue);
      }, 300)
    );
  });
})();
