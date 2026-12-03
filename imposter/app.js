/* Ordbluff UI. Screens: setup -> reveal -> discuss -> result, plus bottom sheets. Rules live in game.js. */
{
'use strict';
const E = window.OrdbluffEngine;
const STORE = 'ordbluff:v2';
const app = document.getElementById('app');
const RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

const T = {
  sv: {
    players: 'Spelare', player: 'Spelare', categories: 'Kategorier', imposters: 'Imposters',
    hint: 'Impostern får', similar: 'Liknande ord', niche: 'Nischad', exSimilar: ['Batman', 'Superman'], exNiche: ['Batman', 'Clown'],
    time: 'Tidsgräns', min: '{n} min', start: 'Starta spelet', nPlayers: '{n} spelare', xOfY: '{n} av {m}',
    pickOne: 'Välj minst en', loading: 'Laddar …', loadFail: 'Kunde inte ladda orden',
    pickCats: 'Välj kategorier', all: 'Alla', none: 'Inga', done: 'Klar',
    hold: 'Håll för att visa', youImp: 'Du är impostern', next: 'Nästa spelare', go: 'Starta rundan',
    starts: 'Spelare {n} börjar', reveal: 'Visa impostern', sure: 'Säker? Tryck igen',
    impWas: 'Impostern var', impWere: 'Imposters var', and: 'och', word: 'Ordet', clue: 'Ledtråd',
    again: 'Ny runda', menu: 'Meny', quit: 'Avsluta?',
    rulesTitle: 'Så spelar ni', rules: ['Alla får samma hemliga ord, utom impostern.', 'Säg ett ord var som passar ordet.', 'Rösta på vem ni tror är impostern.', 'Åker impostern fast får hen gissa ordet.'],
    settings: 'Inställningar', language: 'Språk', help: 'Regler'
  },
  en: {
    players: 'Players', player: 'Player', categories: 'Categories', imposters: 'Imposters',
    hint: 'Imposter gets', similar: 'Similar word', niche: 'Niche', exSimilar: ['Batman', 'Superman'], exNiche: ['Batman', 'Clown'],
    time: 'Time limit', min: '{n} min', start: 'Start game', nPlayers: '{n} players', xOfY: '{n} of {m}',
    pickOne: 'Pick at least one', loading: 'Loading …', loadFail: 'Couldn’t load the words',
    pickCats: 'Pick categories', all: 'All', none: 'None', done: 'Done',
    hold: 'Hold to reveal', youImp: 'You’re the imposter', next: 'Next player', go: 'Start the round',
    starts: 'Player {n} starts', reveal: 'Reveal the imposter', sure: 'Sure? Tap again',
    impWas: 'The imposter was', impWere: 'The imposters were', and: 'and', word: 'Word', clue: 'Clue',
    again: 'New round', menu: 'Menu', quit: 'Quit?',
    rulesTitle: 'How to play', rules: ['Everyone gets the same secret word, except the imposter.', 'Say one word each that fits it.', 'Vote for who you think the imposter is.', 'If caught, the imposter gets one guess at the word.'],
    settings: 'Settings', language: 'Language', help: 'Rules'
  }
};

// A numbered evidence marker, and the height labels of the line-up wall.
const marker = (n, cls = '', h = 0, id = '') => `<span class="mk${cls ? ' ' + cls : ''}"${h ? ` style="--h:${h}px"` : ''}${id ? ` id="${id}"` : ''}>${n}</span>`;
// Marker height that fits n markers on one row of `avail` px (10px gaps), between lo and hi.
const markerSize = (n, avail, hi, lo = 26) => Math.max(lo, Math.min(hi, Math.floor((avail - (n - 1) * 10) / n / 0.86)));
const appWidth = () => { const cs = getComputedStyle(app); return app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); };
const ticks = () => `<span class="ticks" aria-hidden="true">${[190, 180, 170, 160, 150].map((v, i) => `<span style="top:${i * 20}%">${v}</span>`).join('')}</span>`;

const I = {
  help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M9 9.2a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.8v.6"/><circle cx="12" cy="18.2" r=".7" fill="currentColor"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  fp: '<svg class="fp" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M11 13a17 17 0 0 1 26 0"/><path d="M13.5 39C11.2 35.2 10 31 10 26.5a14 14 0 0 1 28 0v2"/><path d="M19 42c-2.2-4.2-3.3-8.6-3.3-13.3a8.3 8.3 0 0 1 16.6 0c0 3.9.6 7.6 2 11.2"/><path d="M24 28.5c0 5.2 1.4 9.8 4.2 14"/></svg>'
};

let DATA = null;
let S = null;
const UI = { armed: null, armT: 0, rollT: 0, sheet: null };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = () => T[S.settings.lang] || T.en;
const t = (k, v = {}) => String(L()[k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => esc(v[x]));
const catName = c => c.name[S.settings.lang] || c.name.en;

function defaults() {
  const lang = (navigator.language || '').toLowerCase().startsWith('sv') ? 'sv' : 'en';
  return {
    screen: 'setup',
    settings: { players: 4, imposters: 1, mode: 'similar', categories: null, timer: 0, lastTimer: 2, lang },
    history: { round: 0, last: {} }, used: [],
    round: null, seat: 1, seen: false, spun: 0, timer: null
  };
}
function load() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* private mode */ } }

/* ---------- springs (Apple's damping ratio + response) ---------- */
function spring(value, onUpdate, eps = 0.5) {
  let v = value, vel = 0, target = value, k = 0, c = 0, raf = 0, last = 0, done = null;
  const step = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (let i = 0; i < n; i++) { vel += (-k * (v - target) - c * vel) * h; v += vel * h; }
    if (Math.abs(v - target) < eps && Math.abs(vel) < eps * 10) {
      v = target; vel = 0; raf = 0; onUpdate(v);
      const d = done; done = null; if (d) d();
      return;
    }
    onUpdate(v); raf = requestAnimationFrame(step);
  };
  return {
    get value() { return v; },
    set(x) { cancelAnimationFrame(raf); raf = 0; v = target = x; vel = 0; onUpdate(v); },
    to(x, { response = 0.35, damping = 1, velocity } = {}, cb) {
      target = x; done = cb || null;
      if (velocity !== undefined) vel = velocity;
      const w = 2 * Math.PI / response; k = w * w; c = 2 * damping * w;
      if (RM.matches) { this.set(x); if (done) { const d = done; done = null; d(); } return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    },
    stop() { cancelAnimationFrame(raf); raf = 0; }
  };
}
const project = (velocity, rate = 0.998) => (velocity / 1000) * rate / (1 - rate);
const rubber = (x, dim, k = 0.55) => (x * dim * k) / (dim + k * Math.abs(x));

/* ---------- screens ---------- */
function topBar(withQuit) {
  const quit = !withQuit ? '<span></span>'
    : UI.armed === 'quit' ? `<button class="icon armed tap" data-act="quit">${t('quit')}</button>`
    : `<button class="icon tap" data-act="quit" aria-label="${t('quit')}">${I.x}</button>`;
  return `<header class="top"><span></span><div class="logo sm" data-fit="130">Ordbluff</div>${quit}</header>`;
}

function setupScreen() {
  const st = S.settings, n = st.players, maxImp = E.maxImposters(n);
  const chosen = st.categories || [];
  let catVal, warn = false;
  if (!DATA) catVal = t(S.loadError ? 'loadFail' : 'loading');
  else if (!chosen.length) { catVal = t('pickOne'); warn = true; }
  else if (chosen.length === DATA.categories.length) catVal = t('all');
  else catVal = t('xOfY', { n: chosen.length, m: DATA.categories.length });
  const h = markerSize(n, appWidth() - 56, 46);
  let lineup = '';
  for (let s = 1; s <= n; s++) lineup += marker(s, '', h);
  const ex = st.mode === 'niche' ? L().exNiche : L().exSimilar;
  return `<section class="screen">
    <header class="top">
      <button class="icon tap" data-act="sheet" data-v="rules" aria-label="${t('help')}">${I.help}</button>
      <div class="logo" data-fit="140">Ordbluff</div>
      <button class="icon tap" data-act="sheet" data-v="settings" aria-label="${t('settings')}">${I.sliders}</button>
    </header>
    <button class="band chart tap" data-act="sheet" data-v="players">
      ${ticks()}
      <span class="band-top">${t('nPlayers', { n })}${I.chev}</span>
      <span class="lineup">${lineup}</span>
    </button>
    <div class="panel">
      <button class="prow" data-act="sheet" data-v="categories"><span class="lab">${t('categories')}<span class="val${warn ? ' warn' : ''}">${esc(catVal)}</span>${I.chev}</span></button>
      <div class="prow inline"><span class="lab">${t('imposters')}</span>
        <div class="seg">${[1, 2].map(k => `<button data-act="imps" data-v="${k}" aria-pressed="${Math.min(st.imposters, maxImp) === k}" ${k > maxImp ? 'disabled' : ''}>${k}</button>`).join('')}</div>
      </div>
      <div class="prow"><span class="lab">${t('hint')}</span>
        <div class="seg">${E.MODES.map(m => `<button data-act="mode" data-v="${m}" aria-pressed="${st.mode === m}">${t(m)}</button>`).join('')}</div>
        <p class="ex">${esc(ex[0])} → <b>${esc(ex[1])}</b></p>
      </div>
      <div class="prow"><span class="lab">${t('time')}<button class="switch" role="switch" aria-checked="${st.timer > 0}" aria-label="${t('time')}" data-act="timer-toggle"></button></span>
        ${st.timer ? `<div class="seg">${[1, 2, 3, 5].map(m => `<button data-act="tmin" data-v="${m}" aria-pressed="${st.timer === m}">${t('min', { n: m })}</button>`).join('')}</div>` : ''}
      </div>
    </div>
    <div class="dock"><button class="btn tap" data-act="start" ${DATA && chosen.length ? '' : 'disabled'}>${t('start')}</button></div>
  </section>`;
}

function revealScreen() {
  const r = S.round, seat = S.seat, c = E.cardFor(r, seat);
  const band = `<div class="tagband"><span>${t('player')} ${seat}</span><span>${esc(c.category)}</span></div>`;
  const front = c.kind === 'imposter'
    ? `<div class="face front imp">${band}<div class="mid"><div class="tag">${t('youImp')}</div><div class="box"><span>${t('clue')}</span><div class="word" data-fit="110">${esc(c.hint)}</div></div></div></div>`
    : `<div class="face front">${band}<div class="mid"><div class="word" data-fit="125">${esc(c.word)}</div></div></div>`;
  return `<section class="screen">
    ${topBar(true)}
    <div class="stage"><div class="press" tabindex="0" role="button" aria-label="${t('player')} ${seat}. ${t('hold')}">
      <div class="card3d${RM.matches ? ' rm' : ''}">
        <div class="face cover chart">${ticks()}<div class="who">${t('player')} ${seat}</div>${marker(seat)}<div class="hold">${I.fp}<span>${t('hold')}</span></div></div>
        ${front}
      </div>
    </div></div>
    <div class="dock"><button class="btn ink tap" data-act="next" ${S.seen ? '' : 'disabled'}>${seat === r.players ? t('go') : t('next')}</button></div>
  </section>`;
}

const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function discussScreen() {
  const r = S.round, tm = S.timer;
  const timer = tm ? `<button class="timer tap ${tm.left <= 0 ? 'done' : ''}" id="timer" data-act="timer"><span id="ticon">${tm.running ? I.pause : I.play}</span><span id="tleft">${fmt(tm.left)}</span></button>` : '';
  return `<section class="screen" id="discuss">
    ${topBar(true)}
    <div class="stage"><div class="wall chart">${ticks()}${marker(r.starter, '', 0, 'dot')}</div></div>
    <h1 class="say">${t('starts', { n: r.starter })}</h1>
    ${timer}
    <div class="dock"><button class="btn alarm tap" data-act="reveal">${UI.armed === 'reveal' ? t('sure') : t('reveal')}</button></div>
  </section>`;
}

function resultScreen() {
  const r = S.round;
  const names = r.imposters.map(s => `${t('player')} ${s}`);
  const who = names.length > 1 ? names.slice(0, -1).join(', ') + ' ' + t('and') + ' ' + names[names.length - 1] : names[0];
  const clue = r.mode === 'niche' ? r.niche : r.similar;
  const h = markerSize(r.players, (appWidth() - 52) * 0.9, 64);
  let row = '';
  for (let s = 1; s <= r.players; s++) row += marker(s, r.imposters.includes(s) ? 'imp' : '', h);
  return `<section class="screen">
    ${topBar(false)}
    <div class="lineup-res chart">${ticks()}${row}</div>
    <div class="verdict"><p>${r.imposters.length > 1 ? t('impWere') : t('impWas')}</p><h1 data-fit="115">${who}</h1></div>
    <div class="tags"><div><span>${t('word')}</span><b data-fit="105">${esc(r.word)}</b></div><div><span>${t('clue')}</span><b data-fit="105">${esc(clue)}</b></div></div>
    <div class="dock"><button class="btn tap" data-act="again">${t('again')}</button><button class="btn plain tap" data-act="menu">${t('menu')}</button></div>
  </section>`;
}

const SCREENS = { setup: setupScreen, reveal: revealScreen, discuss: discussScreen, result: resultScreen };

function render() {
  if (S.screen !== 'setup' && !S.round) S.screen = 'setup';
  clearTimeout(UI.rollT);
  app.innerHTML = SCREENS[S.screen]();
  fit(app);
  if (S.screen === 'reveal') bindCard();
  if (S.screen === 'discuss') roll();
}

/* Words and clues stay on one line. Anybody has a width axis, so long words
   first get narrower letters, and only then a smaller size. Short words stay wide. */
function fit(root) {
  root.querySelectorAll('[data-fit]').forEach(el => {
    el.style.fontSize = '';
    el.classList.remove('wrap');
    let w = Number(el.dataset.fit) || 0;
    el.style.fontStretch = w ? w + '%' : '';
    while (w > 70 && el.scrollWidth > el.clientWidth + 1) { w -= 10; el.style.fontStretch = w + '%'; }
    let size = parseFloat(getComputedStyle(el).fontSize);
    for (let i = 0; i < 40 && el.scrollWidth > el.clientWidth + 1 && size > 12; i++) {
      size = Math.max(12, Math.min(size - 1, Math.floor(size * el.clientWidth / el.scrollWidth)));
      el.style.fontSize = size + 'px';
    }
    if (el.scrollWidth > el.clientWidth + 1) el.classList.add('wrap');
  });
}
window.addEventListener('resize', () => fit(app));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit(app));

function go(screen) {
  clearTimeout(UI.rollT); UI.armed = null;
  S.screen = screen; save(); render(); window.scrollTo(0, 0);
}

/* Two taps for things that end a round. */
function arm(name) {
  if (UI.armed === name) { UI.armed = null; clearTimeout(UI.armT); return true; }
  UI.armed = name; render();
  clearTimeout(UI.armT);
  UI.armT = setTimeout(() => { if (UI.armed === name) { UI.armed = null; render(); } }, 3000);
  return false;
}

/* ---------- hold to reveal: the card follows a spring, so it can be released mid-flip ---------- */
function bindCard() {
  const press = app.querySelector('.press');
  if (!press) return;
  const card = press.querySelector('.card3d');
  const sp = spring(0, a => { card.style.transform = `rotateY(${a.toFixed(2)}deg)`; }, 0.2);
  let down = false;
  const shine = e => {
    const b = press.getBoundingClientRect();
    press.style.setProperty('--mx', ((e.clientX - b.left) / b.width * 100).toFixed(1) + '%');
    press.style.setProperty('--my', ((e.clientY - b.top) / b.height * 100).toFixed(1) + '%');
  };
  const show = () => {
    if (down) return;
    down = true;
    press.classList.add('down');
    if (RM.matches) card.classList.add('shown'); else sp.to(180, { response: 0.32, damping: 1 });
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) { /* no haptics */ }
    if (!S.seen) {
      S.seen = true; save();
      const b = app.querySelector('[data-act=next]');
      if (b) b.disabled = false;
    }
  };
  const hide = () => {
    if (!down) return;
    down = false;
    press.classList.remove('down');
    if (RM.matches) card.classList.remove('shown'); else sp.to(0, { response: 0.32, damping: 1 });
  };
  press.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    try { press.setPointerCapture(e.pointerId); } catch (x) { /* older Safari */ }
    shine(e); show();
  });
  press.addEventListener('pointermove', e => { if (down) shine(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(ev => press.addEventListener(ev, hide));
  press.addEventListener('contextmenu', e => e.preventDefault());
  press.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); show(); } });
  press.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hide(); });
}

/* ---------- who starts: numbers spin and slow down onto the starter ---------- */
function roll() {
  const r = S.round;
  if (S.spun === r.number) return;
  S.spun = r.number; save();
  if (RM.matches) return;
  const box = document.getElementById('discuss'), dot = document.getElementById('dot');
  const n = r.players, delays = [50, 50, 55, 60, 70, 80, 95, 115, 140, 175, 220, 280];
  let seat = (((r.starter - 1 - (delays.length + 1)) % n) + n) % n + 1;
  let i = 0;
  box.classList.add('rolling');
  const step = () => {
    seat = seat % n + 1;
    dot.textContent = seat;
    if (i < delays.length) UI.rollT = setTimeout(step, delays[i++]);
    else box.classList.remove('rolling');
  };
  step();
}

/* ---------- timer ---------- */
function tick() {
  const tm = S && S.timer;
  if (!tm || !tm.running) return;
  tm.left = Math.max(0, tm.endAt - Date.now());
  if (tm.left <= 0) {
    tm.running = false; save();
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (x) { /* no haptics */ }
  }
  const el = document.getElementById('timer');
  if (!el) return;
  document.getElementById('tleft').textContent = fmt(tm.left);
  document.getElementById('ticon').innerHTML = tm.running ? I.pause : I.play;
  el.classList.toggle('done', tm.left <= 0);
}
setInterval(tick, 250);

/* ---------- bottom sheets: drag with the finger, fling to close ---------- */
const SHEETS = {
  players() {
    const n = S.settings.players;
    let seats = '';
    for (let s = 1; s <= n; s++) seats += marker(s, '', 40);
    return {
      title: t('players'),
      body: `<div class="step"><button class="tap" data-act="players" data-v="-1" aria-label="−1" ${n <= E.MIN_PLAYERS ? 'disabled' : ''}>−</button><div class="num" id="num">${n}</div><button class="tap" data-act="players" data-v="1" aria-label="+1" ${n >= E.MAX_PLAYERS ? 'disabled' : ''}>+</button></div><div class="seats">${seats}</div>`
    };
  },
  categories() {
    if (!DATA) return { title: t('pickCats'), body: `<p class="ex">${t(S.loadError ? 'loadFail' : 'loading')}</p>` };
    const chosen = S.settings.categories || [];
    const allOn = chosen.length === DATA.categories.length;
    return {
      title: t('pickCats'),
      action: `<button class="link" data-act="allcats">${allOn ? t('none') : t('all')}</button>`,
      body: DATA.categories.map(c => `<button class="crow tap" data-act="cat" data-v="${esc(c.id)}" aria-pressed="${chosen.includes(c.id)}"><span class="em">${esc(c.icon)}</span>${esc(catName(c))}<span class="ck">${I.check}</span></button>`).join('')
    };
  },
  rules() {
    return { title: t('rulesTitle'), body: `<ol class="rules">${L().rules.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` };
  },
  settings() {
    return { title: t('settings'), body: `<div class="sub">${t('language')}</div><div class="seg">${['sv', 'en'].map(l => `<button data-act="lang" data-v="${l}" aria-pressed="${S.settings.lang === l}">${l === 'sv' ? 'Svenska' : 'English'}</button>`).join('')}</div><div style="height:8px"></div>` };
  }
};

function paintSheet() {
  const s = UI.sheet;
  if (!s) return;
  const c = SHEETS[s.name]();
  const body = s.el.querySelector('.body'), top = body ? body.scrollTop : 0;
  s.el.querySelector('header').innerHTML = `<h2 id="sheet-title">${c.title}</h2>${c.action || ''}`;
  s.el.querySelector('.body').innerHTML = c.body;
  s.el.querySelector('.body').scrollTop = top;
  s.el.querySelector('footer .btn').textContent = t('done');
}

function openSheet(name, trigger) {
  if (UI.sheet) closeSheet(0, true);
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.dataset.act = 'close-sheet';
  const el = document.createElement('section');
  el.className = 'sheet';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'sheet-title');
  el.tabIndex = -1;
  el.innerHTML = `<div class="grab"></div><header></header><div class="body"></div><footer><button class="btn ink tap" data-act="close-sheet">${t('done')}</button></footer>`;
  document.body.append(scrim, el);
  const s = UI.sheet = { name, el, scrim, trigger, h: 0, sp: null };
  paintSheet();
  s.h = el.offsetHeight;
  s.sp = spring(s.h, y => {
    el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    scrim.style.opacity = Math.max(0, Math.min(1, 1 - y / s.h)).toFixed(3);
  });
  s.sp.to(0, { response: 0.38, damping: 1 });
  el.focus({ preventScroll: true });
  bindSheetDrag(s);
}

function closeSheet(velocity = 0, instant = false) {
  const s = UI.sheet;
  if (!s) return;
  UI.sheet = null;
  const finish = () => { s.sp.stop(); s.el.remove(); s.scrim.remove(); if (s.trigger && document.contains(s.trigger)) s.trigger.focus({ preventScroll: true }); };
  if (instant) { finish(); return; }
  s.sp.to(s.h, { response: 0.3, damping: 1, velocity }, finish);
}

function bindSheetDrag(s) {
  let startY = 0, startV = 0, samples = [], dragging = false;
  const down = e => {
    if (e.target.closest('button')) return;
    dragging = true; s.sp.stop();
    startY = e.clientY; startV = s.sp.value; samples = [{ t: e.timeStamp, y: e.clientY }];
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
  };
  const move = e => {
    if (!dragging) return;
    let y = startV + (e.clientY - startY);
    if (y < 0) y = rubber(y, s.h);
    s.sp.set(y);
    samples.push({ t: e.timeStamp, y: e.clientY });
    while (samples.length > 2 && e.timeStamp - samples[0].t > 100) samples.shift();
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    const a = samples[0], b = samples[samples.length - 1];
    const vel = b && a && b.t > a.t ? (b.y - a.y) / ((b.t - a.t) / 1000) : 0;
    const landing = s.sp.value + project(vel);
    if (landing > s.h * 0.5) closeSheet(vel);
    else s.sp.to(0, { response: 0.3, damping: 0.8, velocity: vel });
  };
  s.el.querySelectorAll('.grab, header').forEach(h => {
    h.addEventListener('pointerdown', down);
    h.addEventListener('pointermove', move);
    h.addEventListener('pointerup', up);
    h.addEventListener('pointercancel', up);
  });
}

document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.sheet) closeSheet(); });
document.addEventListener('touchstart', () => {}, { passive: true }); // lets :active fire on iOS

/* ---------- actions ---------- */
function deal() {
  const res = E.newRound({ settings: S.settings, history: S.history, used: S.used, data: DATA });
  S.round = res.round; S.history = res.history; S.used = res.used;
  S.seat = 1; S.seen = false; S.timer = null;
  go('reveal');
}

const ACT = {
  sheet(v, b) { if (v === 'categories' && S.loadError) loadWords(); openSheet(v, b); },
  'close-sheet'() { closeSheet(); },
  lang(v) { S.settings.lang = v; document.documentElement.lang = v; save(); render(); paintSheet(); },
  players(v) {
    const n = Math.max(E.MIN_PLAYERS, Math.min(E.MAX_PLAYERS, S.settings.players + Number(v)));
    if (n === S.settings.players) return;
    S.settings.players = n;
    S.settings.imposters = Math.min(S.settings.imposters, E.maxImposters(n));
    S.history = { round: 0, last: {} }; // seat numbers now mean different people
    save(); render(); paintSheet();
    const num = document.getElementById('num');
    if (num && !RM.matches) { num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump'); }
  },
  cat(v) {
    const set = new Set(S.settings.categories || []);
    if (set.has(v)) set.delete(v); else set.add(v);
    S.settings.categories = DATA.categories.map(c => c.id).filter(id => set.has(id));
    save(); render(); paintSheet();
  },
  allcats() {
    const all = DATA.categories.map(c => c.id);
    S.settings.categories = (S.settings.categories || []).length === all.length ? [] : all;
    save(); render(); paintSheet();
  },
  imps(v) { S.settings.imposters = Number(v); save(); render(); },
  mode(v) { S.settings.mode = v; save(); render(); },
  'timer-toggle'() { S.settings.timer = S.settings.timer ? 0 : (S.settings.lastTimer || 2); save(); render(); },
  tmin(v) { S.settings.timer = S.settings.lastTimer = Number(v); save(); render(); },
  start() { if (DATA && (S.settings.categories || []).length) deal(); },
  next() {
    if (!S.seen) return;
    if (S.seat < S.round.players) { S.seat++; S.seen = false; save(); render(); return; }
    const ms = S.settings.timer * 60000;
    S.timer = ms ? { total: ms, left: ms, running: false, endAt: 0 } : null;
    go('discuss');
  },
  timer() {
    const tm = S.timer;
    if (!tm || tm.left <= 0) return;
    if (tm.running) { tm.left = Math.max(0, tm.endAt - Date.now()); tm.running = false; }
    else { tm.endAt = Date.now() + tm.left; tm.running = true; }
    save();
    document.getElementById('ticon').innerHTML = tm.running ? I.pause : I.play;
  },
  reveal() { if (arm('reveal')) { if (S.timer) S.timer.running = false; go('result'); } },
  quit() { if (arm('quit')) { S.round = null; S.timer = null; go('setup'); } },
  again() { deal(); },
  menu() { S.round = null; go('setup'); }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const fn = ACT[b.dataset.act];
  if (fn) fn(b.dataset.v, b);
});

/* ---------- boot ---------- */
function loadWords() {
  fetch('words.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      DATA = d;
      const ids = d.categories.map(c => c.id);
      S.settings.categories = S.settings.categories == null ? ids : S.settings.categories.filter(id => ids.includes(id));
      S.loadError = false; save(); render(); paintSheet();
    })
    .catch(() => { S.loadError = true; if (S.screen !== 'setup' && !S.round) S.screen = 'setup'; render(); paintSheet(); });
}

function start(snapshot) {
  const base = defaults();
  const saved = (snapshot && snapshot.settings) ? snapshot : (load() || {});
  S = Object.assign(base, saved, { settings: Object.assign(base.settings, saved.settings || {}) });
  if (!E.MODES.includes(S.settings.mode)) S.settings.mode = 'similar';
  if (S.round && !E.MODES.includes(S.round.mode)) S.round = null;
  if (!T[S.settings.lang]) S.settings.lang = 'en';
  document.documentElement.lang = S.settings.lang;
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => S);
  render();
  loadWords();
}

const hot = window.claude && window.claude.hot;
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
}
