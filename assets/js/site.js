/* Inês Ribeiro — portfolio behaviour
   Progressive enhancement only: every link works with JS disabled. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- year ---------- */
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- entrance reveals ---------- */
  var reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    // anything already on screen at load reveals immediately (no blank first paint)
    requestAnimationFrame(function () {
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
      });
    });
    // Safety net: content must never stay invisible because an observer did not
    // fire (iframes, odd viewports, blocked scripts). Copy is not optional.
    setTimeout(function () {
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.5 && r.bottom > -200) el.classList.add('in');
      });
    }, 1200);
  }

  var openSlug = null;   /* slug of the document currently open in the viewer */

  /* ---------- tab scroll-spy ---------- */
  var tabs  = $$('.tab');
  var pill  = $('#urlpill');
  var tabEl = $('#tabs');
  var panes = tabs.map(function (t) { return document.getElementById(t.dataset.tab); }).filter(Boolean);

  function setActive(id) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === id;
      t.setAttribute('aria-current', on ? 'true' : 'false');
      if (on && tabEl && tabEl.scrollWidth > tabEl.clientWidth) {
        var l = t.offsetLeft - (tabEl.clientWidth - t.offsetWidth) / 2;
        tabEl.scrollTo({ left: Math.max(0, l), behavior: reduce ? 'auto' : 'smooth' });
      }
    });
    if (pill) pill.innerHTML = 'ines-ribeiro<b>/portfolio/' + id + '</b>';
  }

  if (panes.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      // choose the pane closest to the top of the viewport that is visible
      var best = null;
      panes.forEach(function (p) {
        var r = p.getBoundingClientRect();
        var top = r.top - 140;
        if (r.bottom > 160 && (best === null || Math.abs(top) < Math.abs(best.d))) {
          best = { id: p.id, d: top };
        }
      });
      if (best) setActive(best.id);
    }, { threshold: [0, 0.02, 0.25, 0.5, 0.9] });
    panes.forEach(function (p) { spy.observe(p); });
    window.addEventListener('scroll', function () {
      if (openSlug) return;
      var best = null;
      panes.forEach(function (p) {
        var r = p.getBoundingClientRect();
        var top = r.top - 140;
        if (r.bottom > 160 && (best === null || Math.abs(top) < Math.abs(best.d))) best = { id: p.id, d: top };
      });
      if (best) setActive(best.id);
    }, { passive: true });
  }

  /* ---------- chrome nav buttons ---------- */
  $$('[data-nav]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.nav;
      if (k === 'back') history.back();
      else if (k === 'fwd') history.forward();
      else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = b.dataset.copy;
      var done = function () {
        var old = b.textContent;
        b.textContent = 'Copied'; b.dataset.done = '1';
        setTimeout(function () { b.textContent = old; b.dataset.done = ''; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, function () { window.prompt('Copy the address:', txt); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { window.prompt('Copy the address:', txt); }
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- intro video ---------- */
  var player = $('#player'), video = $('#introVideo'), playBtn = $('#playBtn');
  if (player && video && playBtn) {
    playBtn.addEventListener('click', function () {
      video.muted = false;
      video.controls = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () { video.muted = true; video.play(); });
      player.classList.add('is-playing');
    });
    video.addEventListener('ended', function () { player.classList.remove('is-playing'); video.controls = false; });
    video.addEventListener('pause', function () { if (video.currentTime === 0) player.classList.remove('is-playing'); });
  }

  /* ==================================================================
     In-page document viewer
     Case studies, résumé and cover letter open inside the browser
     window instead of navigating away. Each keeps its own URL.
     ================================================================== */
  var browser = $('.browser');
  if (!browser) return;

  var viewer = document.createElement('div');
  viewer.className = 'viewer';
  viewer.setAttribute('role', 'region');
  viewer.setAttribute('aria-label', 'Document');
  viewer.hidden = true;
  viewer.innerHTML =
    '<div class="viewer__bar">' +
      '<button class="viewer__back" type="button">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>' +
        '<span>Back to the portfolio</span>' +
      '</button>' +
      '<div class="viewer__crumb" id="viewerCrumb"></div>' +
    '</div>' +
    '<div class="viewer__body" id="viewerBody"><div class="viewer__loading">Opening…</div></div>';
  browser.appendChild(viewer);

  var vBody  = $('#viewerBody');
  var vCrumb = $('#viewerCrumb');
  var vBack  = $('.viewer__back', viewer);
  var cache  = {};
  var lastFocus = null;

  var TITLES = {
    'daxuen': 'DAXUEN — Brand & Content Strategy',
    'claus-porto': 'Claus Porto — GCC Market Entry',
    'qalima': 'Qalima — Building a brand from zero',
    'el-shai-the-sims': 'El-Shai — Margot Robbie in “The Sims”',
    'el-shai-forever-is-now': 'El-Shai — Forever Is Now',
    'resume': 'Résumé',
    'cover-letter': 'Cover letter'
  };

  /* Site root, derived from this script's own URL, so paths stay correct no
     matter how deep the current URL is or what subpath the site is served from
     (e.g. /portfolio/ on GitHub Pages). Relative paths must never be handed to
     pushState + fetch together: after the first push the base has moved and
     they compound (/work/daxuen/work/daxuen/). */
  var ROOT = (function () {
    var s = document.currentScript;
    if (s && s.src) return s.src.replace(/assets\/js\/site\.js.*$/, '');
    return new URL('./', location.href).href;
  })();

  function pathFor(slug) {
    var rel = (slug === 'resume' || slug === 'cover-letter') ? slug + '/' : 'work/' + slug + '/';
    return new URL(rel, ROOT).pathname;
  }

  function openDoc(slug, push) {
    if (!TITLES[slug]) return false;
    lastFocus = document.activeElement;
    openSlug = slug;
    viewer.hidden = false;
    viewer.classList.add('is-open');
    browser.classList.add('is-viewing');
    document.documentElement.classList.add('viewing');
    vCrumb.textContent = TITLES[slug];
    if (pill) pill.innerHTML = 'ines-ribeiro<b>/portfolio/' + (slug === 'resume' || slug === 'cover-letter' ? slug : 'work/' + slug) + '</b>';
    tabs.forEach(function (t) { t.setAttribute('aria-current', 'false'); });
    window.scrollTo({ top: browser.offsetTop, behavior: 'auto' });

    if (push) history.pushState({ doc: slug }, '', pathFor(slug));

    if (cache[slug]) { paint(cache[slug]); return true; }
    vBody.innerHTML = '<div class="viewer__loading">Opening…</div>';
    fetch(pathFor(slug), { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var main = doc.querySelector('main.doc') || doc.querySelector('main');
        if (!main) throw new Error('no content');
        // the document was written for a page two levels deep; re-base its
        // relative URLs onto the site root so they resolve from here
        main.querySelectorAll('[href],[src]').forEach(function (el) {
          ['href', 'src'].forEach(function (a) {
            var v = el.getAttribute(a);
            if (!v || /^(https?:|mailto:|tel:|data:|#|\/)/.test(v)) return;
            el.setAttribute(a, new URL(v, new URL(pathFor(slug), location.origin)).pathname);
          });
        });
        cache[slug] = main.innerHTML;
        if (openSlug === slug) paint(cache[slug]);
      })
      .catch(function () { window.location.href = pathFor(slug); });
    return true;
  }

  function paint(html) {
    vBody.innerHTML = html;
    vBody.scrollTop = 0;
    if (vBack) vBack.focus();
    // reveal anything inside straight away
    $$('.reveal', vBody).forEach(function (el) { el.classList.add('in'); });
    wireCarousels(vBody);
  }

  function closeDoc(push) {
    if (!openSlug) return;
    var slug = openSlug;
    openSlug = null;
    viewer.classList.remove('is-open');
    browser.classList.remove('is-viewing');
    document.documentElement.classList.remove('viewing');
    viewer.hidden = true;
    if (push) history.pushState({}, '', new URL('./', ROOT).pathname);
    var back = document.querySelector('[data-doc="' + slug + '"]');
    if (back) {
      var pane = back.closest('.pane');
      if (pane) pane.scrollIntoView({ behavior: 'auto', block: 'start' });
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-doc]') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (openDoc(a.dataset.doc, true)) e.preventDefault();
  });

  if (vBack) vBack.addEventListener('click', function () { closeDoc(true); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openSlug) closeDoc(true);
  });

  window.addEventListener('popstate', function (e) {
    var s = e.state && e.state.doc;
    if (s) openDoc(s, false);
    else if (openSlug) closeDoc(false);
  });

  /* deep link: /portfolio/work/daxuen/ handled by the static page itself,
     but a hash form (#/work/daxuen) also opens the viewer */
  (function fromHash() {
    var m = /^#\/(?:work\/)?([a-z0-9-]+)$/.exec(location.hash);
    if (m && TITLES[m[1]]) openDoc(m[1], false);
  })();

  /* ---------- carousels inside documents ---------- */
  function wireCarousels(root) {
    $$('.carousel', root).forEach(function (c) {
      var track = $('.carousel__track', c);
      var dots  = $$('.carousel__dot', c);
      var prev  = $('[data-car="prev"]', c);
      var next  = $('[data-car="next"]', c);
      if (!track) return;
      var slides = $$('.carousel__slide', track);

      function idx() {
        var w = track.clientWidth;
        return Math.round(track.scrollLeft / (w || 1));
      }
      function go(i) {
        i = Math.max(0, Math.min(slides.length - 1, i));
        track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      }
      function sync() {
        var i = idx();
        dots.forEach(function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
        if (prev) prev.disabled = i === 0;
        if (next) next.disabled = i === slides.length - 1;
        var lab = $('.carousel__count', c);
        if (lab) lab.textContent = (i + 1) + ' / ' + slides.length;
      }
      track.addEventListener('scroll', function () { window.requestAnimationFrame(sync); }, { passive: true });
      if (prev) prev.addEventListener('click', function () { go(idx() - 1); });
      if (next) next.addEventListener('click', function () { go(idx() + 1); });
      dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); }); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { go(idx() - 1); e.preventDefault(); }
        if (e.key === 'ArrowRight') { go(idx() + 1); e.preventDefault(); }
      });
      sync();
    });
  }
  wireCarousels(document);
})();
