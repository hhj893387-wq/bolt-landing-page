/* seo.js - shared behaviour for ByteBolt SEO pages. Place in the site root next to index.html. */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Footer year and Windows note ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var note = document.getElementById('dock-note');
  if (note && !/Windows/i.test(navigator.userAgent)) {
    note.textContent = 'Windows only · open this page on your PC';
  }

  /* ---------- Download tracking (same event as the landing page) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="/thanks"]');
    if (!a) return;
    try { sessionStorage.setItem('dl_counted', '1'); } catch (err) {}
    if (window.gtag) gtag('event', 'download', {
      method: 'button',
      page: location.pathname,
      transport_type: 'beacon'
    });
  });

  /* ---------- Bottom dock: small while scrolling, big with the footer at the end ---------- */
  var dock = document.querySelector('.dock');
  var logo = document.querySelector('.logo');
  var bgImg = document.querySelector('.bgs img');
  var ticking = false;

  function smooth(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - vh;
    var k = smooth(y / (vh * 0.6));
    var g = smooth(1 - (docH - y) / (vh * 0.9));

    if (dock) {
      dock.style.setProperty('--k', (k * (1 - g)).toFixed(3));
      dock.style.setProperty('--g', g.toFixed(3));
      dock.classList.toggle('is-end', g > 0.9);
    }
    if (logo) logo.classList.toggle('is-hidden', g > 0.05);
    if (bgImg) bgImg.style.opacity = smooth(1 - (docH - y) / (vh * 1.4)).toFixed(3);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', update);
  update();

  /* ---------- FAQ: animated open/close, only one open at a time (same as the About page) ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.faq details'));
  if (!items.length) return;

  items.forEach(function (d) {
    var summary = d.querySelector('summary');
    var answer = d.querySelector('.card__text');
    if (!summary || !answer) return;

    var body = document.createElement('div');
    body.className = 'faq-body';
    answer.parentNode.insertBefore(body, answer);
    body.appendChild(answer);

    if (d.open) { d.classList.add('is-open'); body.style.height = 'auto'; body.style.opacity = '1'; }

    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.classList.contains('is-open')) close(d); else open(d);
    });
  });

  function open(d) {
    items.forEach(function (o) { if (o !== d && o.classList.contains('is-open')) close(o); });

    var body = d.querySelector('.faq-body');
    d.open = true;
    d.classList.add('is-open');
    if (reduceMotion) { body.style.height = 'auto'; return; }

    body.style.height = '0px';
    void body.offsetHeight;
    body.style.height = body.scrollHeight + 'px';
    body.addEventListener('transitionend', function te(ev) {
      if (ev.propertyName !== 'height') return;
      body.removeEventListener('transitionend', te);
      if (d.classList.contains('is-open')) body.style.height = 'auto';
    });
  }

  function close(d) {
    var body = d.querySelector('.faq-body');
    d.classList.remove('is-open');
    if (reduceMotion) { body.style.height = '0px'; d.open = false; return; }

    body.style.height = body.scrollHeight + 'px';
    void body.offsetHeight;
    body.style.height = '0px';
    body.addEventListener('transitionend', function te(ev) {
      if (ev.propertyName !== 'height') return;
      body.removeEventListener('transitionend', te);
      if (!d.classList.contains('is-open')) d.open = false;
    });
  }
})();
