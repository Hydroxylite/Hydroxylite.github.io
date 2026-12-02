// Cursor light and the scroll rail in the side navigation. Nothing is sent anywhere.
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

  var list = document.querySelector('.side nav ul');
  var links = Array.prototype.slice.call(document.querySelectorAll('.side nav a'));
  if (!list || !links.length) return;
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if (secs.some(function (s) { return !s; })) return;

  var fill = document.createElement('i');
  var dot = document.createElement('i');
  fill.className = 'rail-fill'; dot.className = 'rail-dot';
  fill.setAttribute('aria-hidden', 'true'); dot.setAttribute('aria-hidden', 'true');
  list.appendChild(fill); list.appendChild(dot);

  var centers = [], current = -1, queued2 = false;
  function measure() {
    var base = list.getBoundingClientRect().top;
    centers = links.map(function (a) {
      var r = a.getBoundingClientRect();
      return r.top - base + r.height / 2;
    });
  }
  function update() {
    queued2 = false;
    var line = window.scrollY + window.innerHeight * 0.3 * Math.min(1, window.scrollY / 300);
    var tops = secs.map(function (s) { return s.getBoundingClientRect().top + window.scrollY; });
    tops[0] = Math.min(tops[0], 0);
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    var i = 0, t = 0, n = secs.length;
    if (atEnd) { i = n - 1; }
    else {
      for (var k = 0; k < n; k++) { if (tops[k] <= line) i = k; }
      if (i < n - 1) t = Math.min(1, Math.max(0, (line - tops[i]) / (tops[i + 1] - tops[i])));
    }
    if (i !== current) {
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      links[i].setAttribute('aria-current', 'true');
      current = i;
    }
    if (!centers.length) measure();
    var pos = i < n - 1 ? centers[i] + t * (centers[i + 1] - centers[i]) : centers[i];
    list.style.setProperty('--rail', pos.toFixed(1) + 'px');
  }
  function request() { if (!queued2) { queued2 = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { measure(); request(); });
  window.addEventListener('load', function () { measure(); request(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); request(); });
  measure(); request();
})();
