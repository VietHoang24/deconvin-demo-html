/* DEMO giao diện mới deconvin.com — hành vi cho các phần mới (không dùng jQuery). */
(function () {
  'use strict';

  var YT = 'https://www.youtube.com/@Deconvin-f4t';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // ---- Header: dính khi cuộn + menu mobile ----
  var header = $('#header');
  function onScroll() {
    if (!header) return;
    var on = window.scrollY > 80;
    header.classList.toggle('header-sticky', on);
    header.classList.toggle('sticky-active', on);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var trigger = $('#mainMenu-trigger button');
  var menu = $('#mainMenu');
  if (trigger && menu) {
    trigger.addEventListener('click', function () {
      var open = !document.body.classList.contains('mainMenu-open');
      document.body.classList.toggle('mainMenu-open', open);
      trigger.classList.toggle('toggle-active', open);
      menu.style.maxHeight = open ? (window.innerHeight - header.offsetHeight) + 'px' : '';
    });
  }

  $$('.nav-lang-switcher a').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
  $$('form').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); });
  });

  // ---- Hiệu ứng xuất hiện (wow.js của web gốc) ----
  if (window.WOW) { try { new window.WOW({ live: false, mobile: true }).init(); } catch (e) {} }

  // ---- B2: slide nền hero ----
  // (Trên web thật phần này do React chạy; bản HTML tĩnh dùng script này.)
  // Chạy qua tất cả dự án có ảnh; chỉ hiện tối đa 7 chấm, hàng chấm trượt theo
  // slide đang chiếu, 2 chấm ở mép nhỏ lại để báo còn nữa.
  var slides = $$('.dcv-hero-slide');
  if (slides.length) {
    var nameEl = $('.dcv-hero-name');
    var dotsWrap = $('.dcv-hero-dots');
    if (dotsWrap) {
      dotsWrap.innerHTML = slides.map(function (s) {
        return '<button type="button" aria-label="' + (s.dataset.title || '').replace(/"/g, '&quot;') + '"></button>';
      }).join('');
    }
    var dots = $$('.dcv-hero-dots button');
    var MAX_DOTS = 7, hi = 0, heroTimer;
    var loadBg = function (k) {
      var s = slides[k];
      if (s && s.dataset.bg && !s.style.backgroundImage) s.style.backgroundImage = "url('" + s.dataset.bg + "')";
    };
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { showHero(i); restartHero(); });
    });
    var showHero = function (i) {
      var n = slides.length;
      hi = (i + n) % n;
      loadBg(hi); loadBg((hi + 1) % n);
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === hi); });
      var count = Math.min(n, MAX_DOTS);
      var first = Math.min(Math.max(hi - Math.floor(MAX_DOTS / 2), 0), n - count), last = first + count - 1;
      dots.forEach(function (d, k) {
        d.style.display = k >= first && k <= last ? '' : 'none';
        d.classList.toggle('is-active', k === hi);
        d.classList.toggle('is-edge', k !== hi && ((k === first && first > 0) || (k === last && last < n - 1)));
      });
      if (nameEl) nameEl.textContent = slides[hi].dataset.title || nameEl.textContent;
    };
    var restartHero = function () {
      clearInterval(heroTimer);
      heroTimer = setInterval(function () { showHero(hi + 1); }, 5000);
    };
    showHero(0);
    restartHero();
  }

  // ---- B6: slide dự án tiêu biểu đồng bộ hàng thẻ ----
  $$('.dcv-fp').forEach(function (root) {
    var items = $$('.dcv-fp-slide', root);
    var thumbs = $$('.dcv-fp-card', root);
    var ms = 6000, idx = 0, timer = null, paused = false;
    function show(i) {
      idx = (i + items.length) % items.length;
      items.forEach(function (s, k) { s.classList.toggle('is-active', k === idx); });
      thumbs.forEach(function (t, k) {
        t.classList.toggle('is-active', k === idx);
        var bar = t.querySelector('.dcv-fp-progress');
        if (bar) bar.remove();
        if (k === idx) { var i = document.createElement('i'); i.className = 'dcv-fp-progress'; t.insertBefore(i, t.firstChild); }
      });
    }
    function schedule() {
      clearTimeout(timer);
      if (!paused) timer = setTimeout(function () { show(idx + 1); schedule(); }, ms);
    }
    thumbs.forEach(function (t, k) {
      t.addEventListener('mouseenter', function () { show(k); });
      t.addEventListener('focus', function () { show(k); });
    });
    var prev = $('.dcv-fp-prev', root), next = $('.dcv-fp-next', root);
    if (prev) prev.addEventListener('click', function (e) { e.preventDefault(); show(idx - 1); schedule(); });
    if (next) next.addEventListener('click', function (e) { e.preventDefault(); show(idx + 1); schedule(); });
    root.addEventListener('mouseenter', function () { paused = true; root.classList.add('is-paused'); clearTimeout(timer); });
    root.addEventListener('mouseleave', function () { paused = false; root.classList.remove('is-paused'); show(idx); schedule(); });
    show(0);
    schedule();
  });

  // ---- Bộ đếm số liệu (100+, 150+, 2000+) ----
  var counters = $$('[data-dm-count]');
  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var parts = el.getAttribute('data-dm-count').split('-').map(Number);
    var start = performance.now(), dur = 2200;
    (function step(now) {
      var p = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = parts.map(function (n) { return Math.round(n * e); }).join('-');
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { runCounter(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  } else { counters.forEach(runCounter); }

  // ---- F2: xem lớn chứng chỉ ----
  var certs = $$('.dcv-cert');
  if (certs.length) {
    var lb = document.createElement('div');
    lb.className = 'dm-lightbox';
    lb.innerHTML = '<button class="dm-lightbox-close" aria-label="Đóng">&times;</button><img class="dm-lb-img" alt="">';
    document.body.appendChild(lb);
    var close = function () { lb.classList.remove('is-open'); };
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('dm-lightbox-close')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    certs.forEach(function (c) {
      c.addEventListener('click', function (e) {
        e.preventDefault();
        var img = $('.dm-lb-img', lb);
        img.src = c.getAttribute('href');
        img.alt = c.querySelector('img').alt;
        lb.classList.add('is-open');
      });
    });
  }

  // Link mở kênh YouTube luôn ở tab mới
  $$('a[href="' + YT + '"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
})();
