/* Portfolio theme, section reveals, metrics, ticker, project panels and contact form. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Animated counters ---------- */
  var counterEls = document.querySelectorAll('[data-count-to]');

  function renderCount(el, value) {
    el.textContent = value.toLocaleString("en-US") + (el.getAttribute('data-count-suffix') || '');
  }

  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count-to'), 10);
    if (isNaN(target)) return;
    if (reduceMotion) { renderCount(el, target); return; }
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      renderCount(el, Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  if (counterEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      counterEls.forEach(function (el) { renderCount(el, parseInt(el.getAttribute('data-count-to'), 10)); });
    } else {
      counterEls.forEach(function (el) { renderCount(el, 0); });
      var counterObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counterEls.forEach(function (el) { counterObserver.observe(el); });
    }
  }

  /* ---------- Ticker: duplicate items for a seamless loop ---------- */
  var ticker = document.querySelector('[data-ticker]');
  if (ticker) {
    ticker.innerHTML += ticker.innerHTML;
  }

  /* ---------- Project tiles: click for details ---------- */
  document.querySelectorAll('[data-tile-toggle]').forEach(function (btn) {
    var tile = btn.closest('.tile');
    var label = btn.querySelector('span');
    if (!tile) return;
    btn.addEventListener('click', function () {
      var open = tile.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Close details' : 'Click for details';
    });
  });

  /* ---------- Contact form (Formspree over AJAX) ---------- */
  var contactForm = document.querySelector('[data-contact-form]');
  var formStatus = document.querySelector('[data-form-status]');

  function setStatus(message, kind) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  function clearFieldErrors() {
    if (!contactForm) return;
    contactForm.querySelectorAll('[data-field-error]').forEach(function (el) { el.textContent = ''; });
    contactForm.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
  }

  function showFieldErrors(errors) {
    var unattached = [];
    errors.forEach(function (err) {
      var field = err.field || (err.details && err.details.field);
      var slot = field && contactForm.querySelector('[data-field-error="' + field + '"]');
      if (slot) {
        slot.textContent = err.message;
        var input = contactForm.querySelector('[name="' + field + '"]');
        if (input) input.setAttribute('aria-invalid', 'true');
      } else {
        unattached.push(err.message);
      }
    });
    return unattached;
  }

  if (contactForm) {
    var action = contactForm.getAttribute('action') || '';

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearFieldErrors();

      var submitBtn = contactForm.querySelector('button[type="submit"]');
      var original = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
      setStatus('Sending your message...', '');

      fetch(action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (res.ok) {
          contactForm.reset();
          setStatus('Thanks, your message is on its way. I will reply within 48 hours.', 'ok');
          return;
        }
        return res.json().then(function (data) {
          var errors = (data && data.errors) || [];
          if (!errors.length) {
            setStatus('Something went wrong. Please try again, or reach me on LinkedIn.', 'err');
            return;
          }
          var leftover = showFieldErrors(errors);
          setStatus(
            leftover.length ? leftover.join(' ') : 'Please check the highlighted fields and try again.',
            'err'
          );
        }).catch(function () {
          setStatus('Something went wrong. Please try again, or reach me on LinkedIn.', 'err');
        });
      }).catch(function () {
        setStatus('Network error. Please try again, or reach me on LinkedIn.', 'err');
      }).then(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = original; }
      });
    });

    // Clear a field's error as soon as the visitor starts fixing it
    contactForm.querySelectorAll('input, textarea').forEach(function (input) {
      input.addEventListener('input', function () {
        var slot = contactForm.querySelector('[data-field-error="' + input.name + '"]');
        if (slot) slot.textContent = '';
        input.removeAttribute('aria-invalid');
      });
    });
  }

})();
