/* Ordbluff UI: four screens (setup -> reveal -> discuss -> result) on top of game.js. */
{
'use strict';
const E = window.OrdbluffEngine;
const STORE = 'ordbluff:v1';
const app = document.getElementById('app');

const T = {
  sv: {
    setupTitle: 'Hur många spelar?', players: 'spelare',
    seatsNote: 'Inga namn. Sätt er i en ring, telefonen går runt: Spelare 1, 2, 3 …',
    imposters: 'Antal imposters', twoNeedsFive: '2 imposters kräver minst 5 spelare.',
    impGets: 'Impostern får',
    modes: {
      similar: ['Ett liknande ord', 'Vet att hen är imposter och får ett närliggande ord, t.ex. Te när ordet är Kaffe.'],
      hint: ['En vag ledtråd', 'Vet att hen är imposter och får en bred ledtråd, t.ex. Morgon.'],
      none: ['Ingenting', 'Klassiskt: impostern ser bara ”Imposter”.'],
      secret: ['Hemligt läge', 'Får ett liknande ord och vet inte själv om att hen är impostern.']
    },
    categories: 'Kategorier', all: 'Alla', pickOne: 'Välj minst en kategori.',
    timer: 'Timer för diskussionen', off: 'Av', min: '{n} min',
    start: 'Dela ut korten', loading: 'Laddar ord …', loadFail: 'Kunde inte ladda orden.', retry: 'Försök igen',
    howto: 'Så spelar ni',
    rules: [
      'Välj hur många ni är och sätt er i en ring.',
      'Skicka telefonen runt. Var och en håller inne kortet för att se sitt hemliga ord. Impostern får ett liknande ord eller en ledtråd i stället.',
      'Den som flaskan pekar på börjar. Gå runt och säg ett ord var som passar ordet. Inte för tydligt, då listar impostern ut det.',
      'Kör ett par varv och rösta sedan genom att peka på den ni misstänker. Visa svaret i appen.',
      'Impostern vinner om hen inte åker fast. Åker hen fast får hen gissa ordet, och en rätt gissning vinner ändå.'
    ],
    round: 'Runda {n}', quit: 'Avsluta', quitConfirm: 'Säker? Tryck igen',
    pass: 'Ge telefonen till Spelare {n}',
    player: 'Spelare', of: 'av {n}', hold: 'Håll inne för att se',
    category: 'Kategori', yourWord: 'Ditt ord', youImp: 'Du är imposter', yourHint: 'Din ledtråd', noHint: 'Ingen ledtråd. Bluffa!',
    doneNext: 'Klar, ge till Spelare {n}', doneStart: 'Klar, starta rundan', seeFirst: 'Håll inne kortet först',
    starts: 'Spelare {n} börjar',
    discussHelp: 'Ett ord var, runt i ringen. Peka sedan ut den ni tror är impostern.',
    timerStart: 'Tryck för att starta', timerPause: 'Tryck för att pausa', timerResume: 'Pausad, tryck för att fortsätta', timeUp: 'Tiden är ute, rösta!',
    reveal: 'Visa impostern', revealConfirm: 'Har ni röstat? Tryck igen',
    impWas: 'Impostern var', impWere: 'Imposters var', and: 'och',
    theWord: 'Ordet var', impGot: 'Impostern fick', impHad: 'Impostern hade', nothing: 'Ingenting',
    again: 'Nästa runda', settings: 'Ändra inställningar',
    tableLabel: 'Bordet med {n} spelare'
  },
  en: {
    setupTitle: 'How many are playing?', players: 'players',
    seatsNote: 'No names. Sit in a circle and pass the phone round: Player 1, 2, 3 …',
    imposters: 'Imposters', twoNeedsFive: '2 imposters need at least 5 players.',
    impGets: 'The imposter gets',
    modes: {
      similar: ['A similar word', 'Knows they’re the imposter and gets a close word, like Tea when the word is Coffee.'],
      hint: ['A vague hint', 'Knows they’re the imposter and gets a broad hint, like Morning.'],
      none: ['Nothing', 'Classic: the imposter only sees “Imposter”.'],
      secret: ['Secret mode', 'Gets a similar word and doesn’t know they’re the imposter.']
    },
    categories: 'Categories', all: 'All', pickOne: 'Pick at least one category.',
    timer: 'Discussion timer', off: 'Off', min: '{n} min',
    start: 'Deal the cards', loading: 'Loading words …', loadFail: 'Couldn’t load the words.', retry: 'Try again',
    howto: 'How to play',
    rules: [
      'Choose how many of you there are and sit in a circle.',
      'Pass the phone round. Each player holds the card to see their secret word. The imposter gets a similar word or a hint instead.',
      'Whoever the bottle points at starts. Go round, one word each that fits the word. Not too obvious, or the imposter works it out.',
      'Go round a couple of times, then vote by pointing at who you suspect. Show the answer in the app.',
      'The imposter wins if they aren’t caught. If they are, they get one guess at the word, and a right guess still wins.'
    ],
    round: 'Round {n}', quit: 'Quit', quitConfirm: 'Sure? Tap again',
    pass: 'Give the phone to Player {n}',
    player: 'Player', of: 'of {n}', hold: 'Hold to see',
    category: 'Category', yourWord: 'Your word', youImp: 'You’re the imposter', yourHint: 'Your hint', noHint: 'No hint. Bluff!',
    doneNext: 'Done, pass to Player {n}', doneStart: 'Done, start the round', seeFirst: 'Hold the card first',
    starts: 'Player {n} starts',
    discussHelp: 'One word each, round the circle. Then point at who you think the imposter is.',
    timerStart: 'Tap to start', timerPause: 'Tap to pause', timerResume: 'Paused, tap to resume', timeUp: 'Time’s up, vote!',
    reveal: 'Reveal the imposter', revealConfirm: 'Voted? Tap again',
    impWas: 'The imposter was', impWere: 'The imposters were', and: 'and',
    theWord: 'The word was', impGot: 'The imposter got', impHad: 'The imposter had', nothing: 'Nothing',
    again: 'Next round', settings: 'Change settings',
    tableLabel: 'The table with {n} players'
  }
};

const SEAT_COLORS = ['#ffd447', '#ff8c42', '#4cc9f0', '#8fdc5c', '#f78fb3', '#b9a3ff', '#5eead4', '#ffb4a2'];

let DATA = null;
let S = null;
let armTimer = 0;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = () => T[S.settings.lang] || T.en;
const t = (k, v = {}) => String(L()[k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => esc(v[x]));

function defaults() {
  const lang = (navigator.language || '').toLowerCase().startsWith('sv') ? 'sv' : 'en';
  return {
    screen: 'setup',
    settings: { players: 4, imposters: 1, mode: 'similar', categories: null, timer: 0, lang },
    history: { round: 0, last: {} }, used: [],
    round: null, seat: 1, seen: false, spun: 0, timer: null, armed: null
  };
}

function load() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* private mode: play without saving */ } }

/* ---------- the table picture ---------- */
function tableSVG(n, o) {
  const C = 160, R = 122;
  const sr = Math.max(14, Math.min(27, R * Math.sin(Math.PI / n) * 0.8));
  const tr = R - sr - 15;
  const deg = i => 90 + i * 360 / n;
  const at = (a, r) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)];
  let s = `<svg viewBox="0 0 320 320" role="img" aria-label="${t('tableLabel', { n })}">`;
  s += `<circle cx="${C}" cy="${C}" r="${tr + 9}" fill="var(--rim)"/><circle cx="${C}" cy="${C}" r="${tr}" fill="var(--felt)"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${tr - 11}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="2"/>`;
  if (o.mode === 'setup' || o.mode === 'reveal') {
    s += `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>`;
    if (n <= 10) for (let i = 0; i < n; i++) {
      const a = deg(i + 0.5), [x, y] = at(a, R);
      s += `<path d="M-5,-6 L6,0 L-5,6 Z" fill="var(--mute)" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(a + 90).toFixed(1)})"/>`;
    }
  }
  if (o.mode === 'discuss') {
    const target = 720 + deg(o.starter - 1) + 90;
    const rot = o.spin ? 0 : target;
    s += `<g class="bottle" data-target="${target}" style="transform:rotate(${rot}deg)"><g transform="translate(${C},${C})">`
      + `<path d="M-14,44 Q-14,50 -8,50 L8,50 Q14,50 14,44 L14,-2 Q14,-14 6,-22 L6,-44 L-6,-44 L-6,-22 Q-14,-14 -14,-2 Z" fill="#2fa36b" stroke="var(--rim)" stroke-width="2"/>`
      + `<rect x="-14" y="8" width="28" height="18" fill="var(--paper)"/><rect x="-10" y="-2" width="5" height="44" rx="2.5" fill="rgba(255,255,255,.35)"/>`
      + `<rect x="-7.5" y="-53" width="15" height="10" rx="2" fill="var(--imp)"/></g></g>`;
  } else if (o.mode === 'result') {
    s += `<g transform="translate(${C},${C}) rotate(-6)"><rect x="-26" y="-35" width="52" height="70" rx="8" fill="var(--imp)" stroke="var(--paper)" stroke-width="4"/>`
      + `<text y="2" dy=".35em" text-anchor="middle" font-size="40" fill="#fff" class="seatnum">!</text></g>`;
  } else {
    [[-14, 'var(--paper)'], [-4, 'var(--card2)'], [8, 'var(--card)']].forEach(([r, f]) => {
      s += `<g transform="translate(${C},${C}) rotate(${r})"><rect x="-24" y="-33" width="48" height="66" rx="8" fill="${f}" stroke="var(--paper)" stroke-width="3"/></g>`;
    });
  }
  for (let i = 0; i < n; i++) {
    const seat = i + 1, [x, y] = at(deg(i), R);
    let r = sr, fill = SEAT_COLORS[i % SEAT_COLORS.length], ink = '#1d1a10', op = 1, ring = '';
    if (o.mode === 'reveal') {
      if (seat < o.active) op = 0.35;
      if (seat === o.active) { r = sr * 1.2; ring = 'var(--ink)'; }
    }
    if (o.mode === 'discuss' && seat === o.starter) ring = 'var(--ink)';
    if (o.mode === 'result') {
      if (o.imposters.includes(seat)) { fill = 'var(--imp)'; ink = '#fff'; r = sr * 1.18; ring = 'var(--imp)'; } else op = 0.4;
    }
    s += `<g opacity="${op}">`
      + (ring ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + 5).toFixed(1)}" fill="none" stroke="${ring}" stroke-width="3"/>` : '')
      + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" stroke="var(--bg2)" stroke-width="3"/>`
      + `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dy=".36em" text-anchor="middle" font-size="${(r * 0.95).toFixed(1)}" fill="${ink}" class="seatnum">${seat}</text></g>`;
  }
  return s + '</svg>';
}

/* ---------- screens ---------- */
function langSwitch() {
  return `<div class="lang" role="group" aria-label="Language">${['sv', 'en'].map(l =>
    `<button data-act="lang" data-v="${l}" aria-pressed="${S.settings.lang === l}">${l.toUpperCase()}</button>`).join('')}</div>`;
}

function setupScreen() {
  const st = S.settings, n = st.players, maxImp = E.maxImposters(n);
  const cats = DATA ? DATA.categories : [];
  const chosen = st.categories || [];
  const allOn = DATA && chosen.length === cats.length;
  let catsHtml;
  if (S.loadError) catsHtml = `<p class="loading">${t('loadFail')}</p><button class="chip" data-act="reload">${t('retry')}</button>`;
  else if (!DATA) catsHtml = `<p class="loading">${t('loading')}</p>`;
  else catsHtml = `<div class="chips"><button class="chip all" data-act="allcats" aria-pressed="${allOn}">${t('all')}</button>`
    + cats.map(c => `<button class="chip" data-act="cat" data-v="${esc(c.id)}" aria-pressed="${chosen.includes(c.id)}">${esc(c.name[st.lang] || c.name.en)}</button>`).join('')
    + `</div>${DATA && !chosen.length ? `<p class="note">${t('pickOne')}</p>` : ''}`;
  const canStart = DATA && chosen.length > 0;
  return `<section class="screen">
    <header class="top"><div class="brand">Ordbluff</div>${langSwitch()}</header>
    <h1>${t('setupTitle')}</h1>
    <div class="fig">${tableSVG(n, { mode: 'setup' })}</div>
    <div class="stepper">
      <button data-act="players" data-v="-1" aria-label="−1" ${n <= E.MIN_PLAYERS ? 'disabled' : ''}>−</button>
      <div class="count"><b>${n}</b><span>${t('players')}</span></div>
      <button data-act="players" data-v="1" aria-label="+1" ${n >= E.MAX_PLAYERS ? 'disabled' : ''}>+</button>
    </div>
    <p class="note">${t('seatsNote')}</p>
    <div class="group"><h2>${t('imposters')}</h2>
      <div class="seg">${[1, 2].map(k => `<button data-act="imps" data-v="${k}" aria-pressed="${Math.min(st.imposters, maxImp) === k}" ${k > maxImp ? 'disabled' : ''}>${k}</button>`).join('')}</div>
      ${maxImp < 2 ? `<p class="note">${t('twoNeedsFive')}</p>` : ''}
    </div>
    <div class="group"><h2>${t('impGets')}</h2><div class="modes">
      ${E.MODES.map(m => `<button class="mode" data-act="mode" data-v="${m}" aria-pressed="${st.mode === m}"><i></i><div><b>${esc(L().modes[m][0])}</b><span>${esc(L().modes[m][1])}</span></div></button>`).join('')}
    </div></div>
    <div class="group"><h2>${t('categories')}</h2>${catsHtml}</div>
    <div class="group"><h2>${t('timer')}</h2>
      <div class="seg">${[0, 1, 2, 3, 5].map(m => `<button data-act="timer-set" data-v="${m}" aria-pressed="${st.timer === m}">${m ? t('min', { n: m }) : t('off')}</button>`).join('')}</div>
    </div>
    <details class="group howto"><summary>${t('howto')}</summary><ol>${L().rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></details>
    <div class="dock"><button class="btn" data-act="start" ${canStart ? '' : 'disabled'}>${t('start')}</button></div>
  </section>`;
}

function quitButton() {
  const armed = S.armed === 'quit';
  return `<button class="x ${armed ? 'armed' : ''}" data-act="quit">${armed ? t('quitConfirm') : '✕ ' + t('quit')}</button>`;
}

function revealScreen() {
  const r = S.round, seat = S.seat, last = seat === r.players;
  const c = E.cardFor(r, seat);
  const front = c.kind === 'imposter'
    ? `<div class="face front imp"><div class="tag">${t('youImp')}</div><div class="cat">${t('category')}: ${esc(c.category)}</div>`
      + (c.hint ? `<div class="lbl">${t('yourHint')}</div><div class="word">${esc(c.hint)}</div>` : `<div class="none">${t('noHint')}</div>`) + `</div>`
    : `<div class="face front"><div class="cat">${t('category')}: ${esc(c.category)}</div><div class="lbl">${t('yourWord')}</div><div class="word">${esc(c.word)}</div></div>`;
  return `<section class="screen">
    <header class="top">${quitButton()}<div class="meta">${t('round', { n: r.number })}</div></header>
    <div class="fig sm">${tableSVG(r.players, { mode: 'reveal', active: seat })}</div>
    <p class="pass">${t('pass', { n: seat })}</p>
    <div class="stage"><div class="card" tabindex="0" role="button" aria-label="${t('player')} ${seat}: ${t('hold')}">
      <div class="face back"><small>${t('player')}</small><div class="num">${seat}</div><small>${t('of', { n: r.players })}</small><div class="hold">${t('hold')}</div></div>
      ${front}
    </div></div>
    <div class="dock"><button class="btn" data-act="next" ${S.seen ? '' : 'disabled'}>${last ? t('doneStart') : t('doneNext', { n: seat + 1 })}</button></div>
  </section>`;
}

function fmt(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

function timerLabel() {
  const tm = S.timer;
  if (tm.left <= 0) return t('timeUp');
  if (tm.running) return t('timerPause');
  return tm.left < tm.total ? t('timerResume') : t('timerStart');
}

function discussScreen() {
  const r = S.round, spin = S.spun !== r.number;
  const tm = S.timer;
  const timerHtml = tm ? `<div class="timer ${tm.left <= 0 ? 'done' : ''}" id="timer">
      <button class="tbtn" data-act="timer"><b id="tleft">${fmt(tm.left)}</b><small id="tlabel">${timerLabel()}</small></button>
      <div class="tbar"><i id="tfill" style="width:${(tm.left / tm.total * 100).toFixed(1)}%"></i></div></div>` : '';
  const armed = S.armed === 'reveal';
  return `<section class="screen">
    <header class="top">${quitButton()}<div class="meta">${t('round', { n: r.number })}</div></header>
    <div class="fig">${tableSVG(r.players, { mode: 'discuss', starter: r.starter, spin })}</div>
    <h1 class="big">${t('starts', { n: r.starter })}</h1>
    <p class="lead">${t('discussHelp')}</p>
    ${timerHtml}
    <div class="dock"><button class="btn red" data-act="reveal">${armed ? t('revealConfirm') : t('reveal')}</button></div>
  </section>`;
}

function resultScreen() {
  const r = S.round;
  const names = r.imposters.map(s => `${t('player')} ${s}`);
  const who = names.length > 1 ? names.slice(0, -1).join(', ') + ' ' + t('and') + ' ' + names[names.length - 1] : names[0];
  const got = r.mode === 'similar' || r.mode === 'secret' ? r.similar : r.mode === 'hint' ? r.hint : t('nothing');
  return `<section class="screen">
    <header class="top"><div class="brand">Ordbluff</div><div class="meta">${t('round', { n: r.number })}</div></header>
    <div class="fig sm">${tableSVG(r.players, { mode: 'result', imposters: r.imposters })}</div>
    <p class="kicker">${r.imposters.length > 1 ? t('impWere') : t('impWas')}</p>
    <h1 class="big imp">${who}</h1>
    <div class="facts">
      <div class="fact"><span>${t('theWord')}</span><b>${esc(r.word)}</b></div>
      <div class="fact imp"><span>${r.mode === 'secret' ? t('impHad') : t('impGot')}</span><b>${esc(got)}</b></div>
    </div>
    <p class="note">${t('category')}: ${esc(r.category)}</p>
    <div class="dock"><button class="btn" data-act="again">${t('again')}</button><button class="btn ghost" data-act="settings">${t('settings')}</button></div>
  </section>`;
}

const SCREENS = { setup: setupScreen, reveal: revealScreen, discuss: discussScreen, result: resultScreen };

function render() {
  if (S.screen !== 'setup' && !S.round) S.screen = 'setup';
  app.innerHTML = SCREENS[S.screen]();
  if (S.screen === 'reveal') bindCard();
  if (S.screen === 'discuss' && S.spun !== S.round.number) {
    S.spun = S.round.number; save();
    const b = app.querySelector('.bottle');
    if (b) requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transform = `rotate(${b.dataset.target}deg)`; }));
  }
}

function go(screen) { S.screen = screen; S.armed = null; save(); render(); window.scrollTo(0, 0); }

/* Two-tap confirm for actions that end something. */
function arm(name) {
  if (S.armed === name) { S.armed = null; return true; }
  S.armed = name; render();
  clearTimeout(armTimer);
  armTimer = setTimeout(() => { if (S.armed === name) { S.armed = null; render(); } }, 3000);
  return false;
}

/* ---------- the hold-to-see card ---------- */
function bindCard() {
  const card = app.querySelector('.card');
  if (!card) return;
  const show = e => {
    if (e && e.cancelable) e.preventDefault();
    card.classList.add('on');
    if (!S.seen) {
      S.seen = true; save();
      const b = app.querySelector('[data-act=next]');
      if (b) b.disabled = false;
    }
  };
  const hide = () => card.classList.remove('on');
  card.addEventListener('pointerdown', e => { try { card.setPointerCapture(e.pointerId); } catch (x) { /* older Safari */ } show(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(ev => card.addEventListener(ev, hide));
  card.addEventListener('contextmenu', e => e.preventDefault());
  card.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) show(e); });
  card.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hide(); });
}

/* ---------- timer ---------- */
function tick() {
  const tm = S && S.timer;
  if (!tm || !tm.running) return;
  tm.left = Math.max(0, tm.endAt - Date.now());
  if (tm.left <= 0) { tm.running = false; save(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { /* no vibration */ } }
  const box = document.getElementById('timer');
  if (!box) return;
  document.getElementById('tleft').textContent = fmt(tm.left);
  document.getElementById('tlabel').textContent = timerLabel();
  document.getElementById('tfill').style.width = (tm.left / tm.total * 100).toFixed(1) + '%';
  box.classList.toggle('done', tm.left <= 0);
}
setInterval(tick, 250);

/* ---------- actions ---------- */
function deal() {
  const res = E.newRound({ settings: S.settings, history: S.history, used: S.used, data: DATA });
  S.round = res.round; S.history = res.history; S.used = res.used;
  S.seat = 1; S.seen = false; S.timer = null;
  go('reveal');
}

const ACT = {
  lang(v) { S.settings.lang = v; document.documentElement.lang = v; save(); render(); },
  players(v) {
    const n = Math.max(E.MIN_PLAYERS, Math.min(E.MAX_PLAYERS, S.settings.players + Number(v)));
    if (n === S.settings.players) return;
    S.settings.players = n;
    S.settings.imposters = Math.min(S.settings.imposters, E.maxImposters(n));
    S.history = { round: 0, last: {} }; // seat numbers mean different people now
    save(); render();
  },
  imps(v) { S.settings.imposters = Number(v); save(); render(); },
  mode(v) { S.settings.mode = v; save(); render(); },
  cat(v) {
    const set = new Set(S.settings.categories || []);
    set.has(v) ? set.delete(v) : set.add(v);
    S.settings.categories = DATA.categories.map(c => c.id).filter(id => set.has(id));
    save(); render();
  },
  allcats() {
    const all = DATA.categories.map(c => c.id);
    S.settings.categories = (S.settings.categories || []).length === all.length ? [] : all;
    save(); render();
  },
  'timer-set'(v) { S.settings.timer = Number(v); save(); render(); },
  reload() { S.loadError = false; render(); loadWords(); },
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
    save(); tick();
    const lbl = document.getElementById('tlabel');
    if (lbl) lbl.textContent = timerLabel();
  },
  reveal() { if (arm('reveal')) { if (S.timer) S.timer.running = false; go('result'); } },
  quit() { if (arm('quit')) { S.round = null; S.timer = null; go('setup'); } },
  again() { deal(); },
  settings() { S.round = null; go('setup'); }
};

app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled || !app.contains(b)) return;
  const fn = ACT[b.dataset.act];
  if (fn) fn(b.dataset.v);
});

/* ---------- boot ---------- */
function loadWords() {
  fetch('words.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      DATA = d;
      const ids = d.categories.map(c => c.id);
      S.settings.categories = S.settings.categories == null ? ids : S.settings.categories.filter(id => ids.includes(id));
      S.loadError = false; save(); render();
    })
    .catch(() => { S.loadError = true; if (S.screen !== 'setup') S.screen = 'setup'; render(); });
}

function start(snapshot) {
  const base = defaults();
  const saved = (snapshot && snapshot.settings) ? snapshot : (load() || {});
  S = Object.assign(base, saved, { settings: Object.assign(base.settings, saved.settings || {}) });
  S.armed = null;
  if (!T[S.settings.lang]) S.settings.lang = 'en';
  document.documentElement.lang = S.settings.lang;
  window.claude?.hot?.snapshot?.(() => S);
  // A round in progress can't be shown until the words are back, but it only needs the round object.
  render();
  loadWords();
}

window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
