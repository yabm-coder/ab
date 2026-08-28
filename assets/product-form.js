(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initGallery();
    initQuantitySelector();
    initVariantSelection();
    initRecommendations();
  });

  function initGallery() {
    var thumbs = document.querySelectorAll('[data-gallery-thumb]');
    var slides = document.querySelectorAll('[data-gallery-slide]');
    if (!thumbs.length || !slides.length) return;

    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        var index = thumb.dataset.index;
        slides.forEach(function (slide) {
          slide.classList.toggle('is-active', slide.dataset.index === index);
        });
        thumbs.forEach(function (t) {
          t.classList.toggle('is-active', t === thumb);
        });
      });
    });
  }

  function initQuantitySelector() {
    document.querySelectorAll('.quantity-selector').forEach(function (wrapper) {
      var input = wrapper.querySelector('[data-quantity-input]');
      var decrease = wrapper.querySelector('[data-quantity-decrease]');
      var increase = wrapper.querySelector('[data-quantity-increase]');
      if (!input) return;

      if (decrease) {
        decrease.addEventListener('click', function () {
          input.value = Math.max(1, parseInt(input.value, 10) - 1);
        });
      }
      if (increase) {
        increase.addEventListener('click', function () {
          input.value = parseInt(input.value, 10) + 1;
        });
      }
    });
  }

  function initVariantSelection() {
    var form = document.getElementById('ProductForm');
    if (!form) return;
    var variantsScript = document.querySelector('[data-product-variants]');
    if (!variantsScript) return;

    var variants;
    try {
      variants = JSON.parse(variantsScript.textContent);
    } catch (e) {
      return;
    }

    var optionInputs = form.querySelectorAll('input[name^="option-"]');
    if (!optionInputs.length) return;

    var variantIdInput = form.querySelector('[data-product-form-variant-id]');
    var priceEl = document.querySelector('.product__price');
    var submitButton = form.querySelector('[type="submit"]');

    function currentSelection() {
      var selection = [];
      var groups = {};
      optionInputs.forEach(function (input) {
        if (input.checked) groups[input.name] = input.value;
      });
      Object.keys(groups)
        .sort()
        .forEach(function (key) {
          selection.push(groups[key]);
        });
      return selection;
    }

    function findMatchingVariant() {
      var selection = currentSelection();
      return variants.find(function (variant) {
        var options = [variant.option1, variant.option2, variant.option3].filter(Boolean);
        return options.length === selection.length && options.every(function (opt, i) { return opt === selection[i]; });
      });
    }

    function updateForVariant(variant) {
      if (!variant) return;
      if (variantIdInput) variantIdInput.value = variant.id;
      if (priceEl) priceEl.textContent = window.AtelierMaroc.formatMoney(variant.price);
      if (submitButton) submitButton.disabled = !variant.available;
    }

    optionInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        updateForVariant(findMatchingVariant());
      });
    });
  }

  function initRecommendations() {
    var container = document.querySelector('[data-product-recommendations]');
    if (!container || !container.dataset.url) return;

    fetch(container.dataset.url)
      .then(function (response) { return response.text(); })
      .then(function (html) {
        var parsed = new DOMParser().parseFromString(html, 'text/html');
        var markup = parsed.body.innerHTML.trim();
        if (markup) container.innerHTML = markup;
      })
      .catch(function () {});
  }
})();
