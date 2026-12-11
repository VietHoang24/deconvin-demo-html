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
  // Forms that point at the projects page (header search, projects filter)
  // really submit, so du-an.html can filter by ?searchKeyword=. Others stay inert.
  $$('form').forEach(function (f) {
    if (/du-an\.html$/.test(f.getAttribute('action') || '')) return;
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

  // ---- Xem ảnh lớn: chứng chỉ (.dcv-cert) + thư viện ảnh dự án (.image-lightbox-thumb) ----
  // (Trên web thật do React ImageLightbox chạy; bản HTML tĩnh dùng script này.)
  var groups = [];
  var certs = $$('.dcv-cert');
  if (certs.length) groups.push(certs);
  var thumbRows = [];
  $$('.image-lightbox-thumb').forEach(function (t) {
    var row = t.closest('.row') || t.parentElement;
    if (thumbRows.indexOf(row) < 0) thumbRows.push(row);
  });
  thumbRows.forEach(function (row) { groups.push($$('.image-lightbox-thumb', row)); });
  if (groups.length) {
    var lb = document.createElement('div');
    lb.className = 'dm-lightbox';
    lb.innerHTML = '<button class="dm-lightbox-close" aria-label="Đóng"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="dm-lb-nav dm-lb-prev" aria-label="Ảnh trước"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<img class="dm-lb-img" alt="">' +
      '<button class="dm-lb-nav dm-lb-next" aria-label="Ảnh sau"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<span class="dm-lb-count"></span>';
    document.body.appendChild(lb);
    var lbImg = $('.dm-lb-img', lb), lbCount = $('.dm-lb-count', lb);
    var cur = [], ci = 0;
    var srcOf = function (el) {
      var img = el.querySelector('img');
      return el.getAttribute('href') || (img && img.getAttribute('src')) || '';
    };
    var showLb = function (i) {
      ci = (i + cur.length) % cur.length;
      var img = cur[ci].querySelector('img');
      lbImg.src = srcOf(cur[ci]);
      lbImg.alt = img ? img.alt : '';
      lbCount.textContent = cur.length > 1 ? (ci + 1) + ' / ' + cur.length : '';
      lb.classList.toggle('is-single', cur.length < 2);
    };
    var close = function () { lb.classList.remove('is-open'); document.body.style.overflow = ''; };
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.closest('.dm-lightbox-close')) close();
      else if (e.target.closest('.dm-lb-prev')) showLb(ci - 1);
      else if (e.target.closest('.dm-lb-next')) showLb(ci + 1);
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') showLb(ci - 1);
      else if (e.key === 'ArrowRight') showLb(ci + 1);
    });
    groups.forEach(function (items) {
      items.forEach(function (el, k) {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          cur = items;
          showLb(k);
          lb.classList.add('is-open');
          document.body.style.overflow = 'hidden';
        });
      });
    });
  }

  // ---- Chi tiết dự án: chuyển tab video ----
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('button[data-video]', list);
    if (tabs.length < 2) return;
    var player = list.parentElement.nextElementSibling;
    if (!player) return;
    var paint = function (active) {
      tabs.forEach(function (t) {
        var on = t === active;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.style.color = on ? '#ec1824' : '#64748b';
        var svg = t.querySelector('svg'); if (svg) svg.style.color = on ? '#ec1824' : '#94a3b8';
        var bar = t.querySelector('span'); if (bar) bar.style.background = on ? '#ec1824' : 'transparent';
      });
    };
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var src = t.getAttribute('data-video');
        var style = 'position:absolute;top:0;left:0;width:100%;height:100%;border:0';
        player.innerHTML = t.getAttribute('data-video-kind') === 'file'
          ? '<video src="' + src + '" controls preload="metadata" style="' + style + '"></video>'
          : '<iframe src="' + src + '" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="' + style + '"></iframe>';
        paint(t);
      });
    });
  });

  // ---- Tìm kiếm ở header ----
  // (Trên web thật do React chạy; bản HTML tĩnh dùng script này.)
  // Nút kính lúp: mở thì đưa con trỏ vào ô nhập, bấm ra ngoài / Esc thì đóng.
  $$('.dcv-search-pop').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) { var i = d.querySelector('input'); if (i) i.focus(); } });
  });
  function closeSearch(e) {
    $$('.dcv-search-pop[open]').forEach(function (d) {
      if (e.type === 'keydown' ? e.key === 'Escape' : !d.contains(e.target)) d.open = false;
    });
  }
  document.addEventListener('click', closeSearch);
  document.addEventListener('keydown', closeSearch);

  // Trang dự án (du-an.html?searchKeyword=…): lọc thẻ theo từ khoá, không phân
  // biệt hoa thường và dấu (giống DynamicProjectList.tsx trên web thật).
  (function () {
    var cards = $$('[data-search]');
    var kw = (new URLSearchParams(location.search).get('searchKeyword') || '').trim();
    if (!cards.length || !kw) return;
    var norm = function (s) {
      return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
    };
    var q = norm(kw), n = 0;
    cards.forEach(function (c) {
      var hit = c.getAttribute('data-search').indexOf(q) !== -1;
      c.style.display = hit ? '' : 'none';
      if (hit) n++;
    });
    $$('.dcv-search-pop input, #header-search input').forEach(function (i) { i.value = kw; });
    var box = document.createElement('div');
    box.className = 'dcv-search-summary';
    var span = document.createElement('span');
    span.textContent = (n ? 'Kết quả tìm kiếm cho ' : 'Không tìm thấy dự án phù hợp với ') + '\u201c' + kw + '\u201d' + (n ? ' (' + n + ')' : '');
    var a = document.createElement('a');
    a.href = 'du-an.html';
    a.textContent = 'Xem tất cả dự án';
    box.appendChild(span); box.appendChild(a);
    var row = cards[0].parentElement;
    row.parentElement.insertBefore(box, row);
  })();

  // Link mở kênh YouTube luôn ở tab mới
  $$('a[href="' + YT + '"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
})();
