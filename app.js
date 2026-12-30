/* محمد ياسر — portfolio behaviour */
(function () {
  'use strict';

  /* ---------- header ---------- */
  var head = document.getElementById('head');
  var onScroll = function () {
    if (window.scrollY > 8) head.classList.add('stuck');
    else head.classList.remove('stuck');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- reveal ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }) : null;

  function watch(root) {
    var nodes = (root || document).querySelectorAll('.rv:not(.in)');
    if (!io) { Array.prototype.forEach.call(nodes, function (n) { n.classList.add('in'); }); return; }
    Array.prototype.forEach.call(nodes, function (n, i) {
      n.style.transitionDelay = Math.min(i % 4, 3) * 60 + 'ms';
      io.observe(n);
    });
  }
  watch();
  /* safety net: if the observer never fires (headless, odd browsers), show everything */
  setTimeout(function () {
    document.querySelectorAll('.rv:not(.in)').forEach(function (n) { n.classList.add('in'); });
  }, 1400);

  /* ---------- toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg || 'الصور محمية — للعرض فقط';
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1900);
  }

  /* ---------- protection ---------- */
  function isMedia(t) {
    return !!(t && t.closest && t.closest('.tile, .lb, canvas, img'));
  }
  document.addEventListener('contextmenu', function (e) {
    if (isMedia(e.target)) { e.preventDefault(); toast(); }
  });
  document.addEventListener('dragstart', function (e) {
    if (e.target && e.target.closest && e.target.closest('img, canvas, .tile')) { e.preventDefault(); }
  });
  document.addEventListener('selectstart', function (e) {
    if (e.target && e.target.closest && e.target.closest('.tile, .lb')) { e.preventDefault(); }
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p') && document.querySelector('.lb.open')) {
      e.preventDefault(); toast();
    }
  });

  /* ---------- watermark ---------- */
  function watermark(ctx, w, h) {
    var fs = Math.max(13, Math.round(w * 0.036));
    var d = Math.max(1, w * 0.0016);
    ctx.save();
    ctx.font = '600 ' + fs + 'px "Reem Kufi", "Tajawal", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 6);
    var stepX = w * 0.52, stepY = w * 0.26;
    for (var y = -h; y < h; y += stepY) {
      for (var x = -w * 1.2; x < w * 1.2; x += stepX) {
        ctx.globalAlpha = 0.075;
        ctx.fillStyle = '#000000';
        ctx.fillText('محمد ياسر', x + d, y + d);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('محمد ياسر', x, y);
      }
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.font = '700 ' + Math.round(w * 0.03) + 'px "Tajawal", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0,0,0,.45)';
    ctx.shadowBlur = Math.round(w * 0.01);
    ctx.fillStyle = 'rgba(240,212,136,.9)';
    ctx.fillText('MY', w - w * 0.035, h - h * 0.028);
    ctx.restore();
  }

  function paint(canvas, src, cb) {
    var img = new Image();
    img.decoding = 'async';
    img.onload = function () {
      var w = img.naturalWidth || 760, h = img.naturalHeight || 950;
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      watermark(ctx, w, h);
      if (cb) cb();
    };
    img.onerror = function () { if (cb) cb(true); };
    img.src = src;
  }

  /* ---------- gallery ---------- */
  var galEl = document.getElementById('gal');
  var lb = document.getElementById('lb');
  var lbCv = document.getElementById('lb-cv');
  var lbCap = document.getElementById('lb-cap');
  var lbClose = document.getElementById('lb-close');

  function openLb(item) {
    lbCap.textContent = item.m ? item.t + ' — ' + item.m : item.t;
    paint(lbCv, item.src);
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add('open'); });
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { lb.hidden = true; lbCv.width = lbCv.height = 1; }, 240);
  }
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lb) lb.addEventListener('click', function (e) {
    if (e.target === lb || (e.target.classList && e.target.classList.contains('lb-shield'))) closeLb();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lb && !lb.hidden) closeLb();
  });

  function buildGallery() {
    if (!galEl) return;
    var items = window.GALLERY;
    if (!items || !items.length) {
      setTimeout(buildGallery, 80);
      return;
    }
    var frag = document.createDocumentFragment();
    items.forEach(function (item) {
      var fig = document.createElement('figure');
      fig.className = 'tile rv';
      fig.setAttribute('role', 'button');
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('aria-label', item.t);
      fig.setAttribute('data-cat', item.c || '');

      var media = document.createElement('div');
      media.className = 'media';
      var cv = document.createElement('canvas');
      media.appendChild(cv);
      var shield = document.createElement('div');
      shield.className = 'shield';
      media.appendChild(shield);
      fig.appendChild(media);

      var cap = document.createElement('figcaption');
      var t = document.createElement('span'); t.className = 't'; t.textContent = item.t;
      var m = document.createElement('span'); m.className = 'm'; m.textContent = item.m || '';
      cap.appendChild(t); cap.appendChild(m);
      fig.appendChild(cap);

      fig.addEventListener('click', function () { openLb(item); });
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(item); }
      });

      frag.appendChild(fig);

      if (window.__EAGER) { paint(cv, item.src); }
      else if ('IntersectionObserver' in window) {
        var gio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { paint(cv, item.src); gio.unobserve(en.target); }
          });
        }, { rootMargin: '300px' });
        gio.observe(fig);
        setTimeout(function () { if (!cv.width) { paint(cv, item.src); } }, 1200);
      } else {
        paint(cv, item.src);
      }
    });
    galEl.appendChild(frag);
    watch(galEl);
  }
  /* ---------- filters ---------- */
  var chips = document.querySelectorAll('.fchip');
  function applyFilter(cat) {
    if (!galEl) return;
    var tiles = galEl.querySelectorAll('.tile');
    for (var i = 0; i < tiles.length; i++) {
      tiles[i].hidden = !(cat === 'all' || tiles[i].getAttribute('data-cat') === cat);
    }
    watch(galEl);
  }
  Array.prototype.forEach.call(chips, function (c) {
    c.addEventListener('click', function () {
      Array.prototype.forEach.call(chips, function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      applyFilter(c.getAttribute('data-cat'));
    });
  });

  buildGallery();
})();
