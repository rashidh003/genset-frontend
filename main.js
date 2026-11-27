'use strict';

document.addEventListener('DOMContentLoaded', function () {

  // ── 1. STICKY HEADER ──
  const header = document.getElementById('site-header');
  const onScroll = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 60);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // ── 2. MOBILE DRAWER ──
  const hamburger = document.getElementById('hamburger');
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('drawer-overlay');
  const drawerClose = document.getElementById('drawer-close');

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    if (overlay) overlay.classList.add('open');
    if (hamburger) { hamburger.classList.add('open'); hamburger.setAttribute('aria-expanded', 'true'); }
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    if (hamburger) { hamburger.classList.remove('open'); hamburger.setAttribute('aria-expanded', 'false'); }
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (hamburger) hamburger.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  // Close drawer when a link is clicked
  if (drawer) {
    drawer.querySelectorAll('.drawer-link').forEach(link => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // ── 3. ACTIVE NAV LINK ──
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .drawer-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    const file = href.split('/').pop();
    if (file === currentFile || (currentFile === '' && file === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ── 4. SCROLL REVEAL ──
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // ── 5. STATS COUNTER ──
  const statsEl = document.querySelector('.stats-bar');
  if (statsEl) {
    const counterObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        document.querySelectorAll('.stat-number[data-target]').forEach(el => {
          const target = parseInt(el.dataset.target) || 0;
          const suffix = el.dataset.suffix || '';
          let current = 0;
          const step = Math.max(1, Math.ceil(target / 60));
          const timer = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = current + suffix;
            if (current >= target) clearInterval(timer);
          }, 25);
        });
        counterObs.disconnect();
      }
    }, { threshold: 0.4 });
    counterObs.observe(statsEl);
  }

  // ── 6. PRODUCT FILTER ──
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  if (filterBtns.length && productCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        productCards.forEach(card => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.style.display = show ? '' : 'none';
          if (show) setTimeout(() => { card.style.opacity = '1'; }, 10);
          else card.style.opacity = '0';
        });
      });
    });
  }

  // ── 7. TESTIMONIAL SLIDER ──
  const slides = document.querySelectorAll('.testi-slide');
  const prevBtn = document.getElementById('testi-prev');
  const nextBtn = document.getElementById('testi-next');
  const dotsContainer = document.getElementById('testi-dots');
  let current = 0, autoTimer;

  function showSlide(n) {
    if (!slides.length) return;
    slides[current].classList.remove('active');
    current = ((n % slides.length) + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dotsContainer) {
      dotsContainer.querySelectorAll('.testi-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }
  }

  if (slides.length) {
    showSlide(0);
    if (prevBtn) prevBtn.addEventListener('click', () => { showSlide(current - 1); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { showSlide(current + 1); resetAuto(); });
    if (dotsContainer) {
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => { showSlide(i); resetAuto(); });
        dotsContainer.appendChild(dot);
      });
    }
    function startAuto() { autoTimer = setInterval(() => showSlide(current + 1), 5000); }
    function resetAuto() { clearInterval(autoTimer); startAuto(); }
    startAuto();
  }

  // ── 7b. SUBTLE HERO PARALLAX (respects reduced motion) ──
  const heroImg = document.querySelector('.hero-img-wrapper');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroImg && !prefersReduced) {
    window.addEventListener('scroll', () => {
      const y = Math.min(window.scrollY, 600);
      heroImg.style.transform = 'translateY(' + (y * 0.05) + 'px)';
    }, { passive: true });
  }

  // ── 8. BACK TO TOP ──
  const btt = document.getElementById('back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ── 9. FORM VALIDATION — CONTACT ──
  const contactForm = document.getElementById('contact-form');
  const contactSuccess = document.getElementById('contact-success');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;
      contactForm.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
          valid = false;
          field.classList.add('error');
          const err = field.parentElement.querySelector('.field-error');
          if (err) err.style.display = 'block';
        } else {
          field.classList.remove('error');
          const err = field.parentElement.querySelector('.field-error');
          if (err) err.style.display = 'none';
        }
      });
      if (valid && contactSuccess) {
        contactForm.style.display = 'none';
        contactSuccess.style.display = 'block';
        contactSuccess.scrollIntoView({ behavior: 'smooth' });
      }
    });
    contactForm.querySelectorAll('[required]').forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('error');
        const err = field.parentElement.querySelector('.field-error');
        if (err) err.style.display = 'none';
      });
    });
  }

  // ── 10. FORM VALIDATION — ENQUIRY ──
  const enquiryForm = document.getElementById('enquiry-form');
  const enquirySuccess = document.getElementById('enquiry-success');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;
      enquiryForm.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
          valid = false;
          field.classList.add('error');
        } else {
          field.classList.remove('error');
        }
      });
      if (valid && enquirySuccess) {
        enquiryForm.style.display = 'none';
        enquirySuccess.style.display = 'block';
        enquirySuccess.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // ── 11. RECD ANNOUNCEMENT POP-UP ──
  // Shown once per browser session, a few seconds after load, on every page
  // except the RECD page itself.
  const RECD_KEY = 'recdPopupSeen';
  let recdSeen = false;
  try { recdSeen = sessionStorage.getItem(RECD_KEY) === '1'; } catch (e) { /* storage blocked */ }

  if (currentFile !== 'recd.html' && !recdSeen) {
    const backdrop = document.createElement('div');
    backdrop.className = 'recd-popup-backdrop';

    const popup = document.createElement('div');
    popup.className = 'recd-popup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-modal', 'true');
    popup.setAttribute('aria-labelledby', 'recd-popup-title');
    popup.innerHTML =
      '<button type="button" class="recd-popup-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>' +
      '<img class="recd-popup-img" src="public/new-assets/recd-poster.jpeg" alt="RECD Solutions for diesel generator sets" width="1536" height="1024">' +
      '<div class="recd-popup-body">' +
        '<span class="recd-popup-tag"><i class="fa-solid fa-leaf"></i> Now Offering</span>' +
        '<h2 class="recd-popup-title" id="recd-popup-title">RECD Solutions for Diesel Generator Sets</h2>' +
        '<p class="recd-popup-text">Cut particulate matter and black smoke from your existing DG set with a Retrofit Emission Control Device. Authorised dealer partner for Chakr Innovation — enquiry, assessment, installation and service.</p>' +
        '<div class="recd-popup-actions">' +
          '<a href="recd.html" class="btn btn-primary"><i class="fa-solid fa-arrow-right"></i> Learn More</a>' +
          '<a href="https://wa.me/919363208579?text=Hi%20GENSETS%2C%20I%27m%20interested%20in%20RECD%20for%20my%20DG%20set." class="btn btn-whatsapp" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-whatsapp"></i> Enquire on WhatsApp</a>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(popup);

    const closeBtn = popup.querySelector('.recd-popup-close');
    let lastFocus = null;

    function markSeen() {
      try { sessionStorage.setItem(RECD_KEY, '1'); } catch (e) { /* ignore */ }
    }
    function openRecd() {
      // Don't interrupt someone who has the mobile menu open
      if (drawer && drawer.classList.contains('open')) { setTimeout(openRecd, 3000); return; }
      lastFocus = document.activeElement;
      backdrop.classList.add('open');
      popup.classList.add('open');
      markSeen();
      closeBtn.focus();
    }
    function closeRecd() {
      if (!popup.classList.contains('open')) return;
      backdrop.classList.remove('open');
      popup.classList.remove('open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    closeBtn.addEventListener('click', closeRecd);
    backdrop.addEventListener('click', closeRecd);
    popup.querySelectorAll('.recd-popup-actions a').forEach(a => a.addEventListener('click', closeRecd));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeRecd(); });

    setTimeout(openRecd, 2500);
  }

});
