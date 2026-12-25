/* "Who does what" (Why Nest). The studio's game sits in the middle and Nest's jobs circle it.
   One job at a time lights up and sends what it learned to the game.
   Wide screens: the jobs themselves circle. Phones and tablets: their icons circle, the list sits below.
   Hover or tap a job to hold it. Reduced motion or no JS: everything is placed and still (see css/why-sections.css). */
(function () {
  'use strict';
  var own = document.querySelector('.own');
  if (!own) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 1000px)');
  var game = own.querySelector('.game'), ring = own.querySelector('.ring'), core = own.querySelector('.core');
  var jobs = [].slice.call(own.querySelectorAll('.jobs li')), count = jobs.length;

  function add(name, html) {
    var el = document.createElement('i');
    el.className = name; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html || '';
    game.appendChild(el); return el;
  }
  var icons = jobs.map(function (li) { return add('orb', li.querySelector('svg').outerHTML); });
  var spark = add('spark'), glow = document.createElement('i');
  glow.className = 'glow'; core.insertBefore(glow, core.firstChild);

  /* ---- the orbit ---- */
  var TURN = 110; // seconds for one full circle
  var angle = -Math.PI / 2, rx = 0, ry = 0, coreR = 0;
  function measure() { rx = ring.offsetWidth / 2; ry = ring.offsetHeight / 2; coreR = core.offsetWidth / 2; place(); if (reduce) planet.draw(turned); }
  function spot(i) { var a = angle + i * 2 * Math.PI / count; return [Math.cos(a) * rx, Math.sin(a) * ry]; }
  function place() {
    var moving = wide.matches ? jobs : icons, resting = wide.matches ? icons : jobs;
    for (var i = 0; i < count; i++) {
      var p = spot(i);
      moving[i].style.transform = 'translate(-50%,-50%) translate(' + p[0].toFixed(2) + 'px,' + p[1].toFixed(2) + 'px)';
      resting[i].style.transform = '';
    }
  }

  /* ---- the planet: a made-up world, drawn once into a texture and then turned slowly.
     No image files, so it also works when the page is opened from a folder.
     Without WebGL the plain glowing circle from the stylesheet stays. ---- */
  var planet = (function () {
    var canvas = document.createElement('canvas'), gl, bake, view, blur, U = {}, map, soft, target, wide_ = 1024, strip = 0, STRIPS = 16;
    canvas.className = 'planet'; canvas.setAttribute('aria-hidden', 'true');
    var NOISE = 'precision highp float;' +
      'float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}' +
      'float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);' +
      'return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
      'float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}';
    // red: height, green: mountains, blue: clouds, alpha: towns
    var BAKE = NOISE + 'uniform vec2 size;void main(){vec2 uv=gl_FragCoord.xy/size;float lo=uv.x*6.2831853,la=(uv.y-.5)*3.1415927;' +
      'vec3 p=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo))+4.;' +
      'vec3 q=vec3(fb(p*1.6),fb(p*1.6+5.2),fb(p*1.6+11.7));float g=fb(p*1.9+q*1.7);' +
      'float r=1.-abs(2.*fb(p*7.+q*2.)-1.);' +
      'float c=smoothstep(.47,.74,fb(vec3(p.x*2.6,p.y*6.,p.z*2.6)+q*2.6));' +
      'float t=smoothstep(.72,.95,ns(p*95.))*smoothstep(.5,.66,fb(p*8.+3.))*smoothstep(.5,.52,g);' +
      'gl_FragColor=vec4(smoothstep(.25,.75,g),r*r,c,t);}';
    var BLUR = 'precision highp float;uniform sampler2D map;uniform vec2 step1,size;void main(){vec2 uv=gl_FragCoord.xy/size;vec4 s=vec4(0.);float w=0.;' +
      'for(int i=-14;i<=14;i++){float x=float(i),g=exp(-x*x/72.);s+=texture2D(map,uv+step1*x*2.)*g;w+=g;}gl_FragColor=s/w;}';
    var VIEW = 'precision highp float;uniform vec2 mid;uniform float R,turn;uniform sampler2D map,soft;' +
      'const vec3 sun=vec3(-.36,.925,.11);const vec3 pole=vec3(.33,.93,.16);' +
      'void main(){vec2 q=(gl_FragCoord.xy-mid)/R;float d=length(q);vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));' +
      'vec3 P=normalize(pole),X=normalize(cross(P,vec3(0,0,1))),Z=cross(X,P);' +
      'float sl=clamp(dot(n,P),-1.,1.),cl=max(.12,sqrt(1.-sl*sl));vec2 uv=vec2(atan(dot(n,X),dot(n,Z))/6.2831853+turn,asin(sl)/3.1415927+.5);' +
      'float calm=1.-.55*smoothstep(.80,1.,d);vec4 t=mix(texture2D(map,uv),texture2D(soft,uv),calm);float e=.0016;vec4 m=texture2D(map,uv),mx=texture2D(map,uv+vec2(e,0)),my=texture2D(map,uv+vec2(0,e*2.));float hx=mx.r-m.r,hy=my.r-m.r;' +
      'float gx=mx.g-m.g,gy=my.g-m.g;' +
      'float land=smoothstep(.485-calm*.12,.54+calm*.12,t.r);vec3 E=normalize(cross(P,n)),N=cross(n,E);' +
      'vec3 b=normalize(n-land*(1.-calm)*(E*(hx*2.4+gx*.9)/cl+N*(hy*2.4+gy*.9)));' +
      'float day=dot(n,sun),dif=max(0.,dot(b,sun)),dusk=smoothstep(-.25,.75,day);' +
      'vec3 sea=mix(vec3(.022,.032,.115),vec3(.055,.13,.34),smoothstep(.28,.5,t.r));' +
      'vec3 soil=mix(vec3(.085,.09,.235),vec3(.31,.30,.56),smoothstep(.1,.95,t.g)*.6+smoothstep(.54,.95,t.r)*.4);' +
      'vec3 col=mix(sea,soil,land)*(.32+dif*1.9*dusk);' +
      'col+=mix(vec3(.10,.11,.24),vec3(.62,.70,1.),dusk)*mix(texture2D(map,uv+vec2(turn*.35,0.)).b,texture2D(soft,uv+vec2(turn*.35,0.)).b,calm)*(.10+.42*dusk*max(0.,day+.15));' +
      'float pad=smoothstep(.60,1.,length(q*vec2(1.06,1.)));col*=mix(.42,1.,pad);' + // blurred and darker behind the words
      'col+=vec3(1.,.77,.46)*t.a*(1.-dusk*.85)*1.15*(1.-calm);' +
      'float rim=1.-n.z,lit=smoothstep(-.75,.95,dot(q,normalize(sun.xy)));' +
      'col*=1.-.45*pow(rim,3.);col+=(vec3(.20,.36,1.)*pow(rim,2.6)*.95+vec3(.66,.80,1.)*pow(rim,11.)*.7)*(.16+lit);' +
      'float a=smoothstep(1.+1./R,1.-1./R,d),o=max(0.,d-1.);' +
      'vec3 air=(vec3(.62,.80,1.)*exp(-o*150.)*.75+vec3(.22,.40,1.)*exp(-o*34.)*.42+vec3(.36,.28,.95)*exp(-o*13.)*.16)*(.14+lit)*smoothstep(.27,.12,o);' +
      'vec3 c=mix(air,col,a);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/170.;' +
      'float al=max(a,clamp(max(air.r,max(air.g,air.b)),0.,1.));gl_FragColor=vec4(clamp(c,0.,1.)*step(.004,al),al);}';
    function program(frag) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, frag]].forEach(function (s) {
        var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(p, sh);
      });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }
    function off() { gl = null; core.classList.remove('world'); }
    function texture(w) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, w / 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    function into(t, w) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, w, w / 2);
    }
    function soften() {
      var half = texture(512), at = function (k) { return gl.getUniformLocation(blur, k); };
      gl.useProgram(blur); gl.uniform2f(at('size'), 512, 256);
      into(half, 512); gl.bindTexture(gl.TEXTURE_2D, map); gl.uniform2f(at('step1'), 1 / 512, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      into(soft, 512); gl.bindTexture(gl.TEXTURE_2D, half); gl.uniform2f(at('step1'), 0, 1 / 256); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.deleteTexture(half);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, soft); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map);
      gl.useProgram(view); gl.uniform1i(gl.getUniformLocation(view, 'soft'), 1);
    }
    function start() {
      gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
      if (!gl || !(bake = program(BAKE)) || !(blur = program(BLUR)) || !(view = program(VIEW))) { gl = null; return; }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (coreR * dpr() > 250 && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 2048) wide_ = 2048;
      map = texture(wide_); soft = texture(512);
      target = gl.createFramebuffer();
      ['mid', 'R', 'turn'].forEach(function (k) { U[k] = gl.getUniformLocation(view, k); });
      canvas.addEventListener('webglcontextlost', off);
      core.insertBefore(canvas, core.firstChild);
    }
    function dpr() { return Math.min(2, window.devicePixelRatio || 1); }
    return {
      start: start,
      // Paints the world map a strip at a time, so the page never stutters. True when finished.
      paint: function () {
        if (!gl || strip >= STRIPS) return true;
        var y = wide_ / 2 / STRIPS;
        into(map, wide_);
        gl.enable(gl.SCISSOR_TEST); gl.scissor(0, strip * y, wide_, y);
        gl.useProgram(bake); gl.uniform2f(gl.getUniformLocation(bake, 'size'), wide_, wide_ / 2);
        gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
        if (++strip >= STRIPS) soften();
        return strip >= STRIPS;
      },
      draw: function (turn) {
        if (!gl || strip < STRIPS || !coreR) return;
        var size = Math.round(coreR * 2.54 * dpr());
        if (canvas.width !== size) canvas.width = canvas.height = size;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, size, size); gl.useProgram(view);
        gl.uniform2f(U.mid, size / 2, size / 2); gl.uniform1f(U.R, coreR * dpr()); gl.uniform1f(U.turn, turn);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        core.classList.add('world');
      }
    };
  })();

  /* ---- one job at a time ---- */
  var lit = -1, held = -1;
  function light(i) {
    if (i === lit) return;
    lit = i;
    for (var n = 0; n < count; n++) { jobs[n].classList.toggle('on', n === i); icons[n].classList.toggle('on', n === i); }
    if (i >= 0 && !reduce && spark.animate) send(i);
  }
  function send(i) {
    var p = spot(i), far = Math.sqrt(p[0] * p[0] + p[1] * p[1]), turn = 'rotate(' + Math.atan2(p[1], p[0]) + 'rad) translateX(';
    spark.animate([
      { transform: turn + (far - spark.offsetWidth) + 'px)', opacity: 0 }, // its tail never sticks out behind the job
      { opacity: 1, offset: .25 },
      { transform: turn + (coreR - 30) + 'px)', opacity: 1 }
    ], { duration: 850, delay: 250, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'none' });
    glow.style.setProperty('--x', 50 + p[0] / far * 50 + '%');
    glow.style.setProperty('--y', 50 + p[1] / far * 50 + '%');
    glow.animate([{ opacity: 0 }, { opacity: 1, offset: .22 }, { opacity: 0 }], { duration: 1500, delay: 1020, easing: 'ease-out' });
  }

  jobs.concat(icons).forEach(function (el, n) {
    var i = n % count;
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = i; light(i); } });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { held = -1; since = 0; if (reduce) light(-1); } });
    el.addEventListener('click', function () { since = -2.5; light(i); }); // a tap stays a little longer
  });

  var turned = .12; // how far the planet has turned, 1 = once around
  measure(); planet.start();
  window.addEventListener('resize', measure);
  if (wide.addEventListener) wide.addEventListener('change', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  own.classList.add('js');
  var since = 1.6; // the first job lights up soon after the section appears
  if (reduce) { while (!planet.paint()); planet.draw(turned); return; }

  /* ---- playing ---- */
  var playing = true, visible = false, running = false, last = 0, speed = 1, spin = 1, odd = false;
  var hold = document.createElement('button');
  hold.type = 'button'; hold.className = 'own-hold';
  function label() {
    hold.setAttribute('aria-label', playing ? 'Pause the animation' : 'Play the animation');
    hold.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="' + (playing ? 'M1 0h3v10H1zM6 0h3v10H6z' : 'M2 0l8 5-8 5z') + '"/></svg>';
  }
  label(); own.appendChild(hold);
  hold.addEventListener('click', function () { playing = !playing; label(); wake(); });

  function frame(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t;
    speed += ((playing && held < 0 ? 1 : 0) - speed) * Math.min(1, dt * 5); // eases in and out instead of stopping dead
    if (!visible || (!playing && speed < .01)) { running = false; return; }
    angle += speed * dt * 2 * Math.PI / TURN;
    place();
    spin += ((playing ? 1 : 0) - spin) * Math.min(1, dt * 5);
    turned += spin * dt / 170;
    if (planet.paint() && (odd = !odd)) planet.draw(turned); // slow turn: every second frame is plenty
    if (playing && held < 0) { since += dt; if (since > 2.8) { since = 0; light((lit + 1) % count); } }
    requestAnimationFrame(frame);
  }
  function wake() { if (visible && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '250px 0px' }).observe(own);
  } else { visible = true; wake(); }
})();
