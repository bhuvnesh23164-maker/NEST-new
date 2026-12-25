/* Why Nest: the comparison table's rows fade in as you reach them. */
(function () {
  'use strict';
  var rows = [].slice.call(document.querySelectorAll('.cmp tbody tr'));
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var watch = new IntersectionObserver(function (list) {
    var n = 0;
    list.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return; // still below; a row already passed just shows
      e.target.style.setProperty('--d', n++ * .09 + 's');
      e.target.classList.add('here'); e.target.classList.remove('later');
      watch.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  rows.forEach(function (row) { row.classList.add('later'); watch.observe(row); });
})();

/* "The principles behind the work" (Why Nest): four small pictures that take turns playing.
   Each one rests on its finished state, which is also what reduced motion and no JS show
   (the movement itself is in css/why-sections.css, under .pic.run). Pointing at one plays it. */
(function () {
  'use strict';
  var box = document.querySelector('.rules');
  if (!box || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var pics = [].slice.call(box.querySelectorAll('.pic'));
  var LASTS = 6500; // one picture's turn, reading time included
  var seen = pics.map(function () { return false; }), fresh = pics.map(function () { return true; });
  var turn = -1, timer = 0, playing = true;

  function play(pic) {
    clearTimeout(pic.wait);
    pic.classList.add('off');                    // fades out the finished picture...
    pic.wait = setTimeout(function () {
      pic.classList.remove('run'); void pic.offsetWidth;
      pic.classList.add('run'); pic.classList.remove('off'); // ...and starts it again from nothing
    }, pic.classList.contains('new') ? 0 : 380);
    pic.classList.remove('new');
  }
  function next() {
    clearTimeout(timer); timer = 0;
    if (!playing) return;
    for (var k = 1; k <= pics.length; k++) {
      var i = (turn + k) % pics.length;
      if (seen[i]) { turn = i; play(pics[i]); timer = setTimeout(next, LASTS); return; }
    }
  }
  pics.forEach(function (pic, i) {
    pic.classList.add('new', 'off');
    pic.parentNode.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || turn === i || !playing) return;
      turn = i; play(pic); clearTimeout(timer); timer = setTimeout(next, LASTS);
    });
  });
  var watch = new IntersectionObserver(function (list) {
    var late = 0;
    list.forEach(function (e) {
      var i = pics.indexOf(e.target); seen[i] = e.isIntersecting;
      if (seen[i] && fresh[i]) { // first time on screen: they start one shortly after the other
        fresh[i] = false; turn = i;
        setTimeout(function () { play(pics[i]); }, 450 * late++);
        clearTimeout(timer); timer = setTimeout(next, LASTS + 1200);
      }
    });
    if (!timer && seen.indexOf(true) >= 0) next();
    if (seen.indexOf(true) < 0) { clearTimeout(timer); timer = 0; }
  }, { threshold: .4 });
  pics.forEach(function (pic) { watch.observe(pic); });

  var hold = document.createElement('button');
  hold.type = 'button'; hold.className = 'own-hold';
  function label() {
    hold.setAttribute('aria-label', playing ? 'Pause the pictures' : 'Play the pictures');
    hold.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="' + (playing ? 'M1 0h3v10H1zM6 0h3v10H6z' : 'M2 0l8 5-8 5z') + '"/></svg>';
  }
  label(); box.appendChild(hold);
  hold.addEventListener('click', function () { playing = !playing; label(); next(); });
})();
