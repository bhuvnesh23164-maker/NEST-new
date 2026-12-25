// Shared by the article pages in pages/insights/. Every page reads fine without this file.
(() => {
  const root = document.documentElement;
  root.classList.add('js');

  // Mobile menu and footer year
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
    };
    menuToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });
    mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
    document.addEventListener('click', event => { if (!mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) closeMenu(); });
  }
  document.querySelectorAll('[data-current-year]').forEach(node => { node.textContent = String(new Date().getFullYear()); });

  // Copy buttons. Typed blanks are read on the spot and never stored or sent.
  const textOf = node => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (node.tagName === 'INPUT') return node.value.trim() || '________';
    return Array.from(node.childNodes, textOf).join('');
  };
  const linesOf = target => {
    const lines = target.querySelectorAll('[data-line], li');
    return Array.from(lines.length ? lines : [target], line => textOf(line).replace(/\s+/g, ' ').trim()).join('\n');
  };
  const fallbackCopy = text => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
    area.remove();
    return ok;
  };
  document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.textContent;
    let timer;
    const done = () => {
      button.textContent = 'Copied';
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = label; }, 2000);
      button.focus();
    };
    button.addEventListener('click', () => {
      const target = document.querySelector(button.dataset.copy);
      if (!target) return;
      const text = linesOf(target);
      const fallback = () => {
        if (fallbackCopy(text)) done();
        else window.getSelection().selectAllChildren(target); // leave it selected to copy by hand
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    });
  });

  // Ready-to-open checklist
  const ticks = Array.from(document.querySelectorAll('.ticks input'));
  const yes = document.querySelector('[data-yes]');
  const no = document.querySelector('[data-no]');
  if (ticks.length && yes && no) {
    const update = () => {
      const ready = ticks.every(box => box.checked);
      yes.hidden = !ready;
      no.hidden = ready;
    };
    ticks.forEach(box => box.addEventListener('change', update));
    update();
  }

  // Mailing list form. The Worker (worker/subscribe.js) stores the address; nothing is kept here.
  const subForm = document.querySelector('.sub-form');
  if (subForm) {
    const { email, website } = subForm.elements;
    const button = subForm.querySelector('button');
    const message = document.getElementById('sub-msg');
    const say = (text, bad) => { message.textContent = text; message.classList.toggle('bad', bad); };
    subForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (button.disabled) return;
      const invalid = !email.value.trim() || !email.checkValidity();
      email.setAttribute('aria-invalid', String(invalid));
      if (invalid) { say('Please check your email address.', true); email.focus(); return; }
      button.disabled = true;
      say('One moment…', false);
      try {
        const source = location.pathname.split('/').pop().replace('.html', '');
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email: email.value.trim(), website: website.value, source }),
        });
        const result = res.ok ? await res.json() : {};
        if (result.status === 'check_inbox') { say('Check your inbox and tap the link to confirm.', false); subForm.reset(); }
        else if (result.status === 'saved') { say("You're on the list.", false); subForm.reset(); }
        else if (res.status === 400) say('Please check your email address.', true);
        else if (res.status === 429) say('Too many tries. Please wait a minute.', true);
        else if (res.status === 503) say("Sign-up isn't open yet. We haven't saved your email.", true);
        else say("That didn't work. Please try again.", true);
      } catch (error) {
        say("That didn't work. Please try again.", true);
      }
      button.disabled = false;
    });
  }

  // Gentle reveal the first time a picture scrolls into view
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) return;
  const figures = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
    entry.target.classList.add('in');
    observer.unobserve(entry.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  figures.forEach(figure => {
    figure.querySelectorAll('.m').forEach((item, i) => item.style.setProperty('--i', Math.min(i, 9)));
    observer.observe(figure);
  });
  root.classList.add('js-reveal');
})();
