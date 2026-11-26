// naglowek, menu, galeria z podgladem, filmy na klik, formularz pokazowy
(function () {
  var d = document;
  d.documentElement.classList.add('js');

  var nag = d.getElementById('naglowek');
  function przewin() { nag.classList.toggle('przewiniety', window.scrollY > 40); }
  przewin();
  window.addEventListener('scroll', przewin, { passive: true });

  var burger = d.getElementById('burger'), menu = d.getElementById('menu');
  function menuStan(otw) {
    burger.setAttribute('aria-expanded', otw);
    burger.setAttribute('aria-label', otw ? 'Zamknij menu' : 'Otwórz menu');
    menu.classList.toggle('otwarte', otw);
    nag.classList.toggle('menu-otwarte', otw);
    d.body.style.overflow = otw ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { menuStan(burger.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menuStan(false); });

  // aktywna pozycja menu
  var linki = [].slice.call(menu.querySelectorAll('a[href^="#"]:not(.menu-termin)'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (wpisy) {
      wpisy.forEach(function (w) {
        if (w.isIntersecting) linki.forEach(function (a) { a.classList.toggle('biezacy', a.getAttribute('href') === '#' + w.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    linki.forEach(function (a) { var s = d.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
  }

  // lagodne pojawianie zdjec galerii
  [].forEach.call(d.querySelectorAll('.kafel img'), function (img) {
    if (img.complete && img.naturalWidth) img.classList.add('zaladowany');
    else img.addEventListener('load', function () { img.classList.add('zaladowany'); });
  });

  // filtry
  var kafle = [].slice.call(d.querySelectorAll('.kafel'));
  [].forEach.call(d.querySelectorAll('.filtr'), function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.k;
      [].forEach.call(d.querySelectorAll('.filtr'), function (x) { x.classList.toggle('aktywny', x === b); x.setAttribute('aria-selected', x === b); });
      kafle.forEach(function (a) { a.classList.toggle('ukryty', k !== 'wszystkie' && a.dataset.k !== k); });
    });
  });

  // podglad zdjecia: nigdy wiekszy niz natywna rozdzielczosc
  var lb = d.getElementById('lightbox'), lbImg = d.getElementById('lb-img'), lbLicz = d.getElementById('lb-licznik');
  var widoczne = [], nr = 0;
  function pokaz(i) {
    nr = (i + widoczne.length) % widoczne.length;
    var a = widoczne[nr], dpr = window.devicePixelRatio || 1;
    lbImg.style.maxWidth = 'min(94vw,' + Math.round(a.dataset.w / dpr) + 'px)';
    lbImg.style.maxHeight = 'min(88vh,' + Math.round(a.dataset.h / dpr) + 'px)';
    lbImg.src = a.getAttribute('href');
    lbImg.alt = a.querySelector('img').alt;
    lbLicz.textContent = (nr + 1) + ' / ' + widoczne.length;
  }
  function otworz(a) {
    widoczne = kafle.filter(function (x) { return !x.classList.contains('ukryty'); });
    lb.hidden = false; d.body.style.overflow = 'hidden';
    pokaz(widoczne.indexOf(a));
    d.getElementById('lb-zamknij').focus();
  }
  function zamknij() { lb.hidden = true; d.body.style.overflow = ''; lbImg.removeAttribute('src'); }
  kafle.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); otworz(a); }); });
  d.getElementById('lb-zamknij').addEventListener('click', zamknij);
  d.getElementById('lb-wstecz').addEventListener('click', function () { pokaz(nr - 1); });
  d.getElementById('lb-dalej').addEventListener('click', function () { pokaz(nr + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) zamknij(); });
  d.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') zamknij();
    if (e.key === 'ArrowLeft') pokaz(nr - 1);
    if (e.key === 'ArrowRight') pokaz(nr + 1);
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) pokaz(nr + (dx < 0 ? 1 : -1));
  });

  // filmy: odtwarzacz dopiero po kliknieciu
  [].forEach.call(d.querySelectorAll('.film-kafel'), function (b) {
    b.addEventListener('click', function () {
      if (b.querySelector('iframe')) return;
      var f = d.createElement('iframe');
      f.src = 'https://player.vimeo.com/video/' + b.dataset.vimeo + '?autoplay=1&color=ffffff&title=0&byline=0&portrait=0&dnt=1';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.title = b.getAttribute('aria-label').replace('Odtwórz film: ', 'Film: ');
      b.appendChild(f);
    });
  });

  // formularz pokazowy
  var form = d.getElementById('formularz');
  form.addEventListener('submit', function (e) { e.preventDefault(); d.getElementById('formularz-info').hidden = false; });
})();
