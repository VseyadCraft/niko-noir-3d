/**
 * Бюро Нико • Полевые записи. No dependency on the original game's save.
 *
 * read(), win(id) and reset() return a fresh synchronous snapshot:
 * {
 *   wins: { [id: string]: number }, // positive counts, one per solved game
 *   solved: string[],               // unique game IDs, not chronological
 *   completed: number,              // solved.length
 *   totalWins: number,              // includes repeat victories
 *   persistent: boolean             // false: in memory for this page only
 * }
 *
 * win() ignores invalid IDs. Only call it once per actual victory.
 * reset() removes only this edition's record. Reading never writes anything.
 */
(function (root) {
  'use strict';

  const KEY = 'niko-noir-field-notes-v1';
  const MAX_COUNT = 0xffffffff;
  let memory = {};
  let persistent = true;

  function validId(id) {
    return typeof id === 'string' &&
      /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,79}$/.test(id) &&
      !Object.prototype.hasOwnProperty.call(Object.prototype, id) &&
      id !== 'prototype';
  }

  function decode(raw) {
    if (!raw) return {};
    let record;
    try {
      record = JSON.parse(raw);
    } catch (_) {
      return {};
    }
    const wins = record && record.wins;
    if (!wins || typeof wins !== 'object' || Array.isArray(wins)) return {};
    const clean = {};
    for (const id of Object.keys(wins)) {
      const count = wins[id];
      if (validId(id) && Number.isInteger(count) && count > 0 && count <= MAX_COUNT) {
        clean[id] = count;
      }
    }
    return clean;
  }

  function refresh() {
    // Once a write has failed, do not overwrite newer in-memory wins with stale data.
    if (!persistent) return;
    try {
      memory = decode(root.localStorage.getItem(KEY));
    } catch (_) {
      persistent = false;
    }
  }

  function snapshot() {
    const wins = Object.assign({}, memory);
    const solved = Object.keys(wins);
    return {
      wins,
      solved,
      completed: solved.length,
      totalWins: solved.reduce((sum, id) => sum + wins[id], 0),
      persistent
    };
  }

  function read() {
    refresh();
    return snapshot();
  }

  function win(id) {
    refresh();
    if (!validId(id)) return snapshot();
    memory[id] = Math.min(MAX_COUNT, (memory[id] || 0) + 1);
    if (persistent) {
      try {
        root.localStorage.setItem(KEY, JSON.stringify({ wins: memory }));
      } catch (_) {
        persistent = false;
      }
    }
    return snapshot();
  }

  function reset() {
    memory = {};
    try {
      root.localStorage.removeItem(KEY);
      persistent = true;
    } catch (_) {
      persistent = false;
    }
    return snapshot();
  }

  root.NikoProgress = { read, win, reset };
})(window);
