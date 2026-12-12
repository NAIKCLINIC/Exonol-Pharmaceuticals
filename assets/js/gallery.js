/* Simple lightbox for [data-gallery] — opens the full-size original */
(function () {
  var gals = document.querySelectorAll('[data-gallery]');
  if (!gals.length) return;
  var box = document.createElement('div');
  box.className = 'lbx';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = '<button class="lb-x" aria-label="Close">&times;</button><button class="lb-p" aria-label="Previous photo">&#8249;</button><img alt=""><p></p><button class="lb-n" aria-label="Next photo">&#8250;</button>';
  document.body.appendChild(box);
  var img = box.querySelector('img'), cap = box.querySelector('p'), items = [], i = 0, last = null;
  function show(n) {
    i = (n + items.length) % items.length;
    var a = items[i];
    img.src = a.getAttribute('href');
    img.alt = a.querySelector('img').alt;
    var fc = a.parentNode.querySelector('figcaption');
    cap.textContent = (fc ? fc.textContent + ' · ' : '') + (i + 1) + ' / ' + items.length;
  }
  function close() { box.classList.remove('open'); img.removeAttribute('src'); document.documentElement.style.overflow = ''; if (last) last.focus(); }
  gals.forEach(function (g) {
    var links = Array.prototype.slice.call(g.querySelectorAll('a[data-full]'));
    links.forEach(function (a, k) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); items = links; last = a; show(k);
        box.classList.add('open'); document.documentElement.style.overflow = 'hidden';
        box.querySelector('.lb-x').focus();
      });
    });
  });
  box.querySelector('.lb-x').onclick = close;
  box.querySelector('.lb-p').onclick = function () { show(i - 1); };
  box.querySelector('.lb-n').onclick = function () { show(i + 1); };
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(i - 1);
    else if (e.key === 'ArrowRight') show(i + 1);
  });
  var sx = null;
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (sx === null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); sx = null; });
})();
