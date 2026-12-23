const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
// still: the visitor's system asks for less motion, or they pressed Pause (kept for the next pages, see below)
let still = matchMedia('(prefers-reduced-motion: reduce)').matches || (() => { try { return localStorage.getItem('mv-still') === '1'; } catch (e) { return false; } })();
// held: the films that go on as soon as the robot demo, which lies above the page, has gone (assets/private-demo.js)
let held = null;
const play = v => { if (held) { held.add(v); return; } const p = v.play(); if (p) p.catch(() => {}); };
const rest = v => { if (held) held.delete(v); v.pause(); };
window.MV.hold = on => {
  const were = held;
  held = on ? new Set($$('video').filter(v => !v.paused)) : null;
  if (on) held.forEach(v => v.pause()); else if (were) were.forEach(play);
  $$('[data-stories]').forEach(s => s.stage && s.stage.hold(on));
};
const L = s => (window.MV_TEXT || {})[s] || s;          // assets/i18n/<lang>.js; English needs none
/* the other language opens at the same place on the same page */
$$('.langs a').forEach(a => a.addEventListener('click', () => { a.href = a.getAttribute('href').split('#')[0] + location.hash; }));

/* ---- header and menus ---- */
const bar = $('.bar');
const items = $$('.item').filter(i => $('.mega', i));
const mobile = matchMedia('(max-width:1260px)');
const set = (item, open) => { item.classList.toggle('open', open); $('.caret', item).setAttribute('aria-expanded', open); };
const closeAll = except => items.forEach(i => i !== except && set(i, false));
let timer;
const burger = $('.burger'), menuName = burger.getAttribute('aria-label');
const menu = open => { bar.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? L('Close menu') : menuName); };
items.forEach(item => {
  // a click on the arrow right after hovering opened the panel keeps it open instead of closing it again
  item.addEventListener('mouseenter', () => { if (mobile.matches) return; clearTimeout(timer); closeAll(item); if (!item.classList.contains('open')) item.dataset.hover = '1'; set(item, true); });
  item.addEventListener('mouseleave', () => { if (!mobile.matches) { delete item.dataset.hover; timer = setTimeout(() => set(item, false), 180); } });
  $('.caret', item).addEventListener('click', () => {
    const open = !item.classList.contains('open') || item.dataset.hover === '1';
    delete item.dataset.hover; closeAll(item); set(item, open);
  });
  $('.mega', item).addEventListener('click', e => { if (e.target.closest('a')) { set(item, false); menu(false); } });
});
burger.addEventListener('click', () => menu(!bar.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); if (bar.classList.contains('open')) menu(false); } });

/* ---- entrance on scroll ---- */
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
$$('.reveal, .panel').forEach(el => seen.observe(el));

/* ---- background films play only while on screen ---- */
const loops = new IntersectionObserver(entries => entries.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !still) play(v); else rest(v);
}), { threshold: 0.05 });
$$('video[data-loop]').forEach(v => loops.observe(v));

/* ---- Pause (first screen, capability line): every moving picture on the site stops, also on the next pages
   (the client's review, 2026-12-13: persistent motion must be possible to pause) ---- */
const motion = $$('[data-motion]');
const showMotion = () => {
  document.documentElement.classList.toggle('still', still);
  motion.forEach(b => { b.textContent = L(still ? 'Play' : 'Pause'); b.setAttribute('aria-pressed', still); });
};
motion.forEach(b => b.addEventListener('click', () => {
  still = !still;
  try { localStorage.setItem('mv-still', still ? '1' : '0'); } catch (e) {}
  $$('video[data-loop]').forEach(v => { const r = v.getBoundingClientRect(); if (still) v.pause(); else if (r.height && r.bottom > 0 && r.top < innerHeight) play(v); });
  heroSync(); showMotion();
}));
showMotion();

/* ---- the site assessment form ticks the line the visitor came from (contact.html?interest=wolvy#send) ---- */
const askForm = $('#send');
if (askForm) {
  const want = new URLSearchParams(location.search).get('interest'), demo = want === 'robot-demo', wish = $('textarea', askForm);      // robot-demo: from its door
  if (want) $$('input[type=checkbox]', askForm).forEach(c => { if (c.value === (demo ? 'honey-badger' : want)) c.checked = true; });
  if (demo && !wish.value) wish.value = `${$('[data-say=demo]', askForm).textContent}\n`;
}

let heroSync = () => {};

/* ---- full-screen hero: one film per product line ---- */
const hero = $('.hero');
if (hero) {
  const slides = $$('.slide', hero), chapters = $$('.chapter', hero), tabs = $$('.tab', hero), bars = tabs.map(t => $('i', t));
  let at = 0, onScreen = true;
  const sync = () => { slides.forEach((v, i) => (i === at && !still && onScreen) ? play(v) : v.pause()); };
  const show = n => {
    at = (n + slides.length) % slides.length;
    slides.forEach((v, i) => { v.classList.toggle('on', i === at); if (i === at) v.currentTime = 0; });
    chapters.forEach((c, i) => c.classList.toggle('on', i === at));
    tabs.forEach((t, i) => t.classList.toggle('on', i === at));
    bars.forEach((b, i) => b.style.transform = `scaleX(${i < at ? 1 : 0})`);
    sync();
  };
  slides.forEach((v, i) => v.addEventListener('ended', () => { if (i === at) show(at + 1); }));
  tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  heroSync = sync;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(hero);
  let x0 = null;
  hero.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  hero.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) show(at + (d < 0 ? 1 : -1)); x0 = null; }, { passive: true });
  const tick = () => { const v = slides[at]; if (v.duration) bars[at].style.transform = `scaleX(${v.currentTime / v.duration})`; requestAnimationFrame(tick); };
  chapters[0].classList.remove('on'); requestAnimationFrame(() => requestAnimationFrame(() => { show(0); tick(); }));
}

/* ---- everything that follows the scroll position ---- */
const progress = $('.progress');
const panels = $$('.panel'), layers = $$('.layer');
const lights = $$('[data-light] .w');
const fills = $$('[data-fill] ol');
const steps = $$('.steps li');
const links = $$('aside a'), rail = $('.rail');
let reading = -1;
const targets = links.map(a => document.getElementById(a.hash.slice(1)));
const clamp = v => Math.max(0, Math.min(1, v));
let queued = false;
function onScroll() {
  queued = false;
  const y = scrollY, h = innerHeight;
  bar.classList.toggle('solid', y > 40);
  progress.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - h || 1))})`;
  if (panels.length) {
    let now = 0;
    panels.forEach((p, i) => { if (p.getBoundingClientRect().top < h * 0.5) now = i; });
    layers.forEach((l, i) => { l.classList.toggle('on', i === now); l.classList.toggle('past', i < now); });
  }
  if (lights.length) {
    const r = lights[0].closest('[data-light]').getBoundingClientRect();
    const n = Math.round(clamp((h * 0.85 - r.top) / (h * 0.5)) * lights.length);
    lights.forEach((w, i) => w.classList.toggle('lit', i < n));
  }
  fills.forEach(ol => {
    const r = ol.getBoundingClientRect();
    const k = clamp((h * 0.82 - r.top) / (h * 0.42));
    ol.style.setProperty('--p', k);
    [...ol.children].forEach((li, i, all) => li.classList.toggle('lit', k >= i / (all.length - 1) - 0.01 && k > 0));
  });
  if (steps.length) {
    let best = null, dist = 1e9;
    steps.forEach(li => { const r = li.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - h * 0.55); if (d < dist) { dist = d; best = li; } });
    steps.forEach(li => li.classList.toggle('lit', li === best && dist < h * 0.3));
  }
  if (links.length) {
    let now = 0;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < h * 0.4) now = i; });
    links.forEach((a, i) => a.classList.toggle('now', i === now));
    if (rail) { rail.style.top = links[now].offsetTop + 'px'; rail.style.height = links[now].offsetHeight + 'px'; }
    const row = links[now].parentElement;      // on narrow screens the menu scrolls sideways
    if (now !== reading && row.scrollWidth > row.clientWidth) row.scrollTo({ left: links[now].offsetLeft - (row.clientWidth - links[now].offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    reading = now;
  }
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
onScroll();

/* ---- pointer light ---- */
$$('.glow').forEach(el => el.addEventListener('pointermove', e => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
}));

/* ---- moving network lines behind headline blocks ---- */
$$('canvas.mesh').forEach(canvas => {
  const g = canvas.getContext('2d');
  let w, h, dots = [], running = false, pointer = null;
  const size = () => {
    const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
    dots = Array.from({ length: Math.min(90, Math.round(w * h / 13000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  };
  const draw = () => {
    g.clearRect(0, 0, w, h);
    const all = pointer ? [...dots, pointer] : dots;
    dots.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; });
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 140) { g.strokeStyle = `rgba(242,141,12,${(1 - d / 140) * .32})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    g.fillStyle = '#f28d0c';
    dots.forEach(p => g.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4));
    if (running) requestAnimationFrame(draw);
  };
  size(); draw();
  addEventListener('resize', () => { size(); if (!running) draw(); });
  canvas.parentElement.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = canvas.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; go(); });
  canvas.parentElement.addEventListener('pointerleave', () => { pointer = null; go(); });
  let visible = false;
  const go = () => { const should = visible && pointer && !still; if (should && !running) { running = true; draw(); } else if (!should) running = false; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }).observe(canvas);
});

/* ---- captions: every film has them in English, Chinese and Spanish (film-<name>.<lang>.vtt beside it, made by
   tools/film_captions.py). The page's language comes first; a visitor's choice, or "off", is kept for every film. ---- */
const CAPTIONS = [['en', 'English'], ['zh', '中文'], ['es', 'Español']];
let cc = (() => { try { return localStorage.getItem('mv-cc'); } catch (e) { return null; } })() || document.documentElement.lang.slice(0, 2);
const showCaptions = v => { for (const t of v.textTracks) t.mode = t.language === cc ? 'showing' : 'disabled'; };
const caption = (v, film) => {
  $$('track', v).forEach(t => t.remove());
  v.removeEventListener('loadedmetadata', v.joinCaptions);   // one that an earlier film left waiting
  clearTimeout(v.joinTimer);
  v.dataset.ccReady = '';
  const m = (film || '').match(/^(.*film-[a-z-]+)\.mp4(\?v=\w+)?$/);
  if (!m) return;
  // The tracks join only once the film's metadata is in. A <track src> that is there when the source is set goes to the
  // phone's media framework together with the film (as out-of-band tracks of the asset it opens, and the framework reads the
  // caption files itself before it reports "ready"). The only things that played on the phones that refused the films were
  // the same file opened on its own in a tab and clips without captions: neither has a <track>.
  v.joinCaptions = () => {
    $$('track', v).forEach(t => t.remove());
    for (const [code, name] of CAPTIONS) {
      const t = document.createElement('track');
      t.kind = 'captions'; t.srclang = code; t.label = name; t.src = `${m[1]}.${code}.vtt${m[2] || ''}`;
      v.append(t);
    }
    // the browser picks a track of its own once the film loads (its own language, say); the visitor's choice wins
    showCaptions(v);
    v.joinTimer = setTimeout(() => { showCaptions(v); v.dataset.ccReady = '1'; }, 50);
  };
  if (v.readyState > 0) v.joinCaptions(); else v.addEventListener('loadedmetadata', v.joinCaptions, { once: true });
};
const ccButtons = () => $$('[data-cc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cc === cc)));
const chooseCaptions = code => {
  cc = code; try { localStorage.setItem('mv-cc', code); } catch (e) {}
  $$('video').forEach(v => v.textTracks.length && showCaptions(v));
  ccButtons();
};
$$('[data-cc]').forEach(b => b.addEventListener('click', () => chooseCaptions(b.dataset.cc)));
ccButtons();
// the muted films that run on the pages carry them too, so they can be followed without sound
$$('.reel video').forEach(v => caption(v, v.getAttribute('src')));

/* ---- video theater ---- */
const theater = $('.theater');
const screen = $('video', theater);
/* A phone can fail to start a film: the player says "not supported" before it has read a byte (ready 0, network 3, code 4),
   although the same file plays when it is opened by itself in a tab. Every failure is written down (code, message, ready
   and network state) the moment it happens, because starting the film again wipes video.error.
   The captions join the film only after its metadata is in (see caption() above).
   On a phone (touch screen) every other video on the page is unloaded before the film starts, and the film starts a
   moment later: a paused video still holds its decoder, and the phone hands a decoder back only after a short while.
   What follows each failure:
     1st  the same again after another pause, from where the film stopped;
     2nd  the button's data-alt film (a more conservative copy of it), if it has one;
     3rd  the page reads the whole file itself, with one ordinary request, and gives the player that copy (a blob: address
          in a <source type="video/mp4">), so the player's own network loader, which is what refuses, takes no part; a
          progress line shows meanwhile;
     then the visitor is told, with the file to open by itself, the codes, and what the file's server answers to a byte
     range, so a screenshot says what happened.
   A link with ?player-debug in it keeps a line on the film after it has started, saying which try worked. */
const note = document.createElement('p');
note.className = 'theater-note'; note.hidden = true; note.setAttribute('role', 'status'); theater.append(note);
const debug = /[?&]player-debug\b/.test(location.search);
let current = '', alt = '', failed = [], playFail = '', copyFail = '', probed = '', how = '', stage = 0, blobUrl = '', job = 0, abort = null;
const phone = matchMedia('(pointer: coarse)').matches, settle = 400;
const after = fn => phone ? setTimeout(fn, settle) : fn();   // timers keep the tap's right to play for a second (WebKit)
const fresh = url => `${url}${url.includes('?') ? '&' : '?'}r=${Date.now()}`;
const unload = () => $$('video').forEach(v => {
  // only videos that hold something: calling load() on a preload="none" one would make it fetch itself in full when its address comes back
  if (v === screen || !v.getAttribute('src') || !v.readyState) return;
  v.dataset.src = v.getAttribute('src'); v.pause(); $$('track', v).forEach(t => t.remove()); v.removeAttribute('src'); v.load();
});
const reload = () => $$('video[data-src]').forEach(v => { caption(v, v.dataset.src); v.src = v.dataset.src; v.removeAttribute('data-src'); });   // caption(): the tracks join again once the film's metadata is in
const dropCopy = () => { job++; if (abort) abort.abort(); abort = null; if (blobUrl) URL.revokeObjectURL(blobUrl); blobUrl = ''; };   // job: a read that was left behind must not start anything
const start = (url, at = 0, asSource = false) => {
  $$('source', screen).forEach(x => x.remove());
  if (asSource) {
    screen.removeAttribute('src');
    const x = document.createElement('source');
    x.type = 'video/mp4'; x.src = url;
    x.addEventListener('error', () => screen.dispatchEvent(new Event('error')));   // a source that fails says so on itself, not on the video
    screen.append(x); screen.load();
  } else screen.src = url;
  if (at) screen.addEventListener('loadedmetadata', () => { screen.currentTime = at; }, { once: true });
  const p = screen.play();
  // a copy read in the background starts after the tap that opened the film has expired: the player's own play button takes over then
  if (p) p.catch(e => { if (e.name !== 'AbortError' && !(asSource && e.name === 'NotAllowedError')) playFail = `${e.name}: ${e.message}`; });
};
const copy = async (url, at) => {
  const mine = ++job;
  abort = new AbortController();
  screen.removeAttribute('src'); screen.load();
  note.hidden = false; note.textContent = `${L('Loading the film…')} 0%`; note.setAttribute('aria-busy', 'true');
  let shown = '';
  const progress = text => { if (text !== shown && mine === job) note.textContent = shown = text; };
  try {
    const res = await fetch(url, { signal: abort.signal });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !/^video\/|octet-stream/.test(type)) throw new Error(`HTTP ${res.status} ${type}`);   // a log-in page of a hotel Wi-Fi is not a film
    const total = +res.headers.get('content-length') || 0, parts = [];
    let got = 0;
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (mine !== job) { reader.cancel(); return; }
        if (done) break;
        parts.push(value); got += value.length;
        progress(`${L('Loading the film…')} ${total ? `${Math.floor(got / total * 100)}%` : `${(got / 1048576).toFixed(1)} MB`}`);
      }
    } else parts.push(await res.blob());
    if (mine !== job) return;
    blobUrl = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }));
    note.hidden = true; note.removeAttribute('aria-busy');
    how = 'copy';
    start(blobUrl, at, true);
  } catch (e) {
    if (mine !== job) return;
    copyFail = `copy: ${e.name}: ${e.message}`;
    tell();
  }
};
// what the file's server says to the byte range a phone's player asks for first
const probe = async url => {
  try {
    const r = await fetch(url, { headers: { Range: 'bytes=0-1' } }), h = n => r.headers.get(n) || '-';
    return `server: ${r.status} ${h('content-type')} ${h('content-range')} enc ${h('content-encoding')} etag ${h('etag')}`;
  } catch (e) { return `server: ${e.name}`; }
};
const tell = () => {
  note.removeAttribute('aria-busy');
  const link = document.createElement('a');
  link.href = current; link.target = '_blank'; link.rel = 'noopener'; link.textContent = L('Open the film file');
  const why = document.createElement('small');
  why.style.cssText = 'display:block;margin-top:.5rem;opacity:.6;font-size:.72rem;line-height:1.4';
  const lines = () => [...failed, playFail && `play(): ${playFail}`, copyFail, probed, `mp4 ${screen.canPlayType('video/mp4; codecs="avc1.64001f, mp4a.40.2"') || 'no'}`].filter(Boolean).join(' | ');
  why.textContent = lines();
  note.replaceChildren(`${L('This film could not be loaded.')} `, link, why);
  note.hidden = false;
  if (!probed) probe(current).then(r => { probed = r; if (!note.hidden) why.textContent = lines(); });
};
screen.addEventListener('error', () => {
  if (!theater.open || !current) return;
  const e = screen.error, at = screen.currentTime, ofCopy = !!blobUrl && how === 'copy';
  failed.push(`${failed.length + 1}${ofCopy ? ' (copy)' : ''}: code ${e ? e.code : 'none'}${e && e.message ? ` "${e.message}"` : ''}, ready ${screen.readyState}, net ${screen.networkState}, at ${at.toFixed(1)}s, ` +
    `${$$('video').filter(v => v !== screen && v.readyState > 0).length} other videos loaded`);
  // the copy is a whole download: only worth it for a browser that can play this kind of file at all
  const stages = [
    () => { const mine = job; how = 'second try'; unload(); after(() => { if (mine === job && theater.open) start(fresh(current), at); }); },
    alt && (() => { const mine = job; how = 'other file'; after(() => { if (mine === job && theater.open) start(fresh(alt), at); }); }),
    screen.canPlayType('video/mp4') && (() => copy(current, at)),
  ].filter(Boolean);
  const next = ofCopy ? null : stages[stage++];
  if (next) next(); else tell();
});
if (debug) screen.addEventListener('playing', () => {
  if (!theater.open || !current || screen.dataset.shown === current + how) return;
  screen.dataset.shown = current + how;
  note.textContent = `ok: ${how} · tracks ${screen.textTracks.length}${failed.length ? ` · ${failed.join(' | ')}` : ''}${playFail ? ` · play(): ${playFail}` : ''}`;
  note.hidden = false;
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-film]');
  if (!b) return;
  theater.setAttribute('aria-label', b.dataset.title || L('Video'));
  dropCopy(); current = b.dataset.film; alt = b.dataset.alt || ''; failed = []; playFail = ''; copyFail = ''; probed = ''; stage = 0; how = 'first try'; screen.dataset.shown = ''; note.hidden = true; note.removeAttribute('aria-busy');
  if (screen.readyState > 0 || screen.getAttribute('src')) { screen.pause(); $$('source', screen).forEach(x => x.remove()); screen.removeAttribute('src'); screen.load(); }
  caption(screen, current);
  $$('video').forEach(v => v !== screen && v.pause());
  theater.showModal();
  const mine = job;
  if (phone) unload();                  // before the film asks the phone for a decoder of its own
  after(() => { if (mine === job && theater.open) start(current); });   // only now: the film starts loading in a player that is on screen
});
// a choice made in the player's own captions menu counts too
screen.textTracks.addEventListener('change', () => {
  if (!screen.textTracks.length || !theater.open || screen.dataset.ccReady !== '1') return;
  const on = [...screen.textTracks].find(t => t.mode === 'showing');
  const code = on ? on.language : 'off';
  if (code !== cc) chooseCaptions(code);
});
const shut = () => theater.close();
$('.theater-close').addEventListener('click', shut);
theater.addEventListener('click', e => { if (e.target === theater) shut(); });
theater.addEventListener('close', () => {
  if (theater.open) return;             // close fires as a task of its own: a film opened since then must not be cut off by it
  screen.pause(); $$('track', screen).forEach(t => t.remove()); screen.removeAttribute('src'); screen.load();
  $$('source', screen).forEach(x => x.remove());
  dropCopy(); note.hidden = true;
  reload();
  $$('video[data-loop], .slide.on').forEach(v => { const r = v.getBoundingClientRect(); if (!still && r.bottom > 0 && r.top < innerHeight) play(v); });
});

/* ---- edge-to-edge films: sound and true full screen ---- */
$$('.reel').forEach(reel => {
  const v = $('video', reel), sound = $('.sound', reel);
  sound.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; play(v); } sound.textContent = L(v.muted ? 'Sound on' : 'Sound off'); });
  $('.full', reel).addEventListener('click', () => { play(v); if (v.requestFullscreen) v.requestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
});

/* ---- quote form: with a form service (data-endpoint, build.py FORM) the request goes straight to sales and the visitor
   sees that it arrived; without one, or if sending fails, it writes an email in the visitor's own app ---- */
$$('form.ask').forEach(form => {
  const say = key => $(`[data-say="${key}"]`, form).textContent;
  const chinese = document.documentElement.lang.startsWith('zh');
  const after = name => /[?？]$/.test(name) ? (chinese ? '' : ' ') : chinese ? '：' : ': ';
  const request = () => $$('.field', form).map(field => {
    const name = $('span, legend', field).textContent.trim();
    const control = $('input, select, textarea', field);
    const value = field.tagName === 'FIELDSET' ? $$('input:checked', field).map(c => c.nextElementSibling.textContent.trim()).join(chinese ? '、' : ', ')
      : control.tagName === 'SELECT' ? control.value && control.selectedOptions[0].textContent.trim() : control.value.trim();
    return value && name + after(name) + value;
  }).filter(Boolean).join('\n');
  const note = $('.said', form), box = $('.fallback', form);
  const value = n => ($$('.field', form)[n].querySelector('input') || {}).value?.trim() || '';
  form.addEventListener('submit', async e => {
    e.preventDefault();
    form.dataset.mail = `mailto:${form.dataset.email}?subject=${encodeURIComponent(say('subject'))}&body=${encodeURIComponent(request())}`;
    // cancelable, so other code can take over without touching the rest
    if (!form.dispatchEvent(new CustomEvent('ask:send', { cancelable: true, detail: form.dataset.mail }))) return;
    if (form.dataset.endpoint) {
      if ($('.hp', form)?.checked) return;            // filled in by a robot
      const send = $('[type="submit"]', form);
      send.disabled = true; note.textContent = say('sending');
      try {
        const extra = JSON.parse(form.dataset.fields || '{}');
        const r = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...extra, subject: say('subject'), _subject: say('subject'), name: value(0), contact: value(1), message: request(), page: location.href }) });
        if (!r.ok) throw new Error(String(r.status));
        note.textContent = say('sent'); form.reset(); return;
      } catch {
        note.textContent = say('unsent');
      } finally { send.disabled = false; }
    } else note.textContent = say('opened');
    location.href = form.dataset.mail;
  });
  $('[data-copy]', form).addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const text = `${form.dataset.email}\n${say('subject')}\n\n${request()}`;
    const show = () => { box.hidden = false; box.value = text; box.select(); note.textContent = say('failed'); };
    if (!navigator.clipboard) return show();
    navigator.clipboard.writeText(text).then(() => { note.textContent = say('copied'); }, show);
  });
});

/* A browser may refuse or stop these films (opened in a background tab, low-power mode, app switching).
   Try again when the page comes back into view, and once on the visitor's first touch or click. */
const wake = () => {
  if (document.hidden || still || held || $('dialog[open]')) return;
  $$('video[data-loop]').forEach(v => { const r = v.getBoundingClientRect(); if (v.paused && r.height && r.bottom > 0 && r.top < innerHeight) play(v); });
  heroSync();
};
document.addEventListener('visibilitychange', wake);
addEventListener('pageshow', wake);
['pointerdown', 'touchend', 'keydown'].forEach(type => addEventListener(type, wake, { once: true, passive: true }));

// Jump straight to the section when arriving from a menu link on another page.
addEventListener('load', () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t) { t.classList.add('in'); t.scrollIntoView({ behavior: 'instant' }); } });
