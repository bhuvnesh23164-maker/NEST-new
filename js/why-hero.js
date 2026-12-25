/* Why Nest hero. Earth at night, with four example weeks played one after another:
   messages arrive, get sorted into the report, then the report shows what Nest did
   and what the studio decides. Ashgate is a made-up game (same as the homepage demo).
   Reduced motion: finished reports only, switched with the tabs. */
(function () {
  'use strict';
  var stage = document.querySelector('.wh-stage');
  if (!stage) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var report = stage.querySelector('.wh-report');
  var MOOD = { neg: '255,138,122', pos: '88,224,168' };
  var THUMB = '<path d="M2 10h4v11H2zM8 21h9.5a2 2 0 0 0 2-1.6l1.400-7A2 2 0 0 0 19 10h-5l1-5.500A2 2 0 0 0 13 2L8 10z"/>';

  /* ---- the four weeks ----
     say: [row, mood, platform, who, text, extra]. Text is ours, never visitor input. */
  var WEEKS = [
    { tab: 'Patch week',
      rows: ['Ranked queues are slow', 'Players love the new map', 'Crash on load since 1.8'],
      did: 'Posted a known-issues thread and collected crash logs',
      next: 'Fix queues now, or wait for 1.9?',
      say: [
        [0, 'neg', 'discord', 'kairo', 'ranked queue takes forever since the patch', '14:02'],
        [1, 'pos', 'reddit', '3h', 'The new map is gorgeous', '214'],
        [2, 'neg', 'steam', '', 'Crashes on load since 1.8', '38.2'],
        [0, 'neg', 'x', 'rezz', '10 min to find a match??', ''],
        [0, 'neg', 'appstore', 2, 'Waiting longer than playing', ''],
        [1, 'pos', 'discord', 'lunaa', 'best update in months ngl', '14:09']
      ] },
    { tab: 'Launch day',
      rows: ['New players stuck at crafting', 'Nobody to squad up with', 'The art is winning people over'],
      did: 'Pinned a starter guide and opened a squad-finder channel',
      next: 'Add a crafting tip to the tutorial?',
      say: [
        [0, 'neg', 'steam', '', 'Fun, but how do I craft anything?', '1.4'],
        [2, 'pos', 'x', 'mira', 'ok Ashgate is actually beautiful', ''],
        [0, 'neg', 'discord', 'otto', 'just bought it, where is the workbench', '18:31'],
        [1, 'neg', 'reddit', '1h', 'Anyone want to squad up?', '46'],
        [2, 'pos', 'appstore', 5, 'Looks like a painting', ''],
        [0, 'neg', 'discord', 'juniper', 'stuck on crafting for 20 min help', '18:40']
      ] },
    { tab: 'Quiet month',
      rows: ['Nothing to do at max level', 'They miss Friday tournaments', 'Squad posts get no reply'],
      did: 'Brought back the Friday tournament and invited regulars',
      next: 'Tease the next season early?',
      say: [
        [0, 'neg', 'discord', 'drift', 'hit max level, now what', '21:12'],
        [1, 'pos', 'reddit', '6h', 'Friday tournaments were the best part', '131'],
        [2, 'neg', 'discord', 'koda', 'anyone on? asked twice today', '21:15'],
        [0, 'neg', 'steam', '', 'Loved it, but I ran out of game', '212.6'],
        [0, 'neg', 'x', 'vex', 'need a reason to log back in', ''],
        [1, 'pos', 'discord', 'yuki', 'bring back friday cups pls', '21:20']
      ] },
    { tab: 'Cheaters',
      rows: ['Cheaters in top-rank matches', 'Reports feel ignored', 'Players back tougher bans'],
      did: 'Opened one report channel and replied to every report',
      next: 'Announce the ban wave this week?',
      say: [
        [0, 'neg', 'steam', '', 'Three aimbots in one evening', '96.0'],
        [1, 'neg', 'discord', 'ghostfps', 'reported him 4 times, nothing happens', '20:03'],
        [0, 'neg', 'x', 'blaze', 'top 100 is full of cheaters', ''],
        [2, 'pos', 'discord', 'sav', 'ban them all, i\'ll wait', '20:07'],
        [0, 'neg', 'reddit', '2h', 'Clip: he tracks me through walls', '502'],
        [1, 'neg', 'appstore', 2, 'Does anyone read the reports?', '']
      ] }
  ];

  function icon(name) { return '<svg aria-hidden="true"><use href="#wh-' + name + '"/></svg>'; }
  function bubble(m, n) {
    var p = m[2], who = m[3], head, foot = '';
    var face = '<img alt="" width="20" height="20" src="../assets/discord/' + who + '.webp"><b>' + who + '</b>';
    if (p === 'discord') head = face + '<span>Today at ' + m[5] + '</span>';
    else if (p === 'x') head = face;
    else if (p === 'steam') head = '<svg viewBox="0 0 24 24" class="' + (m[1] === 'neg' ? 'down' : '') + '">' + THUMB + '</svg><b>' + (m[1] === 'neg' ? 'Not Recommended' : 'Recommended') + '</b>';
    else if (p === 'reddit') head = '<b>r/ashgate</b><span>' + who + ' ago</span>';
    else head = '★★★★★'.slice(0, who) + '☆☆☆☆☆'.slice(who);
    if (p === 'reddit') foot = '<div class="ft"><span>▲ ' + m[5] + '</span><span>Reply</span></div>';
    if (p === 'steam') foot = '<div class="ft">' + m[5] + ' hrs on record</div>';
    return '<div class="wh-msg wh-' + (n + 1) + ' wh-' + p + '"><div class="hd">' + head + '</div><p>' + m[4] + '</p>' + foot + icon(p) + '</div>';
  }

  var rows = [].slice.call(stage.querySelectorAll('.wh-row'));
  var did = stage.querySelector('.wh-did'), next = stage.querySelector('.wh-next');
  var list = stage.querySelector('.wh-msgs'), msgs = [], dots = [];
  function fill(week) {
    list.innerHTML = week.say.map(bubble).join('');
    msgs = [].slice.call(list.children);
    rows.forEach(function (r, n) {
      r.classList.remove('in');
      r.firstElementChild.textContent = week.rows[n];
      r.lastElementChild.innerHTML = '';
    });
    dots = week.say.map(function (m) {
      var i = document.createElement('i');
      i.className = m[1]; i.innerHTML = icon(m[2]);
      rows[m[0]].lastElementChild.appendChild(i);
      return i;
    });
    did.classList.remove('in'); next.classList.remove('in');
    did.lastElementChild.textContent = week.did;
    next.lastElementChild.textContent = week.next;
  }

  /* ---- Earth ----
     Night lights are NASA's Black Marble (public domain), latitudes 82 to -28. */
  var W, H, R, cx, cy, dpr;
  function horizonY(x) { return cy - Math.sqrt(Math.max(0, R * R - (x - cx) * (x - cx))); }
  var globe = stage.querySelector('.wh-planet'), gl = null, U = {};
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 c;uniform float R,H,turn,ready;uniform sampler2D map;',
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'void main(){',
    '  vec2 p=vec2(gl_FragCoord.x-c.x,gl_FragCoord.y-(H-c.y))/R;',
    '  float d=length(p);',
    // Sunrise sits behind the left shoulder of the planet.
    '  float sun=smoothstep(.62,-.62,p.x+.12);sun=mix(.16,1.,sun*sun);',
    '  float px=1./R;',
    '  vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));',
    '  const float ct=.92718,st=-.37461;', // looking from 22 degrees south
    '  float lat=asin(clamp(n.y*ct+n.z*st,-1.,1.));',
    '  float lon=atan(n.x,n.z*ct-n.y*st)+turn;',
    '  vec2 uv=vec2(lon/6.28318+.5,(1.43117-lat)/1.91986);',
    '  vec3 t=texture2D(map,uv).rgb;t=pow(t,vec3(1.667))*ready;',
    '  float lamp=max(0.,t.r-t.b*.35);',
    '  float grain=.85+.3*hash(floor(uv*vec2(9000.,2700.)));',
    '  vec3 col=vec3(.012,.014,.035)+vec3(.24,.32,.62)*(t.b+t.g*.5)*.95;',
    '  col+=vec3(1.,.74,.42)*pow(lamp,1.1)*4.6*grain;',
    '  float rim=1.-n.z;',
    '  col*=1.-.55*pow(rim,3.);',
    '  col+=vec3(.2,.4,1.)*pow(rim,4.)*.85*sun+vec3(.72,.86,1.)*pow(rim,16.)*1.2*sun;',
    '  float a=smoothstep(1.+px,1.-px,d);',
    '  float o=max(0.,d-1.);',
    '  vec3 air=(vec3(.62,.8,1.)*exp(-o*260.)*.85+vec3(.22,.4,1.)*exp(-o*55.)*.5+vec3(.3,.24,.9)*exp(-o*14.)*.2)*sun;',
    '  vec3 rgb=mix(air,col,a);',
    '  rgb+=(hash(gl_FragCoord.xy)-.5)/160.;',
    '  float al=max(a,clamp(max(air.r,max(air.g,air.b)),0.,1.));',
    '  gl_FragColor=vec4(clamp(rgb,0.,1.)*step(.004,al),al);',
    '}'].join('\n');

  function startGlobe() {
    gl = globe.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['c', 'R', 'H', 'turn', 'ready'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
    var lights = new Image();
    lights.onload = function () {
      if (!gl) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, lights);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var ani = gl.getExtension('EXT_texture_filter_anisotropic');
      if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      litAt = clock; loaded = true;
      if (reduce || paused) globeFrame();
    };
    if (location.protocol === 'file:') {
      // Page opened straight from a folder: Chrome blocks image files in WebGL there, so use
      // the built-in copy instead. A real website never loads this file.
      var local = document.createElement('script');
      local.src = '../js/earth-local-preview.js';
      local.onload = function () { lights.src = window.NEST_EARTH; };
      document.head.appendChild(local);
    } else lights.src = '../assets/img/earth-night.webp';
    globe.addEventListener('webglcontextlost', function () { gl = null; });
  }
  var loaded = false, litAt = 0;
  function globeFrame() {
    if (!gl) return;
    gl.uniform2f(U.c, cx * dpr, cy * dpr); gl.uniform1f(U.R, R * dpr); gl.uniform1f(U.H, H * dpr);
    gl.uniform1f(U.turn, .87 + clock * .0045);
    gl.uniform1f(U.ready, !loaded ? 0 : reduce || paused ? 1 : Math.min(1, (clock - litAt) / 1.2));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  var sky = stage.querySelector('.wh-sky'), ctx = sky.getContext('2d'), scale;
  function size() {
    W = stage.clientWidth; H = stage.clientHeight;
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    scale = Math.min(2, window.devicePixelRatio || 1);
    globe.width = Math.round(W * dpr); globe.height = Math.round(H * dpr);
    sky.width = Math.round(W * scale); sky.height = Math.round(H * scale);
    var phone = W < 860;
    R = phone ? 620 : Math.max(1000, W * .8);
    cx = W / 2; cy = (phone ? 130 : H * .25) + R;
    if (gl) gl.viewport(0, 0, globe.width, globe.height);
    globeFrame();
  }

  /* ---- signals travelling from a message to its row ---- */
  var pulses = [], pings = [];
  function drawSky(t) {
    var k, j, p;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (k = pings.length - 1; k >= 0; k--) {
      p = pings[k]; var q = (t - p.t) / 1.5;
      if (q > 1) { pings.splice(k, 1); continue; }
      ctx.strokeStyle = 'rgba(' + p.c + ',' + (1 - q).toFixed(2) + ')'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 4 + q * 36, 1.5 + q * 11, 0, 0, 6.283); ctx.stroke();
    }
    for (k = pulses.length - 1; k >= 0; k--) {
      p = pulses[k]; var e = (t - p.t) / .55;
      if (e >= 1) { pulses.splice(k, 1); continue; }
      for (j = 0; j < 14; j++) {
        var z = e - j * .022; if (z < 0) break;
        z = z * z * (3 - 2 * z);
        ctx.fillStyle = 'rgba(' + p.c + ',' + (.95 - j * .065).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(p.x0 + (p.x1 - p.x0) * z, p.y0 + (p.y1 - p.y0) * z - Math.sin(z * 3.14) * 16, 3.2 - j * .16, 0, 6.283); ctx.fill();
      }
    }
  }

  /* ---- tabs ---- */
  var tabs = stage.querySelector('.wh-tabs'), pause = stage.querySelector('.wh-pause');
  tabs.innerHTML = WEEKS.map(function (w) { return '<button type="button" aria-pressed="false">' + w.tab + '</button>'; }).join('');
  var buttons = [].slice.call(tabs.children);
  tabs.hidden = false;
  function mark(n) { buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === n)); b.style.removeProperty('--p'); }); }

  var clock = 0, paused = false;
  startGlobe();
  fill(WEEKS[0]); mark(0); size();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);

  if (reduce) {
    buttons.forEach(function (b, n) { b.addEventListener('click', function () { fill(WEEKS[n]); mark(n); }); });
    window.addEventListener('resize', size);
    return;
  }

  /* ---- replay ---- */
  var HOLD = 4.6;
  var current = 0, began = 0, length = 1, steps = [], auto = true;
  function box(el) { // layout box inside the stage, ignoring transforms
    var x = 0, y = 0, e = el;
    while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  }
  function play(n) {
    current = n; mark(n);
    pulses.length = pings.length = 0; steps = [];
    // Clear the last week first, then bring in the new one.
    [].concat(msgs, rows, dots, did, next).forEach(function (el) { el.classList.remove('in'); });
    began = clock;
    var t0 = clock + .5, week = WEEKS[n];
    // One at a time on small screens (same width as in the CSS): the old message leaves before the next one comes.
    var single = window.matchMedia('(max-width:860px)').matches, GAP = single ? 1.2 : .72, READ = single ? .98 : .62;
    steps.push([t0, function () { fill(week); void list.offsetWidth; }]);
    week.say.forEach(function (s, i) {
      var at = t0 + .15 + i * GAP, c = MOOD[s[1]], row = rows[s[0]];
      steps.push([at, function () {
        var m = msgs[i], b = box(m), x = b.x + b.w / 2;
        m.classList.add('in');
        if (b.w) pings.push({ t: clock, c: c, x: x, y: Math.max(b.y + b.h + 16, horizonY(x) + 14) });
      }]);
      steps.push([at + READ, function () {
        var m = msgs[i], b = box(m), r = box(report);
        m.classList.add('read');
        if (i === week.say.length - 1) m.classList.add('last');
        if (!b.w) return;
        var under = b.y + b.h <= r.y, left = b.x < r.x, ry = r.y + row.offsetTop + row.offsetHeight / 2;
        pulses.push(under
          ? { t: clock, c: c, x0: b.x + b.w / 2, y0: b.y + b.h, x1: r.x + r.w / 2, y1: r.y }
          : { t: clock, c: c, x0: left ? b.x + b.w : b.x, y0: b.y + b.h / 2, x1: left ? r.x : r.x + r.w, y1: ry });
      }]);
      steps.push([at + READ + .48, function () { row.classList.add('in'); dots[i].classList.add('in'); }]);
    });
    var done = t0 + week.say.length * GAP + (single ? .7 : .9);
    steps.push([done, function () { did.classList.add('in'); }]);
    steps.push([done + .7, function () { next.classList.add('in'); }]);
    steps.sort(function (a, b) { return a[0] - b[0]; });
    length = done + .7 + HOLD - clock;
  }

  var last = 0, drawn = 0, visible = false, running = false;
  function frame(now) {
    if (!visible || paused) { running = false; return; }
    clock += Math.min(.05, (now - last) / 1000); last = now;
    while (steps.length && steps[0][0] <= clock) steps.shift()[1]();
    drawSky(clock);
    if (now - drawn > 30) { drawn = now; globeFrame(); } // the planet drifts, 30 fps is plenty
    var p = (clock - began) / length;
    buttons[current].style.setProperty('--p', auto ? Math.min(1, p).toFixed(3) : 1);
    if (auto && p >= 1) play((current + 1) % WEEKS.length);
    requestAnimationFrame(frame);
  }
  function wake() { if (visible && !paused && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  function setPaused(v) {
    paused = v;
    pause.setAttribute('aria-label', v ? 'Play animation' : 'Pause animation');
    pause.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="' + (v ? 'M2 0l8 5-8 5z' : 'M1 0h3v10H1zM6 0h3v10H6z') + '"/></svg>';
    wake();
  }
  pause.hidden = false; setPaused(false);
  pause.addEventListener('click', function () { if (paused) auto = true; setPaused(!paused); });
  // Picking a week plays it and stays there, so there is time to read it.
  buttons.forEach(function (b, n) { b.addEventListener('click', function () { auto = false; play(n); setPaused(false); }); });

  stage.classList.add('wh-play');
  play(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; wake(); }).observe(stage);
  else { visible = true; wake(); }
  window.addEventListener('resize', function () { size(); drawSky(clock); });
})();
