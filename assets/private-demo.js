/* The private demo. It lies sealed in assets/private/demo.bin and is opened here, in the visitor's own browser. What the visitor
   types stays in this page: it goes into no address, no request, no storage and no log.

   The sealed file, written by tools/private_demo.mjs (numbers big endian):
     0   "MTPD"
     4   version of this layout
     5   how many passwords open it
     6   rounds of PBKDF2-SHA-256
     10  iv of the first part of the content; the last bit is the other way round for the second part
     22  length of the first part as it lies here
     26  for each password 76 bytes: salt (16), iv (12), and the data key (32, and 16 to check it) locked with the password
     ..  the first part of the content, which is small and shows something at once, then the rest: each of them gzip, locked with
         the data key (AES-256-GCM). Everything in front of them is checked together with each, so a file with a single wrong
         byte does not open. */
(function () {
  const VERSION = 2, ROUNDS = 600000, HEAD = 26, SLOT = 76, MAGIC = 'MTPD';
  const gcm = (iv, additionalData) => ({ name: 'AES-GCM', iv, additionalData });
  /** The iv of part 0 or 1: the same key must never lock two things with the same iv. */
  const ivOf = (iv, part) => { const own = Uint8Array.from(iv); own[11] ^= part; return own; };

  /** Capitals and spaces do not count, and full-width letters are the same as plain ones. */
  const normal = password => password.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

  /** The key that a password makes. */
  const keyFrom = async (password, salt, iterations) => {
    const typed = await crypto.subtle.importKey('raw', new TextEncoder().encode(normal(password)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, typed, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
  };

  /** The parts of a sealed file, or of its beginning: the passwords' part is enough to try one. */
  const parts = file => {
    if (String.fromCharCode(...file.subarray(0, 4)) !== MAGIC) throw new Error('not a sealed demo');
    if (file[4] !== VERSION) throw new Error(`sealed in version ${file[4]}, this is version ${VERSION}`);
    const view = new DataView(file.buffer, file.byteOffset, file.length), start = HEAD + SLOT * file[5];
    const rounds = file.length < HEAD ? 0 : view.getUint32(6), middle = rounds && start + view.getUint32(22);
    if (file.length < start || !file[5] || rounds < ROUNDS / 10 || rounds > ROUNDS * 10) throw new Error('damaged');   // the limits: a damaged number must not keep a phone busy for an hour
    const head = file.subarray(0, HEAD);
    const slots = Array.from({ length: file[5] }, (_, i) => file.subarray(HEAD + SLOT * i, HEAD + SLOT * (i + 1)))
      .map(s => ({ salt: s.subarray(0, 16), lock: gcm(s.subarray(16, 28), head), key: s.subarray(28) }));
    const part = (n, from, to) => ({ lock: gcm(ivOf(head.subarray(10, 22), n), file.subarray(0, start)), locked: file.subarray(from, to) });
    return { rounds, slots, middle, content: [part(0, start, middle), part(1, middle)] };
  };

  /** The data key, or null if the password is none of those the file was sealed with. */
  const unlock = async (file, password) => {
    const { rounds, slots } = parts(file);
    if (!normal(password)) return null;
    const keys = await Promise.all(slots.map(async s =>
      crypto.subtle.unwrapKey('raw', s.key, await keyFrom(password, s.salt, rounds), s.lock, 'AES-GCM', false, ['decrypt'])
        .catch(e => { if (e.name !== 'OperationError') throw e; return null; })));   // OperationError: the key does not fit
    return keys.find(Boolean) || null;
  };

  /** One part of the content, as bytes: 0 is the first, 1 the rest. */
  const unseal = async (file, key, part) => {
    const { lock, locked } = parts(file).content[part], packed = await crypto.subtle.decrypt(lock, key, locked);
    return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  };

  const Sealed = { VERSION, ROUNDS, HEAD, SLOT, MAGIC, gcm, ivOf, normal, keyFrom, parts, unlock, unseal };
  if (typeof module !== 'undefined' && module.exports) { module.exports = Sealed; return; }

  /* ---- the page ----
     The door is a page of its own (private-demo.html), or it lies in a <template> and opens above the page that has the button. */
  const root = document.documentElement, body = document.body, page = document.querySelector('.mode'), buttons = [...document.querySelectorAll('[data-demo]')];
  const mode = page || document.getElementById('door').content.firstElementChild.cloneNode(true), $ = s => mode.querySelector(s);
  const gate = $('.gate'), form = $('form'), field = $('input'), eye = $('.eye'), line = $('.beam'), out = $('.out'), again = $('.again'), corners = [...mode.querySelectorAll('.corner')];
  const doing = $('.doing'), alert = $('[role="alert"]'), heard = $('[role="status"]'), size = +mode.dataset.size, say = key => $(`[data-say="${key}"]`).textContent;
  // On a phone or a tablet, even one with a mouse, the focus would bring up the keyboard, and the browser lays a button of its own over a full screen.
  const tablet = /Android/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)), computer = !tablet && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = () => root.classList.contains('still');                         // little motion: the system says so, or the site's own Pause (site.js)
  const ease = 'cubic-bezier(.2,.75,.2,1)', pause = ms => new Promise(done => setTimeout(done, ms));
  const ENOUGH = HEAD + SLOT * 255, SILENCE = 20000;                           // bytes that hold all passwords; ms without a new piece of the file
  const SIGN = 12, PATIENCE = 30;                                              // seconds: for the demo's first sign, and from the whole file until it runs
  const PASS = 550;                                                            // ms in which the light runs along the line once; the demo goes on with it
  const exit = out.lastElementChild, EXIT = exit.textContent;                  // the word on the way out: the page's own, or that of the language chosen in the demo
  let busy = 0, file = null, fresh = false, key = null, frame = null, from = null, spot = 0, light = null, waits = 0, open = false, leaving = null, wide = null, turn = 0;

  const is = name => mode.classList.contains(name);
  /** How the door stands now; what the names mean is said in style.css. */
  const be = (...now) => {
    for (const name of ['opens', 'checks', 'going', 'says', 'on', 'runs', 'closes', 'leaves', 'knows']) mode.classList.toggle(name, now.includes(name));
    gate.inert = is('going') || is('closes');                                  // nothing in it for the Tab key
  };
  /** What it does now: to be seen, and read out once. The share is for the eyes only. */
  const show = what => {
    const text = what && say(what);
    if (heard.textContent !== text) heard.textContent = text;
    doing.dataset.is = what; doing.textContent = what === 'ready' ? '' : text;
    alert.textContent = '';
    field.removeAttribute('aria-invalid');
    progress();
  };
  const progress = () => {
    const share = file ? file.share : 0;
    if (doing.dataset.is === 'load') doing.textContent = `${say('load')} ${Math.floor(share * 100)}%`;
    $('.begins .size').textContent = share < 1 ? `${(share * size / 1e6).toFixed(1)} / ${(size / 1e6).toFixed(1)} MB` : '';
  };
  const refuse = what => {
    show(''); alert.textContent = say(what);
    if (!calm()) alert.animate([{ opacity: 0, transform: 'translateY(-5px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: ease });
  };
  const reveal = on => {
    const { selectionStart, selectionEnd } = field;                            // some browsers put the caret to the front when the type changes
    field.autocomplete = on ? 'off' : 'one-time-code';                         // what can be read in a field some browsers write to the disk, unless it says off
    field.type = on ? 'text' : 'password'; eye.setAttribute('aria-pressed', on);
    if (document.activeElement === field) field.setSelectionRange(selectionStart, selectionEnd);
  };
  const rest = () => { (key ? again : computer && !never ? field : mode).focus({ preventScroll: true }); if (document.activeElement === field) field.select(); };

  /* ---- the file: one download for all tries. The passwords' part comes first in it, then what shows something at once ---- */
  const download = () => {
    const got = [], stop = new AbortController(), coming = { share: 0 };
    let length = 0, silent;
    const alive = () => { clearTimeout(silent); silent = setTimeout(() => stop.abort(), SILENCE); };
    const join = () => { const all = new Uint8Array(length); let at = 0; for (const x of got) { all.set(x, at); at += x.length; } return all; };
    const asked = [], when = enough => new Promise(done => asked.push({ enough, done }));     // settles with what is there as soon as it is enough
    coming.head = when(() => length >= ENOUGH);
    coming.first = coming.head.then(head => { const { middle } = parts(head); return length >= middle ? join() : when(() => length >= middle); });
    coming.all = (async () => {
      alive();
      const answer = await fetch(window.MV.base + mode.dataset.file, { signal: stop.signal, cache: fresh ? 'reload' : 'default' });
      if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
      const reader = answer.body.getReader();
      for (;;) {
        alive();
        const { done, value } = await reader.read();
        if (done) break;
        got.push(value); length += value.length;
        coming.share = Math.min(1, length / size);
        progress(); share(coming);
        for (const a of asked.splice(0)) if (a.enough()) a.done(join()); else asked.push(a);
      }
      coming.share = 1;
      progress();
      const all = join();
      for (const a of asked.splice(0)) a.done(all);
      return all;
    })().finally(() => clearTimeout(silent));
    for (const part of ['head', 'first']) { coming[part] = Promise.race([coming[part], coming.all]); coming[part].catch(() => {}); }
    coming.all.catch(forget);                                                  // the next try asks for it again
    return coming;
  };
  const forget = () => { file = null; fresh = true; };
  const near = () => { if (!never) file = file || download(); };
  /** What failed is said in words: the line, or a file that is not what it should be. Either way the next try loads it anew. */
  const loaded = async get => { try { return await get(); } catch (e) { forget(); throw Object.assign(e, { say: 'offline' }); } };
  const text = bytes => new TextDecoder().decode(bytes);

  /* ---- the door ---- */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const typed = field.value;
    if (leaving || (busy && busy === turn) || (is('opens') && !typed)) return;  // on the way out; one try at a time; the key that pressed the button may still be down
    const wrong = what => { refuse(what); field.setAttribute('aria-invalid', 'true'); field.focus(); field.select(); };
    if (!normal(typed)) return wrong('empty');
    const own = busy = ++turn;                                                 // a try that was given up does not keep the next one waiting
    near();
    const coming = file;
    be('checks'); pace(1); show('load');
    try {
      const head = await loaded(() => coming.head);
      if (own !== turn) return;
      show('unlock');
      const found = await loaded(() => unlock(head, typed));
      if (own !== turn) return;
      if (found) { key = found; field.value = ''; reveal(false); start(false); return; }
      be(); pace(SLOW); wrong('wrong');
      if (!calm()) line.animate([{ opacity: 1 }, { opacity: 0.08, offset: 0.18 }, { opacity: 0.7, offset: 0.42 }, { opacity: 0.15, offset: 0.58 }, { opacity: 1 }], 520);
    } catch (e) { if (own === turn) trouble(e); } finally { if (busy === own) busy = 0; }
  });
  again.addEventListener('click', () => start(false));
  eye.addEventListener('mousedown', e => e.preventDefault());                  // the field keeps the focus, and a phone its keyboard
  eye.addEventListener('click', () => reveal(field.type === 'password'));
  form.addEventListener('input', () => near());
  if (computer) mode.addEventListener('mousedown', e => { if (!e.target.closest('a,button,input')) e.preventDefault(); });      // a click beside the field leaves the focus in it

  /* ---- the demo: it begins with the line on which the field stood ---- */
  const SLOW = 0.16, pace = rate => { if (light) light.updatePlaybackRate(rate); };
  const tell = message => { if (frame) frame.contentWindow.postMessage(message, '*'); };
  const share = coming => tell({ demo: 'share', share: Math.min(0.999, coming.share), size });
  const painted = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));
  const windowNow = () => `${innerWidth} ${innerHeight}`;
  /** The whole screen, on a computer. Nothing waits for it: if it is refused, slow or left again, the demo fills the window. */
  const fill = () => {
    if (!computer || !mode.requestFullscreen || document.fullscreenElement) return;
    const before = windowNow(), asked = mode.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    wide = { before, asked: Promise.race([asked, pause(1500)]) };
  };
  /** Back from the whole screen, and until the window has its old size. */
  const unfill = async () => {
    if (!wide) return;
    const { before, asked } = wide;
    wide = null;
    await asked;                                                               // it may only just be on its way there
    if (!document.fullscreenElement) return;
    await Promise.race([document.exitFullscreen().catch(() => {}), pause(1500)]);
    for (const end = performance.now() + 1200; windowNow() !== before && performance.now() < end;) await painted();
  };
  /** So many seconds for the next sign of the demo, else it cannot run here. A page that nobody looks at does not draw, so that time does not count. */
  const expect = seconds => { clearInterval(waits); if (seconds) waits = setInterval(() => { if (!document.hidden && !(seconds -= 1)) trouble(new Error('no sign of the demo')); }, 1000); };

  /** The right password is known: the door closes to its line, and the demo goes on with it. `short`: not for the first time. */
  async function start(short) {
    if (leaving) return;
    const own = ++turn;
    if (page) enter();
    near();
    const coming = file;
    be('going', is('opens') ? 'opens' : ''); pace(1); show(''); heard.textContent = say('load');
    mode.focus({ preventScroll: true });                                       // not the field any more: a phone's keyboard goes, and Esc still leads out
    fill();
    try {
      await painted();                                                         // the answer to the key comes first: making the frame keeps the browser busy
      const first = await loaded(async () => text(await unseal(await coming.first, key, 0)));
      if (own !== turn) return;
      const { top, height } = line.getBoundingClientRect(), hash = new URLSearchParams({ lang: root.lang.startsWith('zh') ? 'zh' : 'en', parts: '', line: ((top + height / 2) / innerHeight).toFixed(4) });
      if (light) hash.set('since', Math.round(performance.timeOrigin + performance.now() - light.currentTime));
      if (short) hash.set('again', '');
      exit.textContent = EXIT; exit.removeAttribute('lang');
      const inside = frame = document.createElement('iframe'), address = URL.createObjectURL(new Blob([first], { type: 'text/html;charset=utf-8' }));
      const asks = new Promise(done => { inside.asks = done; });
      frame.title = $('h1').textContent;
      frame.src = `${address}#${hash}`;
      frame.addEventListener('load', () => URL.revokeObjectURL(address), { once: true });
      out.after(frame);                                                        // the way out comes first for the keyboard, too
      frame.focus({ preventScroll: true });
      expect(SIGN);
      const second = await loaded(async () => text(await unseal(await coming.all, key, 1)));
      if (second) await asks;
      if (own !== turn) return;
      if (second) tell({ demo: 'rest', html: second });
      expect(PATIENCE);
    } catch (e) { if (own === turn) trouble(e); }
  }
  addEventListener('message', e => {
    if (!frame || leaving || e.source !== frame.contentWindow || !e.data) return;
    const what = e.data.demo;
    if (what === 'waiting') { expect(0); if (file && file.share < 1) share(file); frame.asks(); requestAnimationFrame(() => { if (frame) mode.classList.add('says'); }); }      // its words stand where the door's were
    if (what === 'alive') be('going', 'says', 'on');                                   // its own line lies where the door's was
    if (what === 'opens') be('going', 'says', 'on', 'runs');
    if (what === 'language') { const zh = e.data.lang === 'zh'; exit.textContent = zh ? '退出' : 'Exit'; exit.lang = zh ? 'zh-Hans' : 'en'; }
    if (what === 'ready') {
      expect(0); be('on', 'runs'); show('ready'); setTimeout(() => { if (doing.dataset.is === 'ready') show(''); }, 4000);
      if (document.activeElement !== out) frame.contentWindow.focus();
    }
    if (what === 'failed') trouble(new Error('the demo cannot start here'));
  });
  /** It did not work: the door again, and in words what is wrong. Whoever has given the right password is not asked for it again. */
  const trouble = e => {
    if (!e.say) console.error(e);                                              // for whoever looks into it; it never holds what was typed
    turn++; expect(0);
    if (frame) { tell({ demo: 'end' }); frame.remove(); frame = null; }
    be(key ? 'knows' : ''); fit(); pace(SLOW);
    refuse(e.say || 'failed'); rest();
  };

  /* ---- above the page, and back to it ---- */
  const inDemo = () => !!(history.state && history.state.demo);
  const enter = () => {                                                        // so that Back leads out again, to an address that does not open it
    if (inDemo()) return;
    if (location.hash === '#demo') history.replaceState(null, '', location.pathname + location.search);
    history.pushState({ demo: true }, '', page ? '' : '#demo');
  };
  const behind = away => { for (const el of body.children) if (el !== mode && !el.contains(mode)) el.inert = away; };   // no Tab key into the page behind
  /** The marks at the corners of the window come from those of the button, and go back there. */
  const fly = home => {
    const r = from.getBoundingClientRect();
    if (calm() || !r.width) return;
    corners.forEach((c, i) => {
      const own = c.getBoundingClientRect(), x = i % 2 ? r.right - own.right : r.left - own.left, y = i < 2 ? r.top - own.top : r.bottom - own.bottom;
      const small = { transform: `translate(${x}px,${y}px) scale(${12 / own.width})`, transformOrigin: `${i % 2 * 100}% ${i < 2 ? 0 : 100}%` }, large = { transform: 'none', transformOrigin: small.transformOrigin };
      c.animate(home ? [large, small] : [small, large], { duration: home ? 300 : 620, easing: ease });
    });
  };
  /** The page behind sinks into the dark, or comes back. */
  const sink = back => {
    const main = document.getElementById('main'), away = { transform: calm() ? 'none' : 'scale(.955)', opacity: 0 }, here = { transform: 'none', opacity: 1 };
    main.style.transformOrigin = `50% ${scrollY + innerHeight / 2 - main.offsetTop}px`;
    const moves = main.animate(back ? [away, here] : [here, away], { duration: back ? 300 : 240, easing: ease });
    return Promise.race([moves.finished.catch(() => {}), pause(600)]).then(() => { main.style.transformOrigin = ''; });
  };
  const lit = () => { if (!light && !calm()) light = $('.beam b').animate([{ transform: 'translateX(50vw)' }, { transform: 'translateX(-50vw)' }], { duration: PASS, iterations: Infinity, direction: 'alternate', easing: 'cubic-bezier(.37,0,.63,1)' }); pace(SLOW); };
  /** How far the button lies below the window's upper edge, without what only moves it for a moment: it rises a little under the pointer. */
  const below = () => { let y = -scrollY; for (let el = from; el; el = el.offsetParent) y += el.offsetTop; return y; };
  /** The page lies as it did, with the button where it was, whatever another size of the window has moved in between. */
  const settle = () => {
    scrollBy({ top: below() - spot, behavior: 'instant' });
    if (Math.abs(below() - spot) > 1 || below() < -20 || below() > innerHeight - 20) from.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  /** Opens the door above the page; `button` is where the visitor comes back to; `wanted`: asked again when the way out before it has ended. */
  async function above(button, wanted = () => true) {
    if (leaving) await leaving;
    if (open || !wanted()) return;
    open = true; from = button; spot = below();
    window.MV.hold(true);                                                      // the films, see site.js
    root.style.setProperty('--bar-gone', `${innerWidth - root.clientWidth}px`); root.classList.add('demo-open');
    be('opens'); setTimeout(() => mode.classList.remove('opens'), 600);
    body.append(mode);
    behind(true); enter(); lit(); sink(false); fly(false);
    if (never) { refuse(never); rest(); } else if (key) start(true); else { show(''); near(); rest(); }
  }
  /** Out of the demo or of the door: what one sees closes to the line, the browser leaves the full screen, then the page comes back. */
  const leave = () => { leaving = leaving || (async () => {
    const own = frame, since = performance.now();
    turn++; expect(0); show(''); open = !!page;                                // whatever is still being unlocked or loaded ends here
    if (inDemo()) history.back();
    if (own || is('going')) be('closes');
    if (own) {
      tell({ demo: 'end' });
      const { top } = line.getBoundingClientRect(), shut = calm() ? [{ opacity: 1 }, { opacity: 0 }] : [{ clipPath: 'inset(0)' }, { clipPath: `inset(${top}px 0 ${innerHeight - top - 2}px)` }];
      await Promise.race([own.animate(shut, { duration: 200, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).finished.catch(() => {}), pause(400)]);
      own.remove(); frame = null;
    }
    await unfill();
    if (page) { be('knows'); fit(); pace(SLOW); rest(); return; }
    root.classList.remove('demo-open'); behind(false); settle(); fly(true);
    mode.classList.add('leaves');
    await sink(true);
    settle(); window.MV.hold(false); from.focus({ preventScroll: true });
    // a window that gets its old size only now moves the page once more, unless somebody has begun to use it
    const over = new AbortController(), { signal } = over;
    addEventListener('resize', settle, { signal }); setTimeout(() => over.abort(), 3000);
    for (const kind of ['wheel', 'pointerdown', 'touchstart', 'keydown']) addEventListener(kind, () => over.abort(), { signal, capture: true, passive: true });
    await pause(600 - (performance.now() - since));                            // the second click of a double click still meets the way out, not what lies below it
    mode.remove(); be(); fit(); field.value = ''; reveal(false);
    if (light) { light.cancel(); light = null; }
  })().finally(() => { leaving = null; }); return leaving; };

  out.addEventListener('click', e => { if (page && !frame && !is('going')) return; e.preventDefault(); leave(); });      // the door of a page of its own: the link leads away
  mode.addEventListener('keydown', e => { if (frame) tell({ demo: 'skip' }); else if (e.key === 'Escape' && !page) leave(); });
  // Back leads out, Forward in again. On the door's own page an address of the demo without the demo (it was loaded anew) leads back to the door.
  addEventListener('popstate', () => {
    const asks = () => inDemo() || (!page && location.hash === '#demo'), wanted = asks();
    if (page) { if (!wanted && (frame || is('going'))) leave(); if (wanted && !frame) history.back(); } else if (wanted !== open) { if (wanted) above(from || buttons[0], asks); else leave(); }
  });
  addEventListener('pageshow', () => { if (page && inDemo() && !frame) history.back(); if (frame) frame.focus(); });
  addEventListener('pagehide', () => { field.value = ''; reveal(false); });     // a page that is kept for the Back button keeps nothing typed
  /** A phone's keyboard takes a part of the window: the door stands in what is left, and its line stays there until the demo has it. */
  const fit = () => {
    if (is('going')) return;
    const { height, offsetTop, scale } = visualViewport, less = scale === 1 && height < innerHeight - 80;
    gate.style.height = less ? `${height}px` : ''; gate.style.top = less ? `${offsetTop}px` : '';
  };
  for (const kind of ['resize', 'scroll']) visualViewport.addEventListener(kind, fit);

  const never = window.isSecureContext === false ? 'https' : !(window.crypto && crypto.subtle && window.DecompressionStream) ? 'old' : '';
  // Without https no browser opens the file. The website answers there too, so whoever came without it goes on there; an address in the house (a number or a port) does not.
  const safe = never === 'https' && location.protocol === 'http:' && !location.port && /[a-z]$/i.test(location.hostname) ? `https:${location.href.split('#')[0].slice(5)}` : '';
  if (safe && (page || location.hash === '#demo')) { location.replace(safe + location.hash); return; }
  if (never) mode.classList.add('never');                                      // no field that nobody could use
  else for (const el of form.querySelectorAll('[disabled]')) el.disabled = false;
  if (page) { open = true; behind(true); lit(); if (never) refuse(never); else if (computer) rest(); }
  else for (const [name, value] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', $('h1').textContent]]) mode.setAttribute(name, value);

  /* ---- the button. It is a link to the door's own page; from here on the door opens above the page. The file comes when the pointer or the focus reaches it ---- */
  for (const a of buttons) {
    if (!safe) a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') near(); });      // a finger that only scrolls costs nobody the file
    if (!safe) a.addEventListener('focus', near, { once: true });
    a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (safe) location.href = `${safe}#demo`; else above(a); });      // those keys: a tab of its own, the link does it
  }
  if (!page && (inDemo() || location.hash === '#demo')) { buttons[0].scrollIntoView({ block: 'center', behavior: 'instant' }); above(buttons[0]); }
})();
