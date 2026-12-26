/* Booking page. Four quick questions, then the live calendar with the answers attached. */
(function () {
  'use strict';
  // The calendar. To change it, change only this link. It stores the four answers under
  // the names need, size, when and link, which are set up on the Fillout side.
  var CALENDAR = 'https://schedule.fillout.com/t/81yxqDyj6sus';

  var page = document.querySelector('.bk');
  if (!page) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return page.querySelector(s); }, all = function (s) { return [].slice.call(page.querySelectorAll(s)); };
  var card = $('.bk-card'), form = $('.bk-form'), time = $('.bk-time'), cal = $('.bk-cal'), late = $('.bk-late'), back = $('.bk-back');
  var steps = all('.bk-steps li'), edit = $('.bk-steps button'), questions = all('.bk-q'), bars = all('.bk-bars i'), number = $('.bk-count b');
  var TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.300 3.300L13 4.800"/></svg>';
  var answers = {}, at = 0, asked = 0, frame = null, height = 0, lateTimer;

  function toCard() { // only when the top of the card has gone out of view
    var y = card.getBoundingClientRect().top;
    if (y < 60 || y > window.innerHeight * .6) card.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }

  function ask(n) {
    form.classList.add('go', 'still'); // still: nothing looks picked until the mouse moves again
    asked = performance.now();
    form.classList.toggle('back', n < at);
    at = n;
    questions.forEach(function (q, i) { q.hidden = i !== n; });
    bars.forEach(function (b, i) { b.classList.toggle('on', i <= n); });
    number.textContent = n + 1;
    back.hidden = n === 0;
    form.classList.toggle('deep', n > 0);
    questions[n].querySelector('h2').focus({ preventScroll: true });
    toCard();
    if (n === 1 && !document.querySelector('link[href="https://schedule.fillout.com"]')) { // gets the calendar ready early
      var hint = document.createElement('link');
      hint.rel = 'preconnect'; hint.href = 'https://schedule.fillout.com';
      document.head.appendChild(hint);
    }
  }

  function mark(step) { // 1 questions, 2 calendar, 3 booked
    steps.forEach(function (li, i) {
      li.classList.toggle('on', i + 1 === step);
      if (i + 1 === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.querySelector('i').innerHTML = i + 1 < step ? TICK : i + 1;
    });
    edit.disabled = step !== 2;
    edit.title = step === 2 ? 'Change your answers' : '';
  }

  function openCalendar() {
    var url = new URL(CALENDAR);
    ['need', 'size', 'when', 'link'].forEach(function (k) { if (answers[k]) url.searchParams.set(k, answers[k]); });
    late.querySelector('a').href = url.href;
    url.searchParams.set('fillout-embed-id', 'nest');
    url.searchParams.set('fillout-embed-type', 'standard');
    url.searchParams.set('fillout-embed-dynamic-resize', 'true'); // makes it tell us how tall it is
    form.hidden = true; time.hidden = false;
    page.classList.add('bk-picking');
    mark(2);
    if (!frame || frame.src !== url.href) {
      if (frame) frame.remove();
      cal.classList.remove('ready'); late.hidden = true; height = 0;
      frame = document.createElement('iframe');
      frame.title = 'Calendar: pick a time for your free call with Nest';
      frame.src = url.href;
      cal.appendChild(frame);
      clearTimeout(lateTimer);
      lateTimer = setTimeout(function () { late.hidden = false; }, 9000);
    }
    time.querySelector('h2').focus({ preventScroll: true });
    toCard();
  }

  window.addEventListener('message', function (e) {
    if (!frame || e.origin !== new URL(CALENDAR).origin || e.source !== frame.contentWindow) return;
    var d = e.data;
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (_) { return; } }
    if (!d) return;
    if (d.type === 'form_init' || d.type === 'form_resized') { cal.classList.add('ready'); clearTimeout(lateTimer); late.hidden = true; }
    if (d.type === 'form_resized' && d.size > 200) {
      var before = height;
      height = Math.min(3000, Math.ceil(d.size));
      frame.style.height = height + 'px';
      if (before && height > before + 250) { // a day was picked: the times open under the calendar
        var times = frame.getBoundingClientRect().top + before - 175;
        if (times > window.innerHeight * .62) window.scrollBy({ top: times - window.innerHeight * .4, behavior: calm ? 'auto' : 'smooth' });
      } else if (before && height < before - 250) toCard(); // a time was picked: back up to the name and email
    }
    if (d.type === 'form_submit') {
      mark(3);
      time.querySelector('h2').textContent = "You're booked.";
      toCard();
    }
  });

  questions.forEach(function (q, i) {
    var key = q.getAttribute('data-key'), choices = [].slice.call(q.querySelectorAll('.bk-options button'));
    choices.forEach(function (b) {
      b.addEventListener('click', function () {
        if (performance.now() - asked < 300) return; // the second half of a double click must not answer the next question
        answers[key] = b.value;
        choices.forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
        ask(i + 1);
      });
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (at !== questions.length - 1) return;
    answers.link = form.elements.link.value.trim();
    openCalendar();
  });
  form.addEventListener('pointermove', function (e) { if (e.movementX || e.movementY) form.classList.remove('still'); });
  back.addEventListener('click', function () { ask(at - 1); });
  edit.addEventListener('click', function () {
    time.hidden = true; form.hidden = false;
    page.classList.remove('bk-picking');
    mark(1); ask(0);
  });

  /* ---- Earth ----
     The same night Earth as Why Nest (NASA Black Marble, public domain), with a violet to blue edge. */
  var earth = $('.bk-earth'), canvas = earth.querySelector('canvas'), gl = null, U = {}, W, H, R, cx, cy, dpr;
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 c;uniform float R,H,turn;uniform sampler2D map;',
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'void main(){',
    '  vec2 p=vec2(gl_FragCoord.x-c.x,gl_FragCoord.y-(H-c.y))/R;',
    '  float d=length(p),px=1./R;',
    '  float side=smoothstep(-.5,.5,p.x);',
    '  float sun=mix(.62,1.,smoothstep(.05,.42,abs(p.x-.03)));',
    '  vec3 edge=mix(vec3(.52,.32,1.),vec3(.26,.52,1.),side);',
    '  vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));',
    '  const float ct=.92718,st=-.37461;',
    '  float lat=asin(clamp(n.y*ct+n.z*st,-1.,1.));',
    '  float lon=atan(n.x,n.z*ct-n.y*st)+turn;',
    '  vec3 t=pow(texture2D(map,vec2(lon/6.28318+.5,(1.43117-lat)/1.91986)).rgb,vec3(1.667));',
    '  float lamp=max(0.,t.r-t.b*.35);',
    '  float grain=.85+.3*hash(floor(vec2(lon,lat)*1400.));',
    '  vec3 col=vec3(.014,.012,.036)+vec3(.27,.27,.62)*(t.b+t.g*.5)*.95;',
    '  col+=vec3(1.,.76,.52)*pow(lamp,1.1)*4.2*grain;',
    '  float rim=1.-n.z;',
    '  col*=1.-.55*pow(rim,3.);',
    '  col+=edge*pow(rim,4.)*.8*sun+mix(edge,vec3(.9,.9,1.),.6)*pow(rim,16.)*1.15*sun;',
    '  float a=smoothstep(1.+px,1.-px,d),o=max(0.,d-1.);',
    '  vec3 air=(mix(edge,vec3(.86,.88,1.),.55)*exp(-o*260.)*.85+edge*exp(-o*55.)*.5+edge*exp(-o*15.)*.2)*sun;',
    '  vec3 rgb=mix(air,col,a)+(hash(gl_FragCoord.xy)-.5)/160.;',
    '  float al=max(a,clamp(max(air.r,max(air.g,air.b)),0.,1.));',
    '  gl_FragColor=vec4(clamp(rgb,0.,1.)*step(.004,al),al);',
    '}'].join('\n');
  var clock = 0, last = 0, drawn = 0, seen = false, running = false, ready = false;

  function draw() {
    if (!ready) return;
    gl.uniform2f(U.c, cx * dpr, cy * dpr); gl.uniform1f(U.R, R * dpr); gl.uniform1f(U.H, H * dpr);
    gl.uniform1f(U.turn, .87 + clock * .0045);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function size() {
    W = earth.clientWidth; H = earth.clientHeight;
    if (!gl || !W || !H) return;
    var phone = W <= 640;
    dpr = Math.min(phone ? 2 : 1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    R = phone ? 620 : W > 900 ? Math.max(1500, W * 1.35) : Math.max(1000, W * .8); // a flatter horizon on computers, between the questions and the audit
    cx = W / 2; cy = (phone ? 100 : 120) + R;
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }
  function start() {
    gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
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
    ['c', 'R', 'H', 'turn'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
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
      ready = true; size(); earth.classList.add('lit'); wake();
    };
    if (location.protocol === 'file:') { // opened straight from a folder: Chrome blocks picture files here, so use the built-in copy
      var local = document.createElement('script');
      local.src = '../js/earth-local-preview.js';
      local.onload = function () { lights.src = window.NEST_EARTH; };
      document.head.appendChild(local);
    } else lights.src = '../assets/img/earth-night.webp';
    canvas.addEventListener('webglcontextlost', function () { ready = false; gl = null; earth.classList.remove('lit'); });
  }
  function turn(now) {
    if (!seen || !ready) { running = false; return; }
    clock += Math.min(.05, (now - last) / 1000); last = now;
    if (now - drawn > 30) { drawn = now; draw(); } // 30 pictures a second is plenty for a slow drift
    requestAnimationFrame(turn);
  }
  function wake() { if (seen && ready && !running && !calm) { running = true; last = performance.now(); requestAnimationFrame(turn); } }
  var begun = false;
  function near(on) { seen = on; if (on && !begun) { begun = true; start(); } wake(); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { near(e[e.length - 1].isIntersecting); }, { rootMargin: '200px' }).observe(earth);
  else near(true);
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(earth); else window.addEventListener('resize', size);
})();
