(function () {
  'use strict';

  window.AtelierMaroc = window.AtelierMaroc || {};

  window.AtelierMaroc.debounce = function debounce(fn, wait) {
    var timeout;
    return function () {
      var args = arguments;
      var context = this;
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        fn.apply(context, args);
      }, wait || 150);
    };
  };

  window.AtelierMaroc.trapFocus = function trapFocus(container, elementToFocus) {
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
  };

  window.AtelierMaroc.formatMoney = function formatMoney(cents) {
    return (cents / 100).toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
  };
})();
