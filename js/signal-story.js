/* "Follow one complaint" (Why Nest). Six moments of one made-up player's complaint, played one
   after another while the section is on screen. The page scrolls normally the whole time.
   Picking a moment plays it and stays there; the round button starts or stops the story.
   Reduced motion: finished moments only, switched with the buttons. No JS: the text, stacked. */
(function () {
  'use strict';
  var root = document.querySelector('.signal-story');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, p) { return (p || root).querySelector(s); }
  function all(s, p) { return [].slice.call((p || root).querySelectorAll(s)); }

  /* ---- what happens ---- */
  var DAYS = ['Monday, 20:12', 'Monday, 20:20', 'Tuesday', 'Friday', 'Patch day', 'A week later'];
  var SCREEN = ['A', 'A', 'B', 'C', 'D', 'D'];
  var HOLD = [3.6, 3.4, 5.6, 6, 3.6, 3.8]; // reading time after the last thing has arrived
  var NAME = { kairo: '#8fd6a5', mochi: '#f7b7d6', koda: '#f0be7c', drift: '#86b8f2', nova: '#b3a4ff', toasty: '#ffb070', pixl: '#c9a9ff', lunaa: '#ff9fc4', otto: '#8fb4f7', juniper: '#f5a9a0', blaze: '#ff8f6e' };
  // [moment, seconds, who, time, text, extra]. Moment -1 is already in the chat.
  var CHAT = {
    A: [
      [-1, 0, 'lunaa', '18:21', 'one more match then dinner'],
      [-1, 0, 'juniper', '18:30', 'that last round was unreal'],
      [-1, 0, 'drift', '18:38', 'who has the new skin already'],
      [-1, 0, 'toasty', '18:47', 'the new map is so good'],
      [-1, 0, 'kairo', '18:52', 'is ranked slow for anyone else?'],
      [-1, 0, 'pixl', '19:20', 'koda wins clip of the week again'],
      [-1, 0, 'kairo', '19:36', 'ranked queue still not moving'],
      [-1, 0, 'blaze', '19:58', 'gg all, back in 10'],
      [0, .5, 'mochi', '20:11', 'anyone up for customs tonight'],
      [0, 1.5, 'kairo', '20:12', 'ranked queue takes forever since the patch', { hot: 1 }],
      [0, 2.7, 'koda', '20:12', 'look at this clip lmao'],
      [0, 3.5, 'drift', '20:13', 'LMAO'],
      [1, 1.5, 'nova', '20:20', 'That sounds rough. What region and rank, and what time do you usually play?', { tag: 'NEST', hot: 1, types: 1 }],
      [1, 3.7, 'kairo', '20:22', 'EU, diamond. every night since the patch', { types: 1 }],
      [1, 5.7, 'nova', '20:23', 'Super helpful. I\'ll come back to you on this one.', { tag: 'NEST', types: 1 }]
    ],
    D: [
      [-1, 0, 'mochi', '16:12', 'who is on tonight'],
      [-1, 0, 'koda', '16:20', 'saving my best clip for later'],
      [-1, 0, 'lunaa', '16:29', 'is it out yet'],
      [-1, 0, 'drift', '16:34', 'any minute now'],
      [-1, 0, 'pixl', '16:41', 'patch day lets go'],
      [-1, 0, 'toasty', '16:48', 'refreshing every two minutes'],
      [-1, 0, 'juniper', '16:55', 'please let it be the queue fix'],
      [-1, 0, 'blaze', '16:58', 'downloading now'],
      [4, 1.2, 'nova', '17:00', '1.9 is live. EU ranked now searches wider after 8pm. Spotted by <span class="at">@kairo</span> and 13 others. Thank you!', { tag: 'NEST', hot: 1, types: 1, react: ['🎉 31', '💜 18'] }],
      [4, 3.4, 'kairo', '17:03', 'wait you guys actually read that??', { role: 'Spotter', types: 1 }],
      [4, 4.8, 'lunaa', '17:04', 'kairo carrying us off the field too'],
      [5, .5, 'day', '', 'One week later'],
      [5, 1.1, 'otto', '19:40', 'is there any point reporting bugs here?'],
      [5, 3.1, 'kairo', '19:41', 'yeah post it in <span class="at">#feedback</span>, they actually read it. they fixed my queue thing', { role: 'Spotter', hot: 1, types: 1 }],
      [5, 4.9, 'otto', '19:42', 'ok posting now', { unread: 1 }]
    ]
  };
  var NOTES = {
    A: [[0, 2.2, 'Spotted in the chat before it scrolls past'], [0, 4, 'Tagged: ranked queue, since 1.8'],
      [1, 4.4, 'Region, rank and time noted'], [1, 6.4, 'Follow-up set, so kairo isn\'t forgotten']],
    D: [[4, 1.8, 'Patch note written in plain words'], [4, 2.8, 'All 14 players told, wherever they posted'], [4, 4, 'kairo gets the Spotter role'],
      [5, 3.8, 'Nest checks whether queue complaints stopped'], [5, 5.6, 'otto\'s report starts the same journey']]
  };

  /* ---- build the two chats ---- */
  function face(who, size) { return '<img src="../assets/discord/' + who + '.webp" alt="" width="' + size + '" height="' + size + '">'; }
  function wrap(html) { return '<div class="it"><div class="clip">' + html + '</div></div>'; }
  function message(m) {
    if (m[2] === 'day') return wrap('<div class="day">' + m[4] + '</div>');
    var o = m[5] || {};
    return wrap('<div class="m">' + face(m[2], 36) + '<div><b style="color:' + NAME[m[2]] + '">' + m[2] + '</b>' +
      (o.tag ? '<span class="n">' + o.tag + '</span>' : '') + (o.role ? '<span class="ro">' + o.role + '</span>' : '') +
      '<small>Today at ' + m[3] + '</small><p>' + m[4] + '</p>' +
      (o.react ? '<div class="re">' + o.react.map(function (r) { return '<span>' + r + '</span>'; }).join('') + '</div>' : '') + '</div></div>');
  }
  var ICON = {
    people: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-7 2-7 4.500V20h14v-1.500C16 16 13 14 9 14zm8-2a3.500 3.500 0 1 0-1.500-6.700 6 6 0 0 1 0 6.400c.5.200 1 .3 1.500.3zm.8 2.200c1.300 1 2.200 2.400 2.200 4.300V20h3v-1.200c0-2.300-2.200-4-5.200-4.600z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22zm1-16h-2v4H7v2h4v4h2v-4h4v-2h-4V7z"/></svg>',
    smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8.500 14c1.800 2.600 5.200 2.600 7 0M9 9.500v.5M15 9.500v.5"/></svg>',
    tick: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.500 8.500l3 3 6-7"/></svg>'
  };
  var CHANNELS = ['general', 'announcements', 'feedback', 'bugs', 'events', 'clips', 'lfg'];
  function buildChat(key) {
    var el = $('.s' + key);
    el.innerHTML = '<div class="side"><div class="srv">Ashgate Official</div><div class="cat">TEXT CHANNELS</div>' +
      CHANNELS.map(function (c, i) { return '<div class="ch' + (i ? '' : ' active') + (c === 'announcements' && key === 'D' ? ' un' : '') + '" data-ch="' + c + '">' + c + '</div>'; }).join('') +
      '<div class="me"><span>' + face('nova', 30) + '</span><div>nova<small>Nest</small></div></div></div>' +
      '<div class="main"><div class="bar">general' + ICON.people + '</div><div class="f">' + CHAT[key].map(message).join('') + '</div>' +
      '<div class="say">' + ICON.plus + '<span>Message #general</span>' + ICON.smile + '</div><div class="typing"><u><i></i><i></i><i></i></u><span></span></div></div>' +
      '<div class="k"><h4>What Nest is doing</h4>' + NOTES[key].map(function (n) { return wrap('<p>' + ICON.tick + n[2] + '</p>'); }).join('') + '</div>';
    return {
      el: el, list: $('.f', el), items: all('.f > .it', el), notes: all('.k > .it', el),
      typing: $('.typing', el), who: $('.typing span', el), feedback: $('[data-ch=feedback]', el)
    };
  }
  var chats = { A: buildChat('A'), D: buildChat('D') };
  var screens = { A: chats.A.el, B: $('.wallS'), C: $('.briefS'), D: chats.D.el };

  /* ---- controls ---- */
  var bar = $('.steps');
  bar.innerHTML = DAYS.map(function (d) { return '<button type="button" class="step" aria-pressed="false"><span>' + d + '</span></button>'; }).join('') +
    (reduce ? '' : '<button type="button" class="hold"></button>');
  var buttons = all('.step', bar), hold = $('.hold', bar);
  bar.hidden = false;
  var panels = all('.panel'), segs = all('.foot u i'), feel = $('.feel'), FEEL = JSON.parse(feel.getAttribute('data-feel'));

  var now = -1, clock = 0, began = 0, length = 1, queue = [], auto = !reduce;
  function toggle(el, name, on) { el.classList.toggle(name, !!on); }
  function setHot(chat, i) { chat.items.forEach(function (it, n) { toggle(it, 'hot', n === i); }); }
  function setTyping(chat, who) { if (who) chat.who.innerHTML = '<b>' + who + '</b> is typing…'; toggle(chat.typing, 'on', who); }

  // Puts a chat in the state it has just before moment n (or fully finished, for reduced motion).
  function prepare(key, n, finished) {
    var chat = chats[key], hot = -1;
    CHAT[key].forEach(function (m, i) {
      var there = m[0] < n || (finished && m[0] === n);
      toggle(chat.items[i], 'in', there);
      if (finished && m[0] === n && m[5] && m[5].hot) hot = i;
    });
    NOTES[key].forEach(function (x, i) { toggle(chat.notes[i], 'in', finished && x[0] === n); });
    setHot(chat, hot); setTyping(chat, '');
    toggle(chat.feedback, 'un', finished && n === 5);
  }
  function still(el, fn) { el.classList.add('still'); fn(); void el.offsetWidth; el.classList.remove('still'); }

  function go(n) {
    var before = now, key = SCREEN[n], chat = chats[key], screen = screens[key];
    var same = before >= 0 && SCREEN[before] === key, lead = .15;
    now = n; began = clock; queue = [];

    buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === n)); b.style.setProperty('--p', i < n ? 1 : 0); toggle(b, 'done', i < n); });
    panels.forEach(function (p, i) { toggle(p, 'on', i === n); });
    segs.forEach(function (s, i) { toggle(s, 'lit', i <= n); });
    if (before < 0 || reduce) feel.textContent = FEEL[n];
    else { feel.classList.add('out'); at(.28, function () { feel.textContent = FEEL[n]; feel.classList.remove('out'); }); }

    if (reduce) { if (chat) prepare(key, n, true); }
    else if (!same) {
      // The new screen gets ready while it is still invisible, then the two cross-fade.
      still(screen, function () { screen.classList.remove('gone', 'play'); if (chat) prepare(key, n); });
      lead = before < 0 ? .3 : .8;
    } else if (n > before) prepare(key, n);
    else { // going back in the same chat: fade the messages out, rewind, fade in
      chat.el.classList.add('swap'); lead = .6;
      at(.32, function () { still(chat.el, function () { prepare(key, n); }); chat.el.classList.remove('swap'); });
    }
    Object.keys(screens).forEach(function (k) {
      var s = screens[k];
      if (k !== key && s.classList.contains('on')) s.classList.add('gone');
      toggle(s, 'on', k === key);
    });
    if (!chat || reduce) screen.classList.add('play');

    var end = lead;
    if (chat && !reduce) {
      CHAT[key].forEach(function (m, i) {
        if (m[0] !== n) return;
        var o = m[5] || {}, t = lead + m[1];
        if (o.types) at(t - 1.1, function () { setTyping(chat, m[2]); });
        at(t, function () { setTyping(chat, ''); chat.items[i].classList.add('in'); });
        if (o.hot) at(t + .6, function () { setHot(chat, i); });
        if (o.unread) at(t + .7, function () { chat.feedback.classList.add('un'); });
        end = Math.max(end, t);
      });
      NOTES[key].forEach(function (x, i) {
        if (x[0] !== n) return;
        at(lead + x[1], function () { chat.notes[i].classList.add('in'); });
        end = Math.max(end, lead + x[1]);
      });
    } else end = lead + 1.8;
    queue.sort(function (a, b) { return a[0] - b[0]; });
    length = end + HOLD[n];
  }
  function at(t, fn) { queue.push([clock + t, fn]); }

  root.classList.add('js');
  buttons.forEach(function (b, n) { b.addEventListener('click', function () { if (!reduce) setAuto(false); go(n); wake(); }); });
  if (reduce) { go(0); return; }

  /* ---- playing ---- */
  function setAuto(on) {
    auto = on;
    hold.setAttribute('aria-label', on ? 'Pause the story' : 'Play the story');
    hold.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="' + (on ? 'M1 0h3v10H1zM6 0h3v10H6z' : 'M2 0l8 5-8 5z') + '"/></svg>';
  }
  hold.addEventListener('click', function () {
    setAuto(!auto);
    if (auto && clock - began >= length) go((now + 1) % 6);
    wake();
  });

  var visible = false, running = false, last = 0;
  function frame(t) {
    if (auto && !visible) { running = false; return; }
    clock += Math.min(.05, (t - last) / 1000); last = t;
    while (queue.length && queue[0][0] <= clock) queue.shift()[1]();
    var p = Math.min(1, (clock - began) / length);
    buttons[now].style.setProperty('--p', auto ? p.toFixed(4) : 1);
    if (p >= 1) {
      if (!auto) { running = false; return; } // stays here until the visitor moves on
      go((now + 1) % 6);
    }
    requestAnimationFrame(frame);
  }
  function wake() { if (!reduce && (visible || !auto) && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  setAuto(true); go(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '-22% 0px -22% 0px' }).observe($('.win'));
  } else { visible = true; wake(); }
})();
