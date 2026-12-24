/* Exonol Pharmaceuticals — interactions & scroll animations */
(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const PREVIEW = /claude|anthropic/.test(location.hostname);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EX = window.EXONOL || {};

  /* ---------- Site-wide links set in layout.js (LinkedIn, WhatsApp, profile PDF …) ---------- */
  $$('[data-link]').forEach(a => {
    const u = EX[a.dataset.link];
    if (!u) return;
    a.href = u;
    if (/^https?:/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- Header: shrink on scroll ---------- */
  const header = $('.site-header');
  function onHeader() { header.classList.toggle('scrolled', window.scrollY > 20); }

  /* ---------- Pill nav sliding indicator (Curenast) ---------- */
  const nav = $('.pillnav');
  if (nav) {
    const ind = $('.indicator', nav);
    const links = $$(':scope > a, :scope > .nav-dd > a', nav);
    const active = links.find(a => a.classList.contains('active'));
    const moveTo = (a) => {
      if (!a) { ind.style.opacity = 0; return; }
      ind.style.opacity = 1;
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    links.forEach(a => {
      a.addEventListener('mouseenter', () => { links.forEach(l => l.classList.remove('hovering')); moveTo(a); a.classList.add('hovering'); if (active && active !== a) active.style.color = 'var(--muted)'; });
    });
    nav.addEventListener('mouseleave', () => { moveTo(active); if (active) active.style.color = ''; links.forEach(l => l.classList.remove('hovering')); });
    window.addEventListener('load', () => moveTo(active));
    window.addEventListener('resize', () => moveTo(active));
    requestAnimationFrame(() => moveTo(active));
    /* keyboard: keep the Company dropdown open while focus is inside it */
    $$('.nav-dd', nav).forEach(dd => {
      dd.addEventListener('focusin', () => dd.classList.add('open'));
      dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) dd.classList.remove('open'); });
    });
  }

  /* ---------- Mobile drawer ---------- */
  const burger = $('.burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
      header.classList.remove('hide');
    });
    $$('.drawer a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  /* elements already on screen at load reveal straight away (keeps the first paint fast) */
  const vh0 = window.innerHeight;
  $$('[data-reveal]').forEach(el => { if (el.getBoundingClientRect().top < vh0 * 0.92) el.classList.add('in'); else io.observe(el); });

  /* ---------- Scroll-fill statement (Redcare) ---------- */
  const fill = $('.fill-text');
  let words = [];
  if (fill) {
    const marks = { exon: 'g', story: 'b', dna: 'b' };
    const text = fill.textContent.trim();
    fill.innerHTML = text.split(/\s+/).map(w => {
      const k = w.toLowerCase().replace(/[^a-z]/g, '');
      return `<span class="w ${marks[k] || ''}">${w}</span>`;
    }).join(' ');
    words = $$('.w', fill);
  }
  function onFill() {
    if (!fill) return;
    const r = fill.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.45)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }

  /* ---------- Parallax helpers ---------- */
  const par = $$('[data-speed]');
  function onParallax() {
    if (reduce) return;
    const vh = window.innerHeight;
    par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const center = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${(-center * parseFloat(el.dataset.speed)).toFixed(1)}px, 0)`;
    });
  }

  /* ---------- FAQ accordion ---------- */
  $$('.qa button').forEach(b => {
    b.addEventListener('click', () => {
      const qa = b.closest('.qa');
      const open = qa.classList.contains('open');
      $$('.qa.open').forEach(x => { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', 'false'); });
      if (!open) { qa.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- Forms: compose an email to Exonol (no backend required) ---------- */
  $$('form[data-mail]').forEach(f => {
    // Hidden field that people never see; automatic spam programs fill it in.
    const trap = document.createElement('div');
    trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
    trap.setAttribute('aria-hidden', 'true');
    trap.innerHTML = '<label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>';
    f.appendChild(trap);
    const opened = Date.now();
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!f.reportValidity() || f.dataset.busy) return;
      const careers = f.dataset.to === 'careers';
      const to = careers ? (EX.careersEmail || EX.email) : (EX.email || 'contact@exonolpharma.com');
      const data = new FormData(f), lines = [];
      for (const [k, v] of data.entries()) if (v && k !== 'consent' && k !== 'website') lines.push(`${k}: ${v}`);
      const subject = f.dataset.subject || 'Website enquiry — Exonol Pharmaceuticals';
      const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
      const wa = 'https://wa.me/' + (EX.tel || '+917393044779').replace(/\D/g, '') + '?text=' + encodeURIComponent(subject + '\n' + lines.join('\n'));
      const box = $('.form-ok', f.parentElement) || $('.form-ok', f), btn = $('[type=submit]', f);
      box.setAttribute('role', 'status');
      const say = (htm) => {
        const s = $('span[data-msg]', box) || box.appendChild(Object.assign(document.createElement('span'), {}));
        s.setAttribute('data-msg', '');
        [...box.childNodes].forEach(n => { if (n.nodeType === 3) n.remove(); });
        s.innerHTML = htm; box.classList.add('show');
      };
      if (!EX.formUrl) { say('Your email app should open now with your message. If it does not, <a href="' + wa + '" target="_blank" rel="noopener">send it on WhatsApp</a>.'); if (!PREVIEW) window.location.href = mailto; return; }
      f.dataset.busy = '1'; if (btn) btn.disabled = true; say('Sending…');
      try {
        const body = new URLSearchParams();
        for (const [k, v] of data.entries()) body.append(k, v);
        body.set('_form', careers ? 'Careers' : /international/i.test(subject) ? 'International' : 'Contact');
        body.set('_page', location.pathname); body.set('_seconds', String(Math.round((Date.now() - opened) / 1000)));
        const res = await fetch(EX.formUrl, { method: 'POST', body });
        const out = await res.json();
        if (!out || !out.ok) throw new Error('not saved');
        f.reset();
        say(careers
          ? 'Thank you. We have your details. Please also email your CV (PDF or Word) to <a href="mailto:' + to + '?subject=' + encodeURIComponent('CV: ' + (data.get('Name') || '')) + '">' + to + '</a>.'
          : 'Thank you. We have your message and will reply within one business day.');
      } catch (e) {
        say('Sorry, that did not go through. Your message is still here. Please <a href="' + wa + '" target="_blank" rel="noopener">send it on WhatsApp</a> or <a href="' + mailto + '">by email</a>.');
      }
      delete f.dataset.busy; if (btn) btn.disabled = false;
    });
  });

  /* ---------- Back to top & year ---------- */
  $$('.to-top').forEach(b => b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' })));
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- Hero video: fall back to poster if it can't play ---------- */
  const vid = $('.hero-media video');
  if (vid) {
    vid.addEventListener('error', () => vid.remove(), true);
    const p = vid.play && vid.play(); if (p && p.catch) p.catch(() => {});
  }

  /* ---------- Splicing visual (scroll-driven) ---------- */
  const splice = $('[data-splice]');
  const stages = splice ? $$('.splice-stage span', splice) : [];
  function onSplice() {
    if (!splice) return;
    const r = splice.getBoundingClientRect(), vh = window.innerHeight;
    let p = reduce ? 1 : (vh * 0.85 - r.top) / (vh * 0.5);
    p = Math.max(0, Math.min(1, p));
    splice.style.setProperty('--p', p.toFixed(3));
    const idx = p < 0.2 ? 0 : p < 0.95 ? 1 : 2;
    stages.forEach((s, i) => s.classList.toggle('on', i === idx));
    splice.classList.toggle('done', p >= 0.97);
  }

  /* ---------- 3D product videos: play only while visible ---------- */
  const pvs = $$('video.pv, video.fv');
  if (pvs.length) {
    const vo = new IntersectionObserver((es) => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !reduce) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
    }), { threshold: 0.2 });
    pvs.forEach(v => vo.observe(v));
  }

  /* ---------- Company page: highlight the section in the sub-nav ---------- */
  const sub = $$('.subnav a');
  if (sub.length) {
    const secs = sub.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const so = new IntersectionObserver((es) => es.forEach(e => {
      if (e.isIntersecting) sub.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    secs.forEach(s => so.observe(s));
  }

  /* ---------- Loop ---------- */
  let ticking = false;
  function frame() { onHeader(); onFill(); onParallax(); onSplice(); ticking = false; }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', frame);
  frame();
})();
