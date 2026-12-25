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
  // a swipe changes the chapter; a thumb that scrolls and drifts to the side does not, nor do two
  // fingers that enlarge the page or one that moves about on the enlarged page
  let x0 = null, y0 = 0;
  hero.addEventListener('touchstart', e => { x0 = e.touches.length > 1 || window.visualViewport?.scale > 1.1 ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });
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

/* ---- the films and their languages. build.py lists every film of the page in the languages it was made in (window.MV.films):
   { en: { src, said }, zh: ..., es: ... }; said: when its sentences begin and end, [from, to, from, to, ...] in seconds. ---- */
const films = window.MV.films || [], here = window.MV.lang;
const version = src => {
  for (const film of films) for (const code in film) if (film[code].src === src) return { film, code };
  return { film: { [here]: { src, said: [] } }, code: here };
};
const kept = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };
const keep = (key, value) => { try { if (value) localStorage.setItem(key, value); else localStorage.removeItem(key); } catch (e) {} };
const theater = $('.theater'), screen = $('video', theater);

/* ---- captions: every film has them in English, Chinese and Spanish (film-<name>.<lang>.vtt beside it, made by
   tools/film_captions.py). They are shown in the language that is spoken in the film. A visitor who turns them off has them off in
   every film; in the film that is open the browser's own captions menu can say otherwise, for this film only. ---- */
const CAPTIONS = [['en', 'English'], ['zh', '中文'], ['es', 'Español']];
let captions = kept('mv-cc') !== 'off', captionsHere = captions;       // an older version of the site kept a language there: that is not "off"
const showCaptions = v => {
  const on = v === screen ? captionsHere : captions;
  for (const t of v.textTracks) t.mode = on && t.language === v.dataset.spoken ? 'showing' : 'disabled';
};
const caption = (v, film) => {
  $$('track', v).forEach(t => t.remove());
  v.removeEventListener('loadedmetadata', v.joinCaptions);   // one that an earlier film left waiting
  clearTimeout(v.joinTimer);
  v.dataset.ccReady = '';
  v.dataset.spoken = version(film).code;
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
    // the browser picks a track of its own once the film loads (its own language, say); what we show wins
    showCaptions(v);
    v.joinTimer = setTimeout(() => { showCaptions(v); v.dataset.ccReady = '1'; }, 50);
  };
  if (v.readyState > 0) v.joinCaptions(); else v.addEventListener('loadedmetadata', v.joinCaptions, { once: true });
};
const captionsButton = () => $$('[data-captions]').forEach(b => b.setAttribute('aria-pressed', String(captionsHere)));
$$('[data-captions]').forEach(b => b.addEventListener('click', () => {
  captions = captionsHere = !captionsHere;
  keep('mv-cc', captions ? '' : 'off');
  $$('video').forEach(v => v.textTracks.length && showCaptions(v));
  captionsButton();
}));
// the muted films that run on the pages carry them too, so they can be followed without sound
$$('.reel video').forEach(v => caption(v, v.getAttribute('src')));

/* ---- video theater ---- */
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
   A film in another language is another file: it goes the same way in the same player, from the first try on.
   A link with ?player-debug in it keeps a line on the film after it has started, saying which try worked. */
const note = document.createElement('p');
note.className = 'theater-note'; note.hidden = true; note.setAttribute('role', 'status'); theater.append(note);
const debug = /[?&]player-debug\b/.test(location.search);
let film = {}, spoken = '', wanted = kept(`mv-film-${here}`);      // wanted: the language chosen before, on a page in this language
let asked = {}, from = null, going = false;                        // from: where the film was, until the next file is there; going: it plays (or is to)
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
const later = url => { const mine = job; after(() => { if (mine === job && theater.open) start(url); }); };
const empty = () => { screen.pause(); $$('track, source', screen).forEach(x => x.remove()); screen.removeAttribute('src'); screen.load(); };
// what the film does and where, before its file is given up; while there is no film yet, what was to happen still counts
const hold = () => {
  if (!screen.readyState) return;
  going = !screen.paused || screen.ended;
  from = from || { said: film[spoken].said, at: screen.ended ? 0 : screen.currentTime, whole: screen.duration };
  screen.defaultPlaybackRate = screen.playbackRate;          // every file begins with the default one
};
/* Where the next file goes on. The same film goes on where it was. In another language a film that plays begins the sentence it was in
   once more: whoever asks for another language wants to understand it, and nobody hears half a word (a sentence is 10 s long at most).
   Between two sentences, and when the film is paused, it is the same moment: the same share of the pause or of the sentence, so the same
   picture. Without the times of the sentences it is the same share of the whole length. NaN: the length has to be known first. */
const place = () => {
  if (!from || !from.at) return 0;
  const said = film[spoken].said, known = said.length === from.said.length;
  if (said === from.said) return from.at;
  const a = [0, ...(known ? from.said : []), from.whole], b = [0, ...(known ? said : []), screen.duration];
  let i = a.length - 2;
  while (a[i] > from.at) i--;
  if (going && i % 2) return b[i];
  return b[i] + (b[i + 1] - b[i]) * (from.at - a[i]) / (a[i + 1] - a[i]);
};
const start = (url, asSource = false) => {
  $$('source', screen).forEach(x => x.remove());
  screen.preload = going ? 'none' : 'auto';                  // a film that stays paused has to show its picture without play()
  if (asSource) {
    screen.removeAttribute('src');
    const x = document.createElement('source');
    x.type = 'video/mp4'; x.src = url;
    x.addEventListener('error', () => { if (x.isConnected) screen.dispatchEvent(new Event('error')); });   // a source that fails says so on itself, not on the video
    screen.append(x); screen.load();
  } else screen.src = url;
  const at = place();
  if (at) screen.currentTime = at;                           // it opens there, instead of showing its first picture before
  if (!going) return;
  const p = screen.play();
  // a copy read in the background starts after the tap that opened the film has expired: the player's own play button takes over then
  if (p) p.catch(e => { if (e.name !== 'AbortError' && !(asSource && e.name === 'NotAllowedError')) playFail = `${e.name}: ${e.message}`; });
};
screen.addEventListener('loadedmetadata', () => {
  const at = place();
  from = null;
  if (Math.abs(screen.currentTime - at) > .1) screen.currentTime = at;     // it did not open there: the length was needed, or this browser cannot
});
const copy = async url => {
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
    start(blobUrl, true);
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
  const url = current;
  if (!probed) probe(url).then(r => { if (url !== current) return; probed = r; if (!note.hidden) why.textContent = lines(); });
};
// On its way down, because Chrome pauses a film that fails before it tells the listeners on the film; a caption file that fails passes here too.
screen.addEventListener('error', e => { if (e.target === screen && theater.open && current) hold(); }, true);
screen.addEventListener('error', () => {
  if (!theater.open || !current) return;
  const e = screen.error, ofCopy = !!blobUrl && how === 'copy';
  failed.push(`${failed.length + 1}${ofCopy ? ' (copy)' : ''}: code ${e ? e.code : 'none'}${e && e.message ? ` "${e.message}"` : ''}, ready ${screen.readyState}, net ${screen.networkState}, at ${screen.currentTime.toFixed(1)}s, ` +
    `${$$('video').filter(v => v !== screen && v.readyState > 0).length} other videos loaded`);
  // the copy is a whole download: only worth it for a browser that can play this kind of file at all
  const stages = [
    () => { how = 'second try'; unload(); later(fresh(current)); },
    alt && (() => { how = 'other file'; later(fresh(alt)); }),
    screen.canPlayType('video/mp4') && (() => copy(current)),
  ].filter(Boolean);
  const next = ofCopy ? null : stages[stage++];
  if (next) next(); else tell();
});
if (debug) screen.addEventListener('playing', () => {
  if (!theater.open || !current || screen.dataset.shown === current + how) return;
  screen.dataset.shown = current + how;
  note.textContent = `ok: ${how} · ${spoken} · tracks ${screen.textTracks.length}${failed.length ? ` · ${failed.join(' | ')}` : ''}${playFail ? ` · play(): ${playFail}` : ''}`;
  note.hidden = false;
});
// the film in the language that is set, from the first try on: when it is opened, and when the visitor chooses another language
const begin = () => {
  dropCopy(); current = film[spoken].src; alt = asked.film === current && asked.alt || ''; failed = []; playFail = ''; copyFail = ''; probed = ''; stage = 0; how = 'first try'; screen.dataset.shown = ''; note.hidden = true; note.removeAttribute('aria-busy');
  if (screen.networkState) empty();
  caption(screen, current);
  $$('[data-speak]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.speak === spoken));
    b.hidden = !film[b.dataset.speak]; b.parentElement.hidden = Object.keys(film).length < 2;   // only what there is to choose
  });
  captionsButton();
  $$('video').forEach(v => v !== screen && v.pause());
  if (!theater.open) theater.showModal();
  if (phone) unload();                  // before the film asks the phone for a decoder of its own
  later(current);                       // only now: the film starts loading in a player that is on screen
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-film]');
  if (!b) return;
  theater.setAttribute('aria-label', b.dataset.title || L('Video'));
  asked = b.dataset;
  const own = version(asked.film);
  film = own.film; spoken = film[wanted] ? wanted : own.code;
  from = null; going = true; captionsHere = captions; screen.defaultPlaybackRate = 1;
  begin();
});
$$('[data-speak]').forEach(b => b.addEventListener('click', () => {
  wanted = b.dataset.speak; keep(`mv-film-${here}`, wanted);
  if (wanted === spoken) return;
  if (!screen.error) hold();             // where a film has failed is known already
  spoken = wanted;
  begin();
}));
// Back and Forward can show a page as it was left: what the visitor chose on another page since then counts here, too
addEventListener('pageshow', e => {
  if (!e.persisted) return;
  wanted = kept(`mv-film-${here}`) || wanted; captions = captionsHere = kept('mv-cc') !== 'off';
  $$('video').forEach(v => v.textTracks.length && showCaptions(v));
  captionsButton();
});
// a choice made in the player's own captions menu is about this film: the switch shows it, and it is not kept
screen.textTracks.addEventListener('change', () => {
  if (!screen.textTracks.length || !theater.open || screen.dataset.ccReady !== '1') return;
  captionsHere = [...screen.textTracks].some(t => t.mode === 'showing');
  captionsButton();
});
const shut = () => theater.close();
$('.theater-close').addEventListener('click', shut);
theater.addEventListener('click', e => { if (e.target === theater) shut(); });
theater.addEventListener('close', () => {
  if (theater.open) return;             // close fires as a task of its own: a film opened since then must not be cut off by it
  empty(); dropCopy(); note.hidden = true;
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
