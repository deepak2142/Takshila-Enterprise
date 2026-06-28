/* ============================================================
   TAKSHILA ENTERPRISE — Main JavaScript
   ============================================================ */

'use strict';

/* ============================================================
   1. LOADER
   ============================================================ */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  window.addEventListener('load', function () {
    setTimeout(function () {
      loader.classList.add('hidden');
      // Trigger hero animations after load
      document.querySelectorAll('.hero .line').forEach(function (el, i) {
        setTimeout(function () { el.classList.add('visible'); }, 200 + i * 150);
      });
      document.querySelectorAll('.hero .reveal-fade').forEach(function (el) {
        setTimeout(function () { el.classList.add('visible'); }, 600);
      });
    }, 2000);
  });
})();

/* ============================================================
   2. CUSTOM CURSOR
   ============================================================ */
(function initCursor() {
  var dot  = document.getElementById('cursorDot');
  var ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  var dotX = 0, dotY = 0, ringX = 0, ringY = 0;
  var mouseX = 0, mouseY = 0;

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left  = mouseX + 'px';
    dot.style.top   = mouseY + 'px';
  });

  // Smooth ring follow
  function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover expand
  var hoverTargets = 'a, button, .product-card, .collection-card, .gallery-item, .filter-btn, .faq-q, .magnetic';
  document.addEventListener('mouseover', function (e) {
    if (e.target.closest(hoverTargets)) ring.classList.add('hover');
  });
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest(hoverTargets)) ring.classList.remove('hover');
  });

  // Hide on leave window
  document.addEventListener('mouseleave', function () {
    dot.style.opacity = '0'; ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', function () {
    dot.style.opacity = '1'; ring.style.opacity = '0.6';
  });
})();

/* ============================================================
   3. NAVBAR — scroll behaviour + mobile menu
   ============================================================ */
(function initNavbar() {
  var navbar = document.getElementById('navbar');
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');
  if (!navbar) return;

  // Scroll styling
  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close on link click
    navLinks.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // Active link highlight on scroll
  var sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', function () {
    var scrollPos = window.scrollY + 100;
    sections.forEach(function (section) {
      if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
        document.querySelectorAll('.nav-link').forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + section.id) link.classList.add('active');
        });
      }
    });
  }, { passive: true });
})();

/* ============================================================
   4. SMOOTH SCROLL for anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
  anchor.addEventListener('click', function (e) {
    var target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      var offset = 80;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  });
});

/* ============================================================
   5. SCROLL REVEAL (Intersection Observer)
   ============================================================ */
(function initReveal() {
  var revealEls = document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-left, .reveal-right');

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(function (el) { observer.observe(el); });
})();

/* ============================================================
   6. ANIMATED COUNTERS
   ============================================================ */
(function initCounters() {
  var counters = document.querySelectorAll('.stat-num');
  if (!counters.length) return;

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    var duration = 1800;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  var counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(function (el) { counterObserver.observe(el); });
})();

/* ============================================================
   7. PRODUCT FILTER
   ============================================================ */
(function initFilter() {
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards      = document.querySelectorAll('.product-card');
  if (!filterBtns.length) return;

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = this.getAttribute('data-filter');

      // Update active btn
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      this.classList.add('active');

      // Filter cards with animation
      cards.forEach(function (card) {
        var cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeInCard 0.4s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Inject keyframe dynamically
  var style = document.createElement('style');
  style.textContent = '@keyframes fadeInCard { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }';
  document.head.appendChild(style);
})();

/* ============================================================
   8. TESTIMONIALS CAROUSEL
   ============================================================ */
(function initTestimonials() {
  var track  = document.getElementById('testiTrack');
  var prev   = document.getElementById('testiPrev');
  var next   = document.getElementById('testiNext');
  var dotsEl = document.getElementById('testiDots');
  if (!track) return;

  var cards     = track.querySelectorAll('.testi-card');
  var total     = cards.length;
  var current   = 0;
  var perView   = window.innerWidth < 768 ? 1 : 3;

  // Create dots
  var maxIndex = Math.max(0, total - perView);
  for (var i = 0; i <= maxIndex; i++) {
    var dot = document.createElement('div');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    (function (idx) {
      dot.addEventListener('click', function () { goTo(idx); });
    })(i);
    dotsEl.appendChild(dot);
  }

  function getCardWidth() {
    if (!cards[0]) return 0;
    return cards[0].offsetWidth + 24; // gap
  }

  function updateDots() {
    var dots = dotsEl.querySelectorAll('.testi-dot');
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === current);
    });
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex));
    track.style.transform = 'translateX(-' + (current * getCardWidth()) + 'px)';
    updateDots();
  }

  if (prev) prev.addEventListener('click', function () { goTo(current - 1); });
  if (next) next.addEventListener('click', function () { goTo(current + 1); });

  // Auto-advance
  var autoSlide = setInterval(function () {
    goTo(current >= maxIndex ? 0 : current + 1);
  }, 5000);

  track.addEventListener('mouseenter', function () { clearInterval(autoSlide); });
  track.addEventListener('mouseleave', function () {
    autoSlide = setInterval(function () {
      goTo(current >= maxIndex ? 0 : current + 1);
    }, 5000);
  });

  // Touch swipe
  var startX = 0;
  track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) goTo(dx < 0 ? current + 1 : current - 1);
  }, { passive: true });

  // Recalculate on resize
  window.addEventListener('resize', function () {
    perView = window.innerWidth < 768 ? 1 : 3;
    maxIndex = Math.max(0, total - perView);
    goTo(0);
  });
})();

/* ============================================================
   9. FAQ ACCORDION
   ============================================================ */
(function initFAQ() {
  var items = document.querySelectorAll('.faq-item');
  items.forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      // Close all
      items.forEach(function (i) { i.classList.remove('open'); });
      // Toggle current
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* ============================================================
   10. CONTACT FORM (UI only — no backend)
   ============================================================ */
(function initForm() {
  var form    = document.getElementById('contactForm');
  var success = document.getElementById('formSuccess');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Basic validation
    var required = form.querySelectorAll('[required]');
    var valid = true;
    required.forEach(function (field) {
      if (!field.value.trim()) {
        field.style.borderColor = '#C62828';
        valid = false;
        field.addEventListener('input', function () {
          field.style.borderColor = '';
        }, { once: true });
      }
    });
    if (!valid) return;

    // Simulate sending
    var btn = form.querySelector('.btn-primary');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(function () {
      form.style.display = 'none';
      if (success) success.style.display = 'block';
    }, 1200);
  });
})();

/* ============================================================
   11. BACK TO TOP
   ============================================================ */
(function initBackToTop() {
  var btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', function () {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============================================================
   12. MAGNETIC BUTTON EFFECT
   ============================================================ */
(function initMagnetic() {
  var magnets = document.querySelectorAll('.magnetic');
  magnets.forEach(function (magnet) {
    magnet.addEventListener('mousemove', function (e) {
      var rect = magnet.getBoundingClientRect();
      var x = e.clientX - rect.left - rect.width  / 2;
      var y = e.clientY - rect.top  - rect.height / 2;
      magnet.style.transform = 'translate(' + x * 0.25 + 'px, ' + y * 0.25 + 'px)';
    });
    magnet.addEventListener('mouseleave', function () {
      magnet.style.transform = '';
      magnet.style.transition = 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)';
      setTimeout(function () { magnet.style.transition = ''; }, 500);
    });
  });
})();

/* ============================================================
   13. PARALLAX on hero orbs (mouse move)
   ============================================================ */
(function initParallax() {
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var orbs = hero.querySelectorAll('.orb');

  hero.addEventListener('mousemove', function (e) {
    var rect = hero.getBoundingClientRect();
    var cx = (e.clientX - rect.left) / rect.width  - 0.5;
    var cy = (e.clientY - rect.top)  / rect.height - 0.5;

    orbs.forEach(function (orb, i) {
      var depth = (i + 1) * 20;
      orb.style.transform = 'translate(' + cx * depth + 'px, ' + cy * depth + 'px)';
    });
  });

  hero.addEventListener('mouseleave', function () {
    orbs.forEach(function (orb) { orb.style.transform = ''; });
  });
})();

/* ============================================================
   14. GALLERY LIGHTBOX (simple)
   ============================================================ */
(function initGallery() {
  var items = document.querySelectorAll('.gallery-item');
  if (!items.length) return;

  // Create lightbox DOM
  var lb = document.createElement('div');
  lb.innerHTML = '<div class="lb-overlay"></div><div class="lb-box"><button class="lb-close">✕</button><div class="lb-art"></div><p class="lb-caption"></p></div>';
  lb.id = 'lightbox';
  lb.style.cssText = 'display:none;position:fixed;inset:0;z-index:9900;align-items:center;justify-content:center;';

  var style = document.createElement('style');
  style.textContent = `
    #lightbox { display:none; }
    #lightbox.open { display:flex; }
    .lb-overlay { position:absolute;inset:0;background:rgba(14,8,4,0.92);backdrop-filter:blur(12px); }
    .lb-box { position:relative;z-index:1;background:#1A0D05;border:1px solid rgba(201,169,110,0.25);border-radius:20px;padding:40px;min-width:300px;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;animation:lbIn 0.35s ease; }
    @keyframes lbIn { from { opacity:0;transform:scale(0.9); } to { opacity:1;transform:scale(1); } }
    .lb-art { font-size:80px; }
    .lb-caption { font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:600;color:#fff;text-align:center; }
    .lb-close { position:absolute;top:16px;right:16px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.1);color:#C9A96E;font-size:16px;cursor:pointer;border:1px solid rgba(201,169,110,0.3);transition:background 0.3s; }
    .lb-close:hover { background:var(--gold); color:#fff; }
  `;
  document.head.appendChild(style);
  document.body.appendChild(lb);

  var lbOverlay = lb.querySelector('.lb-overlay');
  var lbClose   = lb.querySelector('.lb-close');
  var lbArt     = lb.querySelector('.lb-art');
  var lbCaption = lb.querySelector('.lb-caption');

  function openLightbox(item) {
    lbArt.textContent     = item.querySelector('.gall-icon').textContent;
    lbCaption.textContent = item.querySelector('.gall-label').textContent;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }

  items.forEach(function (item) {
    item.addEventListener('click', function () { openLightbox(item); });
  });
  lbOverlay.addEventListener('click', closeLightbox);
  lbClose.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });
})();

/* ============================================================
   15. LOAD MORE PRODUCTS (toggle hidden)
   ============================================================ */
(function initLoadMore() {
  var btn = document.getElementById('loadMoreBtn');
  if (!btn) return;

  // Initially hide products beyond 6 if more than 6
  var cards = Array.from(document.querySelectorAll('.product-card'));
  if (cards.length <= 6) { btn.closest('.load-more-wrap').style.display = 'none'; return; }

  var extraCards = cards.slice(6);
  extraCards.forEach(function (c) { c.style.display = 'none'; });
  var expanded = false;

  btn.addEventListener('click', function () {
    expanded = !expanded;
    extraCards.forEach(function (c) {
      c.style.display = expanded ? '' : 'none';
    });
    btn.textContent = expanded ? 'Show Less' : 'View All Products';
  });
})();

/* ============================================================
   16. NAVBAR active link style injection
   ============================================================ */
(function injectActiveStyle() {
  var s = document.createElement('style');
  s.textContent = '.nav-link.active { color: var(--gold) !important; } .nav-link.active::after { width: 100% !important; }';
  document.head.appendChild(s);
})();

/* ============================================================
   17. SECTION entrance: hero lines trigger on load
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  // Ensure reveal works for elements already in view on load
  var visible = document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-left, .reveal-right');
  visible.forEach(function (el) {
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight - 40) el.classList.add('visible');
  });
});

/* ============================================================
   18. Product card subtle tilt on hover (3D)
   ============================================================ */
(function initCardTilt() {
  var cards = document.querySelectorAll('.product-card');
  cards.forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width  - 0.5;
      var y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = 'translateY(-8px) rotateY(' + x * 6 + 'deg) rotateX(' + (-y * 4) + 'deg)';
      card.style.transition = 'transform 0.1s ease';
    });
    card.addEventListener('mouseleave', function () {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94), box-shadow 0.4s ease';
    });
  });
})();

/* ============================================================
   19. WhatsApp float label tooltip
   ============================================================ */
(function initWATooltip() {
  var wa = document.querySelector('.whatsapp-float');
  if (!wa) return;

  var tip = document.createElement('span');
  tip.textContent = 'Chat with us!';
  tip.style.cssText = 'position:absolute;right:66px;background:#fff;color:#1A1A1A;font-size:12px;font-weight:600;padding:6px 12px;border-radius:8px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity 0.3s;box-shadow:0 4px 16px rgba(0,0,0,0.12);';
  wa.style.position = 'fixed';
  wa.appendChild(tip);

  wa.addEventListener('mouseenter', function () { tip.style.opacity = '1'; });
  wa.addEventListener('mouseleave', function () { tip.style.opacity = '0'; });
})();

/* ============================================================
   20. Page reveal — fade in body on load
   ============================================================ */
(function initPageReveal() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.6s ease';
  window.addEventListener('load', function () {
    setTimeout(function () { document.body.style.opacity = '1'; }, 100);
  });
})();
