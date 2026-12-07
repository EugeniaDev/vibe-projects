/* =========================================================
   Соцсети и контакты: копирование почты + снек-уведомление
   ========================================================= */

(function () {
  'use strict';

  var SNACKBAR_TEXT = 'Почта успешно скопирована';
  var SNACKBAR_DURATION = 2800;

  var snackbar = null;
  var hideTimer = null;

  var CHECK_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="m4.5 12.5 5 5 10-11" /></svg>';

  function getSnackbar() {
    if (snackbar && snackbar.isConnected) return snackbar;

    snackbar = document.createElement('div');
    snackbar.className = 'snackbar';
    snackbar.setAttribute('role', 'status');
    snackbar.setAttribute('aria-live', 'polite');

    var icon = document.createElement('span');
    icon.className = 'snackbar__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = CHECK_ICON;

    var text = document.createElement('span');
    text.className = 'snackbar__text';

    snackbar.appendChild(icon);
    snackbar.appendChild(text);
    document.body.appendChild(snackbar);

    return snackbar;
  }

  function showSnackbar(message) {
    var el = getSnackbar();
    el.querySelector('.snackbar__text').textContent = message;

    // Перезапуск анимации, если уведомление уже показано
    el.classList.remove('is-visible');
    void el.offsetWidth;
    el.classList.add('is-visible');

    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, SNACKBAR_DURATION);
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';

    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, area.value.length);

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(area);
    return copied;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopy(text);
        }
      );
    }

    return Promise.resolve(fallbackCopy(text));
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest
      ? event.target.closest('[data-copy-email]')
      : null;

    if (!trigger) return;

    var email = trigger.getAttribute('data-copy-email');
    if (!email) return;

    // Не даём браузеру открыть почтовый клиент
    event.preventDefault();

    copyText(email).then(function () {
      showSnackbar(SNACKBAR_TEXT);
    });
  });
})();
