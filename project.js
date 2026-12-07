/* =========================================================
   Общий скрипт страниц проектов
   ========================================================= */
(function () {
  'use strict';

  /* Появление заголовка при загрузке — как в hero главной */
  requestAnimationFrame(function () {
    setTimeout(function () { document.body.classList.add('loaded'); }, 80);
  });

  var header = document.querySelector('.site-header');
  var toTop = document.querySelector('.to-top');
  var subnav = document.querySelector('.case-subnav');
  var lastScrollY = window.scrollY;
  var hoverRevealed = false;
  var pointerY = -1;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var HOVER_ZONE = 24;

  /* ---------- Градиентная полоса прогресса прокрутки ---------- */
  var progressBar = document.querySelector('.progress');

  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.className = 'progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(progressBar, document.body.firstChild);
  }

  var progressFrame = 0;

  function updateProgress() {
    progressFrame = 0;

    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;

    ratio = Math.min(1, Math.max(0, ratio));
    progressBar.style.width = (ratio * 100).toFixed(2) + '%';
  }

  function scheduleProgress() {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(updateProgress);
  }

  function setHeaderHidden(hidden) {
    if (header) header.classList.toggle('is-hidden', hidden);
  }

  function onScroll() {
    var y = window.scrollY;

    if (header) {
      header.classList.toggle('is-scrolled', y > 24);

      if (y <= 24) {
        /* У самого верха страницы хедер всегда на месте */
        hoverRevealed = false;
        setHeaderHidden(false);
      } else if (!canHover) {
        /* Без курсора (тач): вниз — прячем, вверх — показываем */
        setHeaderHidden(y > lastScrollY);
      } else {
        /* С курсором: хедер виден только пока курсор в верхней зоне экрана */
        if (pointerY >= 0) {
          if (pointerY <= HOVER_ZONE) {
            hoverRevealed = true;
          } else if (hoverRevealed && pointerY > header.offsetHeight + HOVER_ZONE) {
            hoverRevealed = false;
          }
        }
        setHeaderHidden(!hoverRevealed);
      }
    }

    if (toTop) toTop.classList.toggle('is-visible', y > 400);

    lastScrollY = y;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress, { passive: true });
  window.addEventListener('load', scheduleProgress);
  onScroll();
  scheduleProgress();

  /* ---------- Подсветка области под курсором (как в "Обо мне") ---------- */
  var spot = document.querySelector('.spotlight');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (spot && !reduceMotion) {
    window.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      spot.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
    }, { passive: true });
  }

  /* Наведение курсора на верхнюю зону окна показывает хедер, уход вниз — прячет */
  if (header && canHover) {
    window.addEventListener('mousemove', function (event) {
      pointerY = event.clientY;

      if (window.scrollY <= 24) {
        hoverRevealed = false;
        setHeaderHidden(false);
        return;
      }

      if (pointerY <= HOVER_ZONE) {
        hoverRevealed = true;
        setHeaderHidden(false);
      } else if (hoverRevealed && pointerY > header.offsetHeight + HOVER_ZONE) {
        hoverRevealed = false;
        setHeaderHidden(true);
      }
    }, { passive: true });
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Календарь внутри макета ноутбука ---------- */
  var cal = document.querySelector('[data-calendar]');

  if (cal) {
    var days = [
      ['Понедельник', '27'],
      ['Вторник', '28'],
      ['Среда', '29'],
      ['Четверг', '30'],
      ['Пятница', '31'],
      ['Суббота', '32'],
      ['Воскресенье', '33'],
      ['Понедельник', '34']
    ];

    var times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

    var events = [
      { row: 3, col: 2, tone: 'violet', label: 'Машина_МБ-1' },
      { row: 3, col: 4, tone: 'pink', label: 'Машина_МБ-2' },
      { row: 3, col: 5, tone: 'teal', label: 'Терминал_1' },
      { row: 3, col: 6, tone: 'pink', label: 'Машина_МБ-1' },
      { row: 3, col: 7, tone: 'teal', label: 'Машина_МБ-2' },
      { row: 4, col: 5, tone: 'light', label: 'Смена' },
      { row: 5, col: 7, tone: 'pink', label: 'Машина_МБ-1' },
      { row: 6, col: 2, tone: 'violet', label: 'Машина_МБ-1' },
      { row: 7, col: 7, tone: 'pink', label: 'Машина_МБ-2' },
      { row: 8, col: 2, tone: 'violet', label: 'Машина_МБ-1' }
    ];

    var frag = document.createDocumentFragment();
    var i, j, cell;

    /* шапка таблицы */
    cell = document.createElement('div');
    cell.className = 'cal__cell';
    cell.style.gridColumn = '1';
    cell.style.gridRow = '1';
    frag.appendChild(cell);

    for (i = 0; i < days.length; i++) {
      cell = document.createElement('div');
      cell.className = 'cal__cell cal__cell--head';
      cell.style.gridColumn = String(i + 2);
      cell.style.gridRow = '1';
      cell.innerHTML = '<span class="cal__day">' + days[i][0] + '</span><span class="cal__date">' + days[i][1] + '</span>';
      frag.appendChild(cell);
    }

    /* сетка */
    for (i = 0; i < times.length; i++) {
      cell = document.createElement('div');
      cell.className = 'cal__cell cal__cell--time';
      cell.style.gridColumn = '1';
      cell.style.gridRow = String(i + 2);
      cell.textContent = times[i];
      frag.appendChild(cell);

      for (j = 0; j < days.length; j++) {
        cell = document.createElement('div');
        cell.className = 'cal__cell';
        cell.style.gridColumn = String(j + 2);
        cell.style.gridRow = String(i + 2);
        frag.appendChild(cell);
      }
    }

    /* события */
    for (i = 0; i < events.length; i++) {
      var ev = document.createElement('div');
      ev.className = 'cal__event cal__event--' + events[i].tone;
      ev.style.gridColumn = String(events[i].col);
      ev.style.gridRow = String(events[i].row);
      ev.textContent = events[i].label;
      frag.appendChild(ev);
    }

    cal.appendChild(frag);

    /* ---------- "Нажми на экран" ---------- */
    var sticker = document.querySelector('.case-sticker');
    var panel = document.querySelector('.laptop__panel');

    if (sticker && panel) {
      sticker.addEventListener('click', function () {
        panel.classList.add('is-pressed');
        setTimeout(function () { panel.classList.remove('is-pressed'); }, 900);
      });
    }
  }

  /* ---------- Навигация по разделам кейса ---------- */
  if (subnav) {
    var subLinks = Array.prototype.slice.call(subnav.querySelectorAll('.case-subnav__item'));
    var subTargets = subLinks.map(function (link) {
      var href = link.getAttribute('href');
      return href && href.charAt(0) === '#' ? document.querySelector(href) : null;
    });

    var setSubnavActive = function () {
      var marker = window.scrollY + window.innerHeight * 0.45;
      var current = 0;
      var i;

      for (i = 0; i < subTargets.length; i++) {
        if (subTargets[i] && subTargets[i].offsetTop <= marker) current = i;
      }

      for (i = 0; i < subLinks.length; i++) {
        subLinks[i].classList.toggle('is-active', i === current);
      }
    };

    window.addEventListener('scroll', setSubnavActive, { passive: true });
    setSubnavActive();
  }

  /* ---------- Галерея экранов: лайтбокс ---------- */
  var galleryButtons = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-src]'));
  var lightbox = document.querySelector('.lightbox');

  if (galleryButtons.length && lightbox) {
    var lightboxImg = lightbox.querySelector('.lightbox__img');
    var lightboxClose = lightbox.querySelector('.lightbox__close');

    /* Необязательная подпись внизу изображения (заполняется из data-атрибутов
       кнопки галереи: data-gallery-title и data-gallery-caption) */
    var lightboxCaption = lightbox.querySelector('.lightbox__caption');
    var lightboxCaptionTitle = lightboxCaption ? lightboxCaption.querySelector('.lightbox__caption-title') : null;
    var lightboxCaptionText = lightboxCaption ? lightboxCaption.querySelector('.lightbox__caption-text') : null;

    var updateLightboxCaption = function (button) {
      if (!lightboxCaption || !lightboxCaptionTitle || !lightboxCaptionText) return;

      var title = button.getAttribute('data-gallery-title') || '';
      var text = button.getAttribute('data-gallery-caption') || '';

      lightboxCaptionTitle.textContent = title;
      lightboxCaptionText.textContent = text;

      /* Подпись показываем только если есть заголовок или описание */
      lightboxCaption.hidden = !(title || text);
    };

    /* Текущий "блок" галереи и позиция открытого изображения в нём */
    var galleryGroup = [];
    var galleryIndex = -1;

    /* Ищем ближайший контейнер, внутри которого больше одного экрана:
       именно он считается блоком для перелистывания стрелками */
    var getGalleryGroup = function (button) {
      var node = button.parentElement;

      while (node && node !== document.body) {
        var candidates = node.querySelectorAll('[data-gallery-src]');

        if (candidates.length > 1) {
          return Array.prototype.slice.call(candidates);
        }

        node = node.parentElement;
      }

      return [button];
    };

    var openLightbox = function (button) {
      var source = button.getAttribute('data-gallery-src');
      if (!source || !lightboxImg) return;

      galleryGroup = getGalleryGroup(button);
      galleryIndex = galleryGroup.indexOf(button);

      var themeHost = button.closest('[data-gallery-theme]');

      if (themeHost) {
        lightbox.setAttribute('data-theme', themeHost.getAttribute('data-gallery-theme'));
      } else {
        lightbox.removeAttribute('data-theme');
      }

      /* Необязательное кадрирование в лайтбоксе (например, чтобы скрыть
         чёрные поля слайда). Файл изображения при этом не меняется */
      var crop = button.getAttribute('data-gallery-crop');

      if (crop) {
        lightboxImg.setAttribute('data-crop', crop);
      } else {
        lightboxImg.removeAttribute('data-crop');
      }

      /* Убираем скругление и белую подложку — чтобы на тёмных слайдах
         не проступали светлые уголки */
      if (button.hasAttribute('data-gallery-flat')) {
        lightboxImg.setAttribute('data-flat', '');
      } else {
        lightboxImg.removeAttribute('data-flat');
      }

      var thumb = button.querySelector('img');
      lightboxImg.src = source;
      lightboxImg.alt = thumb ? thumb.alt : '';

      updateLightboxCaption(button);

      if (typeof lightbox.showModal === 'function') {
        if (!lightbox.open) lightbox.showModal();
      } else {
        lightbox.setAttribute('open', '');
      }

      document.body.classList.add('is-lightbox-open');
    };

    var closeLightbox = function () {
      if (typeof lightbox.close === 'function' && lightbox.open) {
        lightbox.close();
      } else {
        lightbox.removeAttribute('open');
        document.body.classList.remove('is-lightbox-open');
      }
    };

    galleryButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        openLightbox(button);
      });
    });

    /* Стрелки клавиатуры листают изображения открытого блока по кругу */
    document.addEventListener('keydown', function (event) {
      var isOpen = lightbox.open || lightbox.hasAttribute('open');
      if (!isOpen || !galleryGroup.length) return;

      var key = event.key;
      var step = 0;

      if (key === 'ArrowRight' || key === 'Right' || key === 'ArrowDown' || key === 'Down') {
        step = 1;
      } else if (key === 'ArrowLeft' || key === 'Left' || key === 'ArrowUp' || key === 'Up') {
        step = -1;
      } else {
        return;
      }

      event.preventDefault();

      var next = (galleryIndex + step + galleryGroup.length) % galleryGroup.length;
      openLightbox(galleryGroup[next]);
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener('close', function () {
      document.body.classList.remove('is-lightbox-open');
      if (lightboxImg) lightboxImg.removeAttribute('src');
      if (lightboxCaption) lightboxCaption.hidden = true;
    });
  }

  /* ---------- Оверлей-галерея поверх мокапа компьютера ---------- */
  var showcaseTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-showcase-open]'));
  var showcase = document.querySelector('.showcase');

  if (showcaseTriggers.length && showcase) {
    var showcaseGallery = showcase.querySelector('[data-showcase-gallery]');
    var showcaseClose = showcase.querySelector('.showcase__close');
    var showcaseFilled = false;

    var buildShowcaseGallery = function () {
      if (showcaseFilled || !showcaseGallery) return;

      var sources = document.querySelectorAll('.case-gallery [data-gallery-src]');
      var frag = document.createDocumentFragment();

      Array.prototype.forEach.call(sources, function (button) {
        var source = button.getAttribute('data-gallery-src');
        if (!source) return;

        var thumb = button.querySelector('img');
        var figure = document.createElement('figure');
        var image = document.createElement('img');

        figure.className = 'showcase__item';
        image.src = source;
        image.alt = thumb ? thumb.alt : '';
        image.loading = 'lazy';
        image.decoding = 'async';

        figure.appendChild(image);
        frag.appendChild(figure);
      });

      showcaseGallery.appendChild(frag);
      showcaseFilled = true;
    };

    var openShowcase = function () {
      buildShowcaseGallery();

      if (typeof showcase.showModal === 'function') {
        if (!showcase.open) showcase.showModal();
      } else {
        showcase.setAttribute('open', '');
      }

      document.body.classList.add('is-showcase-open');
      if (showcaseGallery) showcaseGallery.scrollLeft = 0;
    };

    var closeShowcase = function () {
      if (typeof showcase.close === 'function' && showcase.open) {
        showcase.close();
      } else {
        showcase.removeAttribute('open');
        document.body.classList.remove('is-showcase-open');
      }
    };

    showcaseTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', openShowcase);

      if (trigger.getAttribute('role') === 'button') {
        trigger.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
            event.preventDefault();
            openShowcase();
          }
        });
      }
    });

    if (showcaseClose) showcaseClose.addEventListener('click', closeShowcase);

    /* Вертикальный скролл колесом внутри ленты превращаем в горизонтальный */
    if (showcaseGallery) {
      showcaseGallery.addEventListener('wheel', function (event) {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        event.preventDefault();
        showcaseGallery.scrollLeft += event.deltaY;
      }, { passive: false });
    }

    showcase.addEventListener('click', function (event) {
      if (event.target === showcase) closeShowcase();
    });

    showcase.addEventListener('close', function () {
      document.body.classList.remove('is-showcase-open');
    });
  }

  /* ---------- Кнопка "назад" на экранах проектов ---------- */
  var backButton = document.querySelector('[data-back]');

  if (backButton) {
    backButton.addEventListener('click', function () {
      var fallbackHref = backButton.getAttribute('data-back-href');

      var fallback = function () {
        if (window.history.length > 1) {
          window.history.back();
        } else if (fallbackHref) {
          window.location.href = fallbackHref;
        }
      };

      try {
        window.close();
      } catch (error) {
        /* окно нельзя закрыть скриптом — используем историю или ссылку */
      }

      /* Если браузер не дал закрыть окно, возвращаемся назад */
      window.setTimeout(function () {
        if (!window.closed) fallback();
      }, 150);
    });
  }
})();
