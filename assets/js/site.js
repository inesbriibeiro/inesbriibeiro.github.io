/* Inês Ribeiro — portfolio behaviour
   Progressive enhancement only: every link works with JS disabled. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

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

  var openSlug = null;   /* slug of the document currently open in the viewer */

  /* Explicit scrolling. scrollIntoView() is unreliable once a sticky header is
     in play, and the two-argument scrollTo() silently no-ops in some engines,
     so every programmatic jump goes through here. */
  function scrollToY(y, smooth) {
    y = Math.max(0, Math.round(y));
    var opts = { top: y, left: 0, behavior: (smooth && !reduce) ? 'smooth' : 'instant' };
    try { window.scrollTo(opts); }
    catch (e) { window.scrollTo(0, y); }
  }
  function chromeH() {
    var c = document.querySelector('.chrome');
    return c ? c.getBoundingClientRect().height : 0;
  }
  function scrollToEl(el, smooth) {
    if (!el) return;
    var inBrowser = !!(el.closest && el.closest('.browser'));
    scrollToY(el.getBoundingClientRect().top + window.pageYOffset - (inBrowser ? chromeH() + 8 : 0), smooth);
  }

  /* ---------- year ---------- */
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ==================================================================
     Entrance reveals
     ================================================================== */
  var reveals = $$('.reveal');
  function revealNow(el) { el.classList.add('in'); }

  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(revealNow);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { revealNow(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) revealNow(el);
      });
    });
    // Safety net: content must never stay invisible because an observer did not
    // fire (iframes, odd viewports, blocked scripts). Copy is not optional.
    setTimeout(function () {
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.5 && r.bottom > -200) revealNow(el);
      });
    }, 1200);
  }

  /* ==================================================================
     "What's in my bag" — the objects spill out of the bag
     ================================================================== */
  (function bag() {
    var scene = $('.scene');
    if (!scene || reduce) return;
    var hero  = $('.scene__hero', scene);
    var items = $$('.item', scene);
    if (!hero || !items.length) return;

    function prime() {
      var b = hero.getBoundingClientRect();
      var cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      items.forEach(function (el, i) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--dx', Math.round(cx - (r.left + r.width / 2)) + 'px');
        el.style.setProperty('--dy', Math.round(cy - (r.top + r.height / 2)) + 'px');
        el.style.setProperty('--dr', (i % 2 ? 1 : -1) * (8 + i * 3) + 'deg');
        el.style.setProperty('--d', (0.06 * i).toFixed(2) + 's');
      });
      scene.classList.add('burst');
    }

    prime();
    // measurements are meaningless until the artwork has laid out, so re-prime
    // whenever anything in the scene finishes loading or resizes
    $$('img', scene).forEach(function (im) {
      if (!im.complete) im.addEventListener('load', function () {
        if (!scene.classList.contains('go')) prime();
      }, { once: true });
    });
    window.addEventListener('load', function () {
      if (!scene.classList.contains('go')) prime();
    });
    var ro = window.ResizeObserver ? new ResizeObserver(function () {
      if (!scene.classList.contains('go')) prime();
    }) : null;
    if (ro) ro.observe(scene);

    var btn  = $('#bagOpen');
    var hint = $('#bagHint');

    function spill() {
      prime();
      // if the artwork has not laid out yet there is nothing to burst from
      var ready = items.some(function (el) {
        return Math.abs(parseFloat(el.style.getPropertyValue('--dx')) || 0) > 4;
      });
      var run = function () {
        requestAnimationFrame(function () { scene.classList.add('go'); });
        if (btn) btn.setAttribute('aria-expanded', 'true');
        if (hint) hint.textContent = 'Play again';
      };
      if (ready) run(); else setTimeout(function () { prime(); run(); }, 250);
    }

    function replay() {
      scene.classList.remove('go');
      // force a reflow so the browser treats this as a fresh transition
      void scene.offsetWidth;
      spill();
    }

    // plays by itself the first time the section comes into view
    var fire = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spill();
        fire.disconnect();
        if (ro) ro.disconnect();
      });
    }, { threshold: 0.28 });
    fire.observe(scene);

    if (btn) btn.addEventListener('click', replay);
  })();

  /* ==================================================================
     The plane flies across when the section arrives
     ================================================================== */
  (function plane() {
    var strip = $('.plane-strip');
    if (!strip) return;
    if (reduce) { strip.classList.add('in'); return; }
    var ob = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { strip.classList.add('in'); ob.disconnect(); }
      });
    }, { threshold: 0.5 });
    ob.observe(strip);
  })();

  /* ==================================================================
     Tab strip — scroll spy and in-page navigation
     ================================================================== */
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

  function spy() {
    if (openSlug) return;
    var best = null;
    panes.forEach(function (p) {
      var r = p.getBoundingClientRect();
      var top = r.top - 140;
      if (r.bottom > 160 && (best === null || Math.abs(top) < Math.abs(best.d))) {
        best = { id: p.id, d: top };
      }
    });
    if (best) setActive(best.id);
  }

  if (panes.length) {
    window.addEventListener('scroll', function () { window.requestAnimationFrame(spy); }, { passive: true });
    spy();
  }

  /* Tabs are handled in JS so they keep working while a document is open —
     the <base> tag would otherwise turn "#skills" into a full page load. */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-tab]') : null;
    if (!t) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    var id = t.dataset.tab;
    var go = function () {
      var el = document.getElementById(id);
      if (!el) return;
      scrollToEl(el, true);
      setActive(id);
    };
    if (openSlug) { closeDoc(true); setTimeout(go, 60); } else { go(); }
  });

  /* ---------- chrome nav buttons ---------- */
  $$('[data-nav]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.nav;
      if (k === 'back') history.back();
      else if (k === 'fwd') history.forward();
      else scrollToY(0, true);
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
     Decks — case studies as a click-through presentation
     ================================================================== */
  function wireDecks(root) {
    $$('[data-deck]', root).forEach(function (deck) {
      if (deck.dataset.deckReady) return;
      deck.dataset.deckReady = '1';

      var slides = $$('.deck__slide', deck);
      var dots   = $$('[data-deck-dot]', deck);
      var prev   = $('[data-deck-prev]', deck);
      var next   = $('[data-deck-next]', deck);
      var count  = $('[data-deck-count]', deck);
      var cap    = $('[data-deck-caption]', deck);
      var full   = $('[data-deck-full]', deck);
      var stage  = $('.deck__slides', deck);
      var i = 0;

      function show(n) {
        n = Math.max(0, Math.min(slides.length - 1, n));
        if (n === i) return;
        // a slide can hold more than one film — silence all of them on the way out
        if (slides[i]) $$('video', slides[i]).forEach(function (v) {
          if (!v.paused) v.pause();
        });
        slides[i].classList.remove('is-current');
        i = n;
        slides[i].classList.add('is-current');
        // wake the next couple of slides so the crossfade is never blank
        [i + 1, i + 2].forEach(function (k) {
          var img = slides[k] && slides[k].querySelector('img[loading="lazy"]');
          if (img) img.loading = 'eager';
        });
        dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
        if (count) count.textContent = (i + 1) + ' / ' + slides.length;
        if (cap) cap.textContent = slides[i].dataset.caption || '';
        if (prev) prev.disabled = i === 0;
        if (next) next.disabled = i === slides.length - 1;
      }

      if (prev) prev.addEventListener('click', function (e) { e.stopPropagation(); show(i - 1); });
      if (next) next.addEventListener('click', function (e) { e.stopPropagation(); show(i + 1); });
      dots.forEach(function (d, k) {
        d.addEventListener('click', function (e) { e.stopPropagation(); show(k); });
      });

      /* click the slide: right side forward, left edge back — but never steal
         a click meant for the video controls */
      if (stage) stage.addEventListener('click', function (e) {
        if (e.target.closest('video')) return;
        var r = stage.getBoundingClientRect();
        show(i + (e.clientX - r.left > r.width * 0.28 ? 1 : -1));
      });

      deck.setAttribute('tabindex', '0');
      deck.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'PageDown') { show(i + 1); e.preventDefault(); }
        if (e.key === 'ArrowLeft'  || e.key === 'PageUp')   { show(i - 1); e.preventDefault(); }
        if (e.key === 'Home') { show(0); e.preventDefault(); }
        if (e.key === 'End')  { show(slides.length - 1); e.preventDefault(); }
      });

      if (full) full.addEventListener('click', function () {
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        if (deck.requestFullscreen) {
          var p = deck.requestFullscreen();
          if (p && p.then) p.then(function () { deck.focus(); }, function () {});
        }
      });

      /* The reel wall: three films on one slide.
         Three across means each tile is narrow, and a browser's control bar
         would sit across the bottom of every one of them — right where these
         reels carry their subtitles. So the bar is kept off while the film
         runs and only appears while the pointer is actually on that tile;
         move away and the picture is clean again. A round play badge — the
         way the page reads in her deck — stands in the rest of the time. The
         markup still carries `controls`, so with scripting off it degrades to
         a plain, working video. */
      var reels = $$('[data-reel]', deck);
      if (reels.length) {
        var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        reels.forEach(function (v) {
          v.controls = false;
          var started = false, over = false;

          var badge = document.createElement('button');
          badge.type = 'button';
          badge.className = 'reels__play ' + (v.className.match(/reels__v--\d+/) || [''])[0];
          badge.setAttribute('aria-label', 'Play — ' + (v.getAttribute('aria-label') || 'reel'));
          v.parentNode.insertBefore(badge, v.nextSibling);

          /* One place decides what is showing.
             The bar is only ever on for a film that has started, on a real
             pointer, while that pointer is on the tile. The badge covers the
             whole tile, so it has to stand down whenever the bar is up or it
             would swallow the clicks meant for the scrubber. */
          function sync() {
            v.controls = !coarse && started && over;
            badge.hidden = !(!started || (v.paused && !v.controls));
          }
          ['mouseenter', 'mouseleave'].forEach(function (ev) {
            [v, badge].forEach(function (el) {
              el.addEventListener(ev, function () { over = (ev === 'mouseenter'); sync(); });
            });
          });

          function start() {
            started = true;
            var p = v.play();
            sync();
            if (p && p.catch) p.catch(function () { started = false; sync(); });
            // on a phone the tile is thumbnail-sized, so send it full screen
            if (!coarse) return;
            var big = function () {
              if (v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); return; } catch (e) {} }
              if (v.requestFullscreen) { var q = v.requestFullscreen(); if (q && q.catch) q.catch(function () {}); }
            };
            if (v.readyState >= 1) big();
            else v.addEventListener('loadedmetadata', big, { once: true });
          }
          badge.addEventListener('click', function (e) { e.stopPropagation(); start(); });

          // with no bar showing, the picture itself is the play/pause control
          v.addEventListener('click', function (e) {
            if (v.controls) return;              // the browser's own bar has it
            e.stopPropagation();
            if (v.paused) start(); else v.pause();
          });

          // one voice at a time
          v.addEventListener('play', function () {
            started = true;
            reels.forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
            sync();
          });
          // paused mid-way: the badge comes back, so there is always a way in
          v.addEventListener('pause', function () { sync(); });
          // back to a clean tile once it has run its course
          v.addEventListener('ended', function () {
            started = false; over = false; sync(); v.load();
          });
        });
      }

      if (prev) prev.disabled = true;
      if (slides.length < 2 && next) next.disabled = true;
    });
  }
  wireDecks(document);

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
  var returnTo = null;
  var returnY = 0;      /* where the reader was before opening a document */

  var TITLES = {
    'daxuen': 'DAXUEN — Brand & Content Strategy',
    'claus-porto': 'Claus Porto — GCC Market Entry',
    'qalima': 'Qalima — Building a brand from zero',
    'el-shai-the-sims': 'El-Shai — Margot Robbie in “The Sims”',
    'el-shai-forever-is-now': 'El-Shai — Forever Is Now',
    'resume': 'Résumé',
    'cover-letter': 'Cover letter'
  };

  function pathFor(slug) {
    var rel = (slug === 'resume' || slug === 'cover-letter') ? slug + '/' : 'work/' + slug + '/';
    return new URL(rel, ROOT).pathname;
  }

  /* Always land on the document's own headline, never wherever the page
     happened to be scrolled. Called again after paint because the page height
     changes when the panes are swapped for the document. */
  function toTop() { scrollToY(browser.offsetTop - 4, false); }

  function openDoc(slug, push) {
    if (!TITLES[slug]) return false;
    var active = document.activeElement;
    if (!openSlug) {
      // remember the exact spot so closing puts the reader back where they were
      returnY = window.pageYOffset;
      var pane = active && active.closest ? active.closest('.pane') : null;
      returnTo = pane ? pane.id : null;
      lastFocus = active;
    }
    openSlug = slug;
    viewer.hidden = false;
    viewer.classList.add('is-open');
    browser.classList.add('is-viewing');
    document.documentElement.classList.add('viewing');
    vCrumb.textContent = TITLES[slug];
    if (pill) {
      pill.innerHTML = 'ines-ribeiro<b>/portfolio/' +
        (slug === 'resume' || slug === 'cover-letter' ? slug : 'work/' + slug) + '</b>';
    }
    tabs.forEach(function (t) { t.setAttribute('aria-current', 'false'); });

    if (push) history.pushState({ doc: slug }, '', pathFor(slug));

    if (cache[slug]) { paint(cache[slug]); return true; }

    vBody.innerHTML = '<div class="viewer__loading">Opening…</div>';
    toTop();
    fetch(pathFor(slug), { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var main = doc.querySelector('main.doc') || doc.querySelector('main');
        if (!main) throw new Error('no content');
        // the document was written for a page two levels deep; re-base its
        // relative URLs onto the site root so they resolve from here
        var docBase = new URL(pathFor(slug), location.origin);
        main.querySelectorAll('[href],[src],[poster]').forEach(function (el) {
          ['href', 'src', 'poster'].forEach(function (a) {
            var v = el.getAttribute(a);
            if (!v || /^(https?:|mailto:|tel:|data:|#|\/)/.test(v)) return;
            el.setAttribute(a, new URL(v, docBase).pathname);
          });
        });
        cache[slug] = {
          html: main.innerHTML,
          cls: main.className,                       // doc / doc--deck / doc--post
          theme: main.getAttribute('data-theme') || ''
        };
        if (openSlug === slug) paint(cache[slug]);
      })
      .catch(function () { window.location.href = pathFor(slug); });
    return true;
  }

  function paint(doc) {
    // carry the document's own palette into the viewer, so opening a case
    // study in place looks the same as opening its standalone page
    vBody.className = 'viewer__body ' + (doc.cls || '');
    if (doc.theme) { vBody.setAttribute('data-theme', doc.theme); viewer.setAttribute('data-theme', doc.theme); }
    else { vBody.removeAttribute('data-theme'); viewer.removeAttribute('data-theme'); }
    vBody.innerHTML = doc.html;
    $$('.reveal', vBody).forEach(function (el) { el.classList.add('in'); });
    wireCarousels(vBody);
    wireDecks(vBody);
    // scroll only once the document is actually in the layout; images inside
    // it keep arriving, so settle the position a couple of times.
    // Each one checks the document is still open first: closing before it has
    // settled used to let a stale call fire a frame after closeDoc had put the
    // reader back, snapping them to the top of the window instead.
    var settle = function () { if (openSlug) toTop(); };
    requestAnimationFrame(function () {
      settle();
      requestAnimationFrame(settle);
    });
    setTimeout(settle, 120);
    if (vBack) vBack.focus({ preventScroll: true });
  }

  function closeDoc(push) {
    if (!openSlug) return;
    openSlug = null;
    viewer.classList.remove('is-open');
    browser.classList.remove('is-viewing');
    document.documentElement.classList.remove('viewing');
    viewer.hidden = true;
    vBody.innerHTML = '';
    vBody.className = 'viewer__body';
    vBody.removeAttribute('data-theme');
    viewer.removeAttribute('data-theme');
    if (push) history.pushState({}, '', new URL('./', ROOT).pathname);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    // restore the previous scroll position; fall back to the section that held
    // the link if the page has changed height in the meantime
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (returnY > 0 && returnY <= max) scrollToY(returnY, false);
      else scrollToEl(returnTo && document.getElementById(returnTo), false);
      spy();
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-doc]') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (openDoc(a.dataset.doc, true)) e.preventDefault();
  });

  if (vBack) vBack.addEventListener('click', function () { closeDoc(true); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openSlug && !document.fullscreenElement) closeDoc(true);
  });

  window.addEventListener('popstate', function (e) {
    var s = e.state && e.state.doc;
    if (s) openDoc(s, false);
    else if (openSlug) closeDoc(false);
  });

  (function fromHash() {
    var m = /^#\/(?:work\/)?([a-z0-9-]+)$/.exec(location.hash);
    if (m && TITLES[m[1]]) openDoc(m[1], false);
  })();

  /* ---------- carousels inside documents ---------- */
  function wireCarousels(root) {
    $$('.carousel', root).forEach(function (c) {
      if (c.dataset.carReady) return;
      c.dataset.carReady = '1';
      var track = $('.carousel__track', c);
      var dots  = $$('.carousel__dot', c);
      var prev  = $('[data-car="prev"]', c);
      var next  = $('[data-car="next"]', c);
      if (!track) return;
      var slides = $$('.carousel__slide', track);

      function idx() { return Math.round(track.scrollLeft / (track.clientWidth || 1)); }
      function go(n) {
        n = Math.max(0, Math.min(slides.length - 1, n));
        track.scrollTo({ left: n * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      }
      function sync() {
        var n = idx();
        dots.forEach(function (d, k) { d.setAttribute('aria-current', k === n ? 'true' : 'false'); });
        if (prev) prev.disabled = n === 0;
        if (next) next.disabled = n === slides.length - 1;
        var lab = $('.carousel__count', c);
        if (lab) lab.textContent = (n + 1) + ' / ' + slides.length;
      }
      track.addEventListener('scroll', function () { window.requestAnimationFrame(sync); }, { passive: true });
      if (prev) prev.addEventListener('click', function () { go(idx() - 1); });
      if (next) next.addEventListener('click', function () { go(idx() + 1); });
      dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft')  { go(idx() - 1); e.preventDefault(); }
        if (e.key === 'ArrowRight') { go(idx() + 1); e.preventDefault(); }
      });
      sync();
    });
  }
  wireCarousels(document);
})();
