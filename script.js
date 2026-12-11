// Current year
  document.getElementById('year').textContent = new Date().getFullYear();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero slider — auto-slides, with arrows and dots (class-taught layout)
  (function () {
    var slides = Array.prototype.slice.call(document.querySelectorAll('#heroSlider .slide'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('#sliderDots .slider-dot'));
    var prevBtn = document.getElementById('sliderPrev');
    var nextBtn = document.getElementById('sliderNext');
    var heroEl = document.querySelector('.hero');
    if (!slides.length) { return; }
    var current = 0;
    var timer = null;
    var DELAY = 4500;
    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('active', i === current); });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === current); });
    }
    function startAuto() {
      if (reduceMotion) { return; }
      stopAuto();
      timer = setInterval(function () { goTo(current + 1); }, DELAY);
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { stopAuto(); startAuto(); }
    if (prevBtn) { prevBtn.addEventListener('click', function () { goTo(current - 1); restart(); }); }
    if (nextBtn) { nextBtn.addEventListener('click', function () { goTo(current + 1); restart(); }); }
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        goTo(parseInt(dot.getAttribute('data-slide'), 10) || 0);
        restart();
      });
    });
    if (heroEl) {
      heroEl.addEventListener('mouseenter', stopAuto);
      heroEl.addEventListener('mouseleave', startAuto);
      heroEl.addEventListener('focusin', stopAuto);
      heroEl.addEventListener('focusout', startAuto);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopAuto(); } else { startAuto(); }
    });
    startAuto();
  })();

  // Mobile navigation toggle
  var navToggle = document.getElementById('navToggle');
  var navMenu = document.getElementById('mainNav');
  navToggle.addEventListener('click', function () {
    var open = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Reveal on scroll — with a safety fallback so content is never left hidden
  var revealEls = document.querySelectorAll('.reveal');
  function showAllReveal() {
    revealEls.forEach(function (el) { el.classList.add('show'); });
  }
  if (reduceMotion || !('IntersectionObserver' in window)) {
    showAllReveal();
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(function (el) { observer.observe(el); });
    setTimeout(showAllReveal, 1200);
  }

  // Back to top
  var backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 400) { backToTop.classList.add('show'); }
    else { backToTop.classList.remove('show'); }
  }, { passive: true });
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // Read more / explore sections are native <details> elements, so they
  // expand in place with or without JavaScript; just keep aria in sync.
  document.querySelectorAll('.more-details').forEach(function (details) {
    var summary = details.querySelector('summary');
    if (!summary) { return; }
    function syncAria() { summary.setAttribute('aria-expanded', details.open ? 'true' : 'false'); }
    details.addEventListener('toggle', syncAria);
    syncAria();
  });

  // Contact form (no backend — shows a thank-you message)
  document.getElementById('contactForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('name').value.trim();
    var status = document.getElementById('formStatus');
    status.textContent = 'Thank you' + (name ? ', ' + name : '') + '! Your message has been received — we will get back to you soon.';
    this.reset();
  });

  // Gallery lightbox
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var currentPhoto = 0;

  function showPhoto(index) {
    currentPhoto = (index + galleryItems.length) % galleryItems.length;
    var img = galleryItems[currentPhoto].querySelector('img');
    var caption = galleryItems[currentPhoto].querySelector('.gallery-caption');
    lightboxImg.src = img.getAttribute('src');
    lightboxImg.alt = img.getAttribute('alt');
    lightboxCaption.textContent = caption ? caption.textContent : '';
  }
  function openLightbox(index) {
    showPhoto(index);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.getElementById('lightboxClose').focus();
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  galleryItems.forEach(function (item, index) {
    item.addEventListener('click', function () { openLightbox(index); });
  });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', function () { showPhoto(currentPhoto - 1); });
  document.getElementById('lightboxNext').addEventListener('click', function () { showPhoto(currentPhoto + 1); });
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) { closeLightbox(); } });
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('open')) { return; }
    if (e.key === 'Escape') { closeLightbox(); }
    if (e.key === 'ArrowLeft') { showPhoto(currentPhoto - 1); }
    if (e.key === 'ArrowRight') { showPhoto(currentPhoto + 1); }
  });
