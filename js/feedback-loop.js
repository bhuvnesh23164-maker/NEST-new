/* "One connected feedback loop" (Why Nest): a light goes round the six steps and back to the first, again and again.
   It takes the colour of whoever acts next, and the track it has covered stays lit.
   Runs only while on screen. Reduced motion or no JS: the finished loop, standing still (see css/why-sections.css). */
(function () {
  'use strict';
  var box = document.querySelector('.loop-box');
  if (!box || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var steps = [].slice.call(box.querySelectorAll('.loop li')), REST = 1.25; // seconds the light waits at a step
  var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'loop-light'); svg.setAttribute('aria-hidden', 'true');
  function add(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return svg.appendChild(e);
  }
  var lit = add('path', { stroke: '#8f7bff', 'stroke-width': 1.5, 'stroke-opacity': .6 });
  // The light and its tail: the same moment, shown a little late. Standing still, the tail catches up.
  var tail = [.40, .34, .28, .22, .17, .12, .08, .04].map(function (late) {
    return { late: late, el: add('path', { 'stroke-opacity': .26, 'stroke-width': 2.5 }) };
  });
  var glow = add('circle', { r: 11, 'fill-opacity': .28, stroke: 'none' }), dot = add('circle', { r: 4, fill: '#fff', stroke: 'none' });
  box.appendChild(svg);

  var total = 1, at = [], colour = steps.map(function (li) { return getComputedStyle(li).getPropertyValue('--c').trim(); });
  function measure() {
    var i = .75, w = box.clientWidth, h = box.clientHeight, r = parseFloat(getComputedStyle(box).getPropertyValue('--r')) - i, d;
    var L = i, T = i, R = w - i, B = h - i, bend = Math.PI * r / 2;
    var a = function (sweep, x, y) { return 'A' + r + ' ' + r + ' 0 0 ' + sweep + ' ' + x + ' ' + y; };
    if (steps[0].offsetTop === steps[1].offsetTop) { // wide: clockwise, three on top and three below
      var x = steps.map(function (li) { return li.offsetLeft + li.offsetWidth / 2; });
      d = 'M' + x[0] + ' ' + T + 'H' + (R - r) + a(1, R, T + r) + 'V' + (B - r) + a(1, R - r, B) + 'H' + (L + r) + a(1, L, B - r) + 'V' + (T + r) + a(1, L + r, T) + 'H' + x[0];
      var round = (R - r - x[0]) + bend + (B - T - 2 * r) + bend + (R - r);
      at = x.map(function (v, n) { return n < 3 ? v - x[0] : round - v; });
    } else { // phone: down the left side, back up the right
      var y = steps.map(function (li) { return li.offsetTop + 18; });
      d = 'M' + L + ' ' + y[0] + 'V' + (B - r) + a(0, L + r, B) + 'H' + (R - r) + a(0, R, B - r) + 'V' + (T + r) + a(0, R - r, T) + 'H' + (L + r) + a(0, L, T + r) + 'V' + y[0];
      at = y.map(function (v) { return v - y[0]; });
    }
    [lit].concat(tail.map(function (t) { return t.el; })).forEach(function (p) { p.setAttribute('d', d); });
    total = lit.getTotalLength(); at.push(total);
  }

  var time = 0, step = 0, laps = 0, last = 0, frame = 0, playing = true, seen = false, on = -1;
  function trip(n) { return Math.min(2.6, .75 + (at[n + 1] - at[n]) / 620); } // longer stretches take longer
  function place(t) { // where the light is, t seconds into this step (below 0: still resting)
    var k = Math.max(0, Math.min(1, (t - REST) / trip(step)));
    k = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2;
    return at[step] + (at[step + 1] - at[step]) * k;
  }
  function show(n) {
    if (n === on) return;
    if (on > -1) steps[on].classList.remove('on');
    if (n > -1) steps[n].classList.add('on');
    on = n;
  }
  function draw() {
    var head = place(time), next = (step + 1) % 6, moving = time > REST, c = colour[moving ? next : step];
    tail.forEach(function (t) {
      var from = place(time - t.late), len = head - from;
      t.el.setAttribute('stroke', c);
      t.el.setAttribute('stroke-dasharray', len + ' ' + (total - len));
      t.el.setAttribute('stroke-dashoffset', -from);
    });
    if (!laps) lit.setAttribute('stroke-dasharray', head + ' ' + total); else lit.removeAttribute('stroke-dasharray');
    var p = lit.getPointAtLength(head % total);
    glow.setAttribute('cx', p.x); glow.setAttribute('cy', p.y); glow.setAttribute('fill', c);
    dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
    // A step lights up as the light reaches it, and goes quiet once it has left
    show(at[step + 1] - head < 16 ? next : head - at[step] < 16 ? step : -1);
  }
  function tick(now) {
    time += Math.min(.05, (now - last) / 1000); last = now;
    // The tail keeps catching up while the light rests, so a trip only ends once it has arrived
    if (time >= REST + trip(step) + .4) { time = .4; step = (step + 1) % 6; if (!step) laps++; }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function wake() {
    cancelAnimationFrame(frame); frame = 0;
    if (playing && seen) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  new IntersectionObserver(function (list) { seen = list[list.length - 1].isIntersecting; wake(); }, { rootMargin: '-18% 0px -18% 0px' }).observe(box);

  var hold = document.createElement('button');
  hold.type = 'button'; hold.className = 'own-hold';
  function label() {
    hold.setAttribute('aria-label', playing ? 'Pause the loop' : 'Play the loop');
    hold.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="' + (playing ? 'M1 0h3v10H1zM6 0h3v10H6z' : 'M2 0l8 5-8 5z') + '"/></svg>';
  }
  label(); box.appendChild(hold);
  hold.addEventListener('click', function () { playing = !playing; label(); wake(); });

  var again = function () { measure(); draw(); };
  again();
  if ('ResizeObserver' in window) new ResizeObserver(again).observe(box); else window.addEventListener('resize', again);
})();
