/**
 * MANGALAM ROPE PIPES — script.js
 * ─────────────────────────────────────────────────────
 * Sections:
 *   1. Helpers
 *   2. Sticky header
 *   3. Hamburger / mobile menu
 *   4. Smooth scroll
 *   5. Carousel (slides, thumbs, dots, swipe, keyboard, auto-play)
 *   6. Zoom lens + result panel
 *   7. FAQ accordion
 *   8. Process tabs
 *   9. Industries scroll
 *  10. Modals (open / close)
 *  11. Product detail modal
 *  12. Specs modal
 *  13. Saved Quotes panel (localStorage)
 *  14. Submit quote form
 *  15. Catalogue email request
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────
     1. HELPERS
  ───────────────────────────────────────── */
  function qs(sel) { return document.querySelector(sel); }
  function qsa(sel) { return Array.from(document.querySelectorAll(sel)); }

  /**
   * Show a toast notification.
   * @param {string} msg  – message text
   * @param {string} icon – emoji icon (default ✅)
   */
  function showToast(msg, icon) {
    icon = icon || '✅';
    qs('#toastMsg').textContent = msg;
    qs('.toast-icon').textContent = icon;
    var t = qs('#toast');
    t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 3500);
  }

  /* ─────────────────────────────────────────
     2. STICKY HEADER
     Appears when scrolling past the hero fold
     on scroll-down; disappears on scroll-up.
  ───────────────────────────────────────── */
  var stickyBar = qs('#stickyBar');
  var mainNav   = qs('#mainNav');
  var hero      = qs('#hero');
  var lastY     = 0;
  var heroEnd   = 0;

  function calcHeroEnd() {
    heroEnd = hero
      ? hero.getBoundingClientRect().bottom + window.scrollY
      : 500;
  }

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (y > heroEnd && y > lastY) {
      stickyBar.classList.add('show');
    } else if (y <= lastY) {
      stickyBar.classList.remove('show');
    }
    mainNav.classList.toggle('scrolled', y > 8);
    lastY = y;
  }, { passive: true });

  window.addEventListener('resize', calcHeroEnd);
  calcHeroEnd();

  /* ─────────────────────────────────────────
     3. HAMBURGER / MOBILE MENU
  ───────────────────────────────────────── */
  var hbg = qs('#hamburger');
  var mob = qs('#mobMenu');

  hbg.addEventListener('click', function () {
    hbg.classList.toggle('open');
    mob.classList.toggle('open');
    hbg.setAttribute('aria-expanded', hbg.classList.contains('open').toString());
  });

  qsa('.mob-menu a').forEach(function (a) {
    a.addEventListener('click', function () {
      hbg.classList.remove('open');
      mob.classList.remove('open');
      hbg.setAttribute('aria-expanded', 'false');
    });
  });

  /* ─────────────────────────────────────────
     4. SMOOTH SCROLL
     All anchor hrefs + scrollToContact()
  ───────────────────────────────────────── */
  function scrollSmooth(el) {
    if (!el) return;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 80,
      behavior: 'smooth'
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    scrollSmooth(el);
  });

  /** Called by inline onclick on CTA buttons */
  window.scrollToContact = function (e) {
    if (e) e.preventDefault();
    scrollSmooth(qs('#contact'));
  };

  /* ─────────────────────────────────────────
     5. CAROUSEL
     – Slides, thumbnails, progress dots
     – Touch swipe support
     – Keyboard arrow navigation
     – Auto-play (pauses on hover)
  ───────────────────────────────────────── */
  var slides    = qsa('.car-slide');
  var thumbBtns = qsa('.thumb');
  var carMain   = qs('#carMain');
  var dotsWrap  = qs('#carDots');
  var curSlide  = 0;

  /* Build dots dynamically */
  slides.forEach(function (_, i) {
    var d = document.createElement('button');
    d.className = 'car-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    d.addEventListener('click', function () { goTo(i); });
    dotsWrap.appendChild(d);
  });
  var dots = qsa('.car-dot');

  /**
   * Activate slide at index i (wraps around).
   */
  function goTo(i) {
    if (i < 0) i = slides.length - 1;
    if (i >= slides.length) i = 0;
    slides.forEach(function (s, x) { s.classList.toggle('active', x === i); });
    thumbBtns.forEach(function (t, x) { t.classList.toggle('active', x === i); });
    dots.forEach(function (d, x) { d.classList.toggle('active', x === i); });
    curSlide = i;
    updateZoomSrc();
  }

  qs('#carPrev').addEventListener('click', function () { goTo(curSlide - 1); });
  qs('#carNext').addEventListener('click', function () { goTo(curSlide + 1); });
  thumbBtns.forEach(function (t) {
    t.addEventListener('click', function () { goTo(parseInt(t.dataset.idx, 10)); });
  });

  /* Touch swipe */
  var touchStartX = 0;
  carMain.addEventListener('touchstart', function (e) {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  carMain.addEventListener('touchend', function (e) {
    var diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? curSlide + 1 : curSlide - 1);
  });

  /* Keyboard navigation */
  carMain.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft')  goTo(curSlide - 1);
    if (e.key === 'ArrowRight') goTo(curSlide + 1);
  });

  /* Auto-play — 5 s interval, pauses on hover */
  var autoTimer = setInterval(function () { goTo(curSlide + 1); }, 5000);
  carMain.addEventListener('mouseenter', function () { clearInterval(autoTimer); });
  carMain.addEventListener('mouseleave', function () {
    autoTimer = setInterval(function () { goTo(curSlide + 1); }, 5000);
  });

  /* ─────────────────────────────────────────
     6. ZOOM LENS + RESULT PANEL
     Tracks mouse position on active slide,
     shows a magnified region in a floating
     panel to the right (or below on small screens).
  ───────────────────────────────────────── */
  var ZOOM_FACTOR = 2.8;
  var LENS_W      = 88;
  var LENS_H      = 88;
  var zoomResult  = qs('#zoomResult');

  /** Sync the zoom panel's background image to the current slide. */
  function updateZoomSrc() {
    var img = slides[curSlide] && slides[curSlide].querySelector('img');
    if (img) zoomResult.style.backgroundImage = "url('" + img.src + "')";
  }
  updateZoomSrc();

  /** Position the zoom panel — right of image if there's room, else below. */
  function positionZoomResult() {
    var r = carMain.getBoundingClientRect();
    if (r.right + 315 <= window.innerWidth) {
      zoomResult.style.right  = '-310px';
      zoomResult.style.left   = 'auto';
      zoomResult.style.top    = '0';
      zoomResult.style.bottom = 'auto';
    } else {
      zoomResult.style.right  = 'auto';
      zoomResult.style.left   = '0';
      zoomResult.style.top    = 'auto';
      zoomResult.style.bottom = '-310px';
    }
  }
  window.addEventListener('resize', positionZoomResult);
  positionZoomResult();

  /* Bind mousemove / mouseleave on each slide */
  slides.forEach(function (slide) {
    var lens = slide.querySelector('.zoom-lens');
    var img  = slide.querySelector('img');
    if (!lens || !img) return;

    slide.addEventListener('mousemove', function (e) {
      if (!slide.classList.contains('active')) return;

      var rect = carMain.getBoundingClientRect();
      var W = rect.width;
      var H = rect.height;

      /* Clamp lens position within image bounds */
      var lx = Math.max(0, Math.min(e.clientX - rect.left - LENS_W / 2, W - LENS_W));
      var ly = Math.max(0, Math.min(e.clientY - rect.top  - LENS_H / 2, H - LENS_H));

      lens.style.display = 'block';
      lens.style.left    = lx + 'px';
      lens.style.top     = ly + 'px';

      zoomResult.style.display            = 'block';
      zoomResult.style.backgroundSize     = (W * ZOOM_FACTOR) + 'px ' + (H * ZOOM_FACTOR) + 'px';
      zoomResult.style.backgroundPosition = (-lx * ZOOM_FACTOR) + 'px ' + (-ly * ZOOM_FACTOR) + 'px';
    });

    slide.addEventListener('mouseleave', function () {
      lens.style.display       = 'none';
      zoomResult.style.display = 'none';
    });
  });

  /* ─────────────────────────────────────────
     7. FAQ ACCORDION
     Only one item open at a time.
  ───────────────────────────────────────── */
  qsa('.faq-item').forEach(function (item) {
    item.querySelector('.faq-q').addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      /* Close all */
      qsa('.faq-item').forEach(function (fi) {
        fi.classList.remove('open');
        fi.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      /* Re-open if it was closed */
      if (!wasOpen) {
        item.classList.add('open');
        item.querySelector('.faq-q').setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ─────────────────────────────────────────
     8. PROCESS TABS
  ───────────────────────────────────────── */
  qsa('.proc-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var step = tab.dataset.step;
      qsa('.proc-tab').forEach(function (t) { t.classList.remove('active'); });
      qsa('.proc-panel').forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      var panel = document.querySelector('.proc-panel[data-panel="' + step + '"]');
      if (panel) panel.classList.add('active');
    });
  });

  /* ─────────────────────────────────────────
     9. INDUSTRIES SCROLL
  ───────────────────────────────────────── */
  var indTrack = qs('#indTrack');
  qs('#indPrev').addEventListener('click', function () {
    indTrack.scrollBy({ left: -260, behavior: 'smooth' });
  });
  qs('#indNext').addEventListener('click', function () {
    indTrack.scrollBy({ left: 260,  behavior: 'smooth' });
  });

  /* ─────────────────────────────────────────
     10. MODALS — open / close
  ───────────────────────────────────────── */
  window.openModal = function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeModal = function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    document.body.style.overflow = '';
  };

  /* Close on overlay background click */
  qsa('.modal-overlay').forEach(function (ov) {
    ov.addEventListener('click', function (e) {
      if (e.target === ov) {
        ov.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  });

  /* ESC key closes all modals and panels */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      qsa('.modal-overlay').forEach(function (ov) { ov.classList.remove('open'); });
      document.body.style.overflow = '';
      closeSavedPanel();
    }
  });

  /* ─────────────────────────────────────────
     11. PRODUCT DETAIL MODAL
     Triggered by industry cards, portfolio
     "Learn More" links, and footer links.
  ───────────────────────────────────────── */
  window.openProductModal = function (title, desc) {
    qs('#modalTitle').textContent = title;
    qs('#modalBody').innerHTML =
      '<p>' + desc + '</p><br/>' +
      '<button class="btn btn-forest btn-full" ' +
        'onclick="closeModal(\'productModal\');scrollToContact(event)">' +
        'Enquire About This Product' +
      '</button>';
    window.openModal('productModal');
  };

  /* ─────────────────────────────────────────
     12. SPECS FULL-DETAIL MODAL
     Triggered by "View Technical Specs" button.
  ───────────────────────────────────────── */
  window.openSpecsModal = function () {
    qs('#modalTitle').textContent = 'Full Technical Specifications';
    qs('#modalBody').innerHTML =
      '<div class="spec-list">' +
        '<div class="spec-row"><span class="spec-key">Pipe Diameter Range</span><span class="spec-val">20mm – 1600mm</span></div>' +
        '<div class="spec-row"><span class="spec-key">Pressure Ratings</span><span class="spec-val">PN 2.5 – PN 16</span></div>' +
        '<div class="spec-row"><span class="spec-key">Standard Dimension Ratio</span><span class="spec-val">SDR 33 – SDR 11</span></div>' +
        '<div class="spec-row"><span class="spec-key">Operating Temperature</span><span class="spec-val">-40°C to +80°C</span></div>' +
        '<div class="spec-row"><span class="spec-key">Service Life</span><span class="spec-val">50+ Years</span></div>' +
        '<div class="spec-row"><span class="spec-key">Material Density</span><span class="spec-val">0.95 – 0.96 g/cm³</span></div>' +
        '<div class="spec-row"><span class="spec-key">Certification Standards</span><span class="spec-val">IS 5984, ISO 4427, ASTM D3035</span></div>' +
        '<div class="spec-row"><span class="spec-key">Joint Type</span><span class="spec-val">Butt Fusion, Electrofusion, Mechanical</span></div>' +
        '<div class="spec-row"><span class="spec-key">Country of Origin</span><span class="spec-val">India</span></div>' +
      '</div>';
    window.openModal('productModal');
  };

  /* ─────────────────────────────────────────
     13. SAVED QUOTES PANEL
     All enquiries are persisted to localStorage
     under the key "mrp_quotes".
  ───────────────────────────────────────── */
  function loadQuotes() {
    try { return JSON.parse(localStorage.getItem('mrp_quotes') || '[]'); }
    catch (e) { return []; }
  }

  function saveQuotes(arr) {
    try { localStorage.setItem('mrp_quotes', JSON.stringify(arr)); }
    catch (e) { /* storage unavailable */ }
  }

  /** Refresh the saved-panel DOM and FAB badge count. */
  function renderSaved() {
    var quotes = loadQuotes();
    var body   = qs('#savedBody');
    var fab    = qs('#fabCount');

    if (quotes.length === 0) {
      body.innerHTML = '<div class="saved-empty">No saved enquiries yet.<br/><br/>Fill the contact form to get started.</div>';
      fab.classList.add('hidden');
    } else {
      fab.classList.remove('hidden');
      fab.textContent = quotes.length;
      body.innerHTML = quotes.map(function (q, i) {
        return (
          '<div class="saved-item">' +
            '<span class="saved-del" onclick="deleteQuote(' + i + ')" title="Remove">✕ Remove</span>' +
            '<div class="s-name">' + escHtml(q.name) + '</div>' +
            '<div class="s-detail">📧 ' + escHtml(q.email) + '</div>' +
            '<div class="s-detail">🏢 ' + escHtml(q.company) + '</div>' +
            '<div class="s-detail">📞 +91 ' + escHtml(q.phone) + '</div>' +
            '<div class="s-time">⏱ ' + escHtml(q.time) + '</div>' +
          '</div>'
        );
      }).join('');
    }
  }

  /** Simple HTML-escape to prevent XSS from stored data. */
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Delete a single saved quote by index. */
  window.deleteQuote = function (i) {
    var quotes = loadQuotes();
    quotes.splice(i, 1);
    saveQuotes(quotes);
    renderSaved();
    showToast('Enquiry removed.', '🗑');
  };

  /** Open the saved quotes side panel. */
  window.openSavedPanel = function () {
    renderSaved();
    qs('#savedPanel').classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  /** Close the saved quotes side panel. */
  window.closeSavedPanel = function () {
    var panel = qs('#savedPanel');
    if (panel) {
      panel.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  /* Render on load to initialise FAB badge */
  renderSaved();

  /* ─────────────────────────────────────────
     14. SUBMIT QUOTE FORM
     Validates inputs, stores to localStorage,
     shows toast, clears fields.
  ───────────────────────────────────────── */
  window.submitQuote = function () {
    var name    = (qs('#cf-name').value    || '').trim();
    var company = (qs('#cf-company').value || '').trim();
    var email   = (qs('#cf-email').value   || '').trim();
    var phone   = (qs('#cf-phone').value   || '').trim();

    if (!name) {
      showToast('Please enter your full name.', '⚠️');
      qs('#cf-name').focus();
      return;
    }
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.', '⚠️');
      qs('#cf-email').focus();
      return;
    }
    if (!phone) {
      showToast('Please enter your phone number.', '⚠️');
      qs('#cf-phone').focus();
      return;
    }

    /* Save to localStorage */
    var quotes = loadQuotes();
    quotes.unshift({
      name:    name,
      company: company || '—',
      email:   email,
      phone:   phone,
      time:    new Date().toLocaleString('en-IN')
    });
    saveQuotes(quotes);
    renderSaved();

    /* Clear form fields */
    ['cf-name', 'cf-company', 'cf-email', 'cf-phone'].forEach(function (id) {
      document.getElementById(id).value = '';
    });

    showToast('Your enquiry has been saved! We will contact you soon.', '✅');
  };

  /* ─────────────────────────────────────────
     15. CATALOGUE EMAIL REQUEST
  ───────────────────────────────────────── */
  window.saveCatalogue = function () {
    var email = (qs('#catEmail').value || '').trim();

    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.', '⚠️');
      qs('#catEmail').focus();
      return;
    }

    var quotes = loadQuotes();
    quotes.unshift({
      name:    'Catalogue Request',
      company: '—',
      email:   email,
      phone:   '—',
      time:    new Date().toLocaleString('en-IN')
    });
    saveQuotes(quotes);
    renderSaved();

    qs('#catEmail').value = '';
    showToast("Catalogue request saved! We'll email you shortly.", '📬');
  };

})();
