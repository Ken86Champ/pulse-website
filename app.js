document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Reveal on scroll */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 70 + 'ms';
  io.observe(el);
});

/* Miora-Szenen: siehe scenes.js */

/* hero chat: replay gently */
const heroChat = document.getElementById('heroChat');
if (heroChat && !reduce) {
  const msgs = [...heroChat.querySelectorAll('.msg')];
  msgs.forEach((m) => (m.style.opacity = 0));
  msgs.forEach((m, i) => setTimeout(() => { m.style.opacity = ''; m.classList.add('pop'); }, 500 + i * 900));
}

/* video sound toggle */
const vid = document.getElementById('introVideo');
const sb = document.getElementById('soundBtn');
if (vid && sb) {
  sb.addEventListener('click', () => {
    vid.muted = !vid.muted;
    if (!vid.muted) { vid.currentTime = 0; vid.loop = false; vid.play(); }
    else vid.loop = true;
    sb.textContent = vid.muted ? 'Ton an' : 'Ton aus';
    sb.setAttribute('aria-pressed', String(!vid.muted));
  });
  vid.addEventListener('ended', () => { vid.muted = true; vid.loop = true; vid.play(); sb.textContent = 'Ton an'; });
  const p = vid.play(); if (p) p.catch(() => {});
}

/* mobile sticky CTA after hero, hide near closer */
const sticky = document.getElementById('stickyCta');
const hero = document.querySelector('.hero, .s-hero');
const closer = document.querySelector('.closer') || document.querySelector('.foot');
let pastHero = false, atEnd = false;
const upd = () => sticky.classList.toggle('show', pastHero && !atEnd);
if (sticky && hero && closer) {
new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; upd(); }).observe(hero);
new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; upd(); }).observe(closer);
}

/* mailto forms (B2B, Affiliate) */
document.querySelectorAll('form[data-mailto]').forEach((f) => {
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const lines = [...f.querySelectorAll('[data-label]')].map((el) => el.dataset.label + ': ' + el.value.trim());
    location.href = 'mailto:' + f.dataset.mailto + '?subject=' + encodeURIComponent(f.dataset.subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    f.classList.add('sent');
  });
});

/* doc table of contents: highlight current section */
const tocLinks = [...document.querySelectorAll('.d-toc a')];
if (tocLinks.length) {
  const heads = tocLinks.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  const spy = () => {
    let cur = heads[0];
    heads.forEach((h) => { if (h.getBoundingClientRect().top < 160) cur = h; });
    tocLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
  };
  addEventListener('scroll', spy, { passive: true }); spy();
}
