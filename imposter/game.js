/* Ordbluff game engine.
   Pure functions: no DOM, no storage. Everything here is meant to be ported
   one-to-one to Swift (GameEngine.swift) when the app moves to Xcode. */
(function (root) {
  'use strict';

  // What the imposter sees on their card.
  //   similar: knows they're the imposter, gets a close word (Tea for Coffee)
  //   hint:    knows they're the imposter, gets a vague hint (Morning)
  //   none:    knows they're the imposter, gets nothing (classic)
  //   secret:  gets the close word as if it were the real one and doesn't know
  const MODES = ['similar', 'hint', 'none', 'secret'];

  const MIN_PLAYERS = 3;
  const MAX_PLAYERS = 15;

  function maxImposters(players) {
    return players >= 5 ? 2 : 1;
  }

  function makeRandom() {
    const c = root.crypto;
    if (c && c.getRandomValues) {
      const buf = new Uint32Array(1);
      return () => { c.getRandomValues(buf); return buf[0] / 4294967296; };
    }
    return Math.random;
  }

  // How likely a seat is to be picked as imposter, given how many rounds ago it
  // last was one. Soft on purpose: a hard "never twice in a row" rule would tell
  // everyone that last round's imposter is safe, which ruins 3-4 player games.
  function imposterWeight(roundsAgo) {
    if (roundsAgo === 1) return 0.5;
    if (roundsAgo === 2) return 0.8;
    if (!isFinite(roundsAgo)) return 1.5;
    return Math.min(1.5, 1 + 0.1 * (roundsAgo - 3));
  }

  function weightedPick(weights, rand) {
    const total = weights.reduce((s, w) => s + w, 0);
    let r = rand() * total;
    for (let i = 0; i < weights.length; i++) {
      if (weights[i] <= 0) continue;
      r -= weights[i];
      if (r < 0) return i;
    }
    for (let i = weights.length - 1; i >= 0; i--) if (weights[i] > 0) return i;
    return 0;
  }

  // history = { round: rounds played so far, last: { seat: round it was imposter } }
  function pickImposters(players, count, history, rand) {
    const upcoming = history.round + 1;
    const weights = [];
    for (let seat = 1; seat <= players; seat++) {
      const last = history.last[seat];
      weights.push(imposterWeight(last ? upcoming - last : Infinity));
    }
    const picked = [];
    for (let k = 0; k < count; k++) {
      const i = weightedPick(weights, rand);
      picked.push(i + 1);
      weights[i] = 0;
    }
    return picked.sort((a, b) => a - b);
  }

  // Anyone can start, but the imposter less often, since starting blind is hard.
  function pickStarter(players, imposters, rand) {
    const weights = [];
    for (let seat = 1; seat <= players; seat++) weights.push(imposters.includes(seat) ? 0.5 : 1);
    return weightedPick(weights, rand) + 1;
  }

  function wordPool(data, categoryIds) {
    const pool = [];
    for (const cat of data.categories) {
      if (!categoryIds.includes(cat.id)) continue;
      cat.words.forEach((entry, i) => pool.push({ id: cat.id + ':' + i, cat, entry }));
    }
    return pool;
  }

  // Deal words without repeats until every word in the chosen categories has been played.
  function pickWord(pool, used, rand) {
    let fresh = pool.filter(p => !used.includes(p.id));
    let kept = used;
    if (!fresh.length) {
      const ids = new Set(pool.map(p => p.id));
      kept = used.filter(id => !ids.has(id));
      fresh = pool;
    }
    const item = fresh[Math.floor(rand() * fresh.length)];
    return { item, used: kept.concat(item.id) };
  }

  function newRound({ settings, history, used, data, rand = makeRandom() }) {
    const { players, mode, lang } = settings;
    const count = Math.min(settings.imposters, maxImposters(players));
    const pool = wordPool(data, settings.categories);
    if (!pool.length) throw new Error('no-categories');
    const pickedWord = pickWord(pool, used, rand);
    const item = pickedWord.item;
    const [word, similar, hint] = item.entry[lang] || item.entry.en;
    const imposters = pickImposters(players, count, history, rand);
    const starter = pickStarter(players, imposters, rand);
    const number = history.round + 1;
    const last = Object.assign({}, history.last);
    imposters.forEach(seat => { last[seat] = number; });
    return {
      round: {
        number, players, mode, lang,
        categoryId: item.cat.id,
        category: item.cat.name[lang] || item.cat.name.en,
        word, similar, hint, imposters, starter
      },
      history: { round: number, last },
      used: pickedWord.used
    };
  }

  // What one seat sees while holding their card.
  function cardFor(round, seat) {
    const base = { category: round.category };
    if (!round.imposters.includes(seat)) return Object.assign(base, { kind: 'word', word: round.word });
    switch (round.mode) {
      case 'secret': return Object.assign(base, { kind: 'word', word: round.similar });
      case 'similar': return Object.assign(base, { kind: 'imposter', hint: round.similar });
      case 'hint': return Object.assign(base, { kind: 'imposter', hint: round.hint });
      default: return Object.assign(base, { kind: 'imposter', hint: null });
    }
  }

  const api = {
    MODES, MIN_PLAYERS, MAX_PLAYERS, maxImposters, makeRandom, imposterWeight,
    weightedPick, pickImposters, pickStarter, wordPool, pickWord, newRound, cardFor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OrdbluffEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
