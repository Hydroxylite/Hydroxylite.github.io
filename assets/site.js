// Cursor light and active-section marker. Nothing is sent anywhere.
(function () {
  var spot = document.querySelector('.spot');
  if (spot && window.matchMedia('(hover:hover)').matches) {
    var x = 0, y = 0, queued = false;
    window.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        spot.style.setProperty('--mx', x + 'px');
        spot.style.setProperty('--my', y + 'px');
      });
    }, { passive: true });
  }
  var links = Array.prototype.slice.call(document.querySelectorAll('.side nav a'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      var a = byId[en.target.id];
      if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) io.observe(el);
  });
})();
