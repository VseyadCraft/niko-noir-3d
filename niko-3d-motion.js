/*
 * Optional decoration for the diorama. Layers inside .n3-diorama inherit
 * --n3-x and --n3-y (lengths in px). Use 0px defaults in CSS. The artwork
 * and foreground can use different multipliers for a little depth.
 *
 * The stage remains in normal flow; game controls, pet actions and saved
 * progress are untouched. Nothing runs continuously or on touch movement.
 */
(function () {
  'use strict';

  if (!window.matchMedia || !window.requestAnimationFrame) return;

  const STAGE = '.n3-diorama';
  const ART = '.n3-stage-art';
  const PROPS = '.n3-stage-props';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(any-pointer: fine)');
  let stage = null;
  let frame = null;
  let x = 0;
  let y = 0;
  let effect = null;

  function stageOf(node) {
    return node && typeof node.closest === 'function' ? node.closest(STAGE) : null;
  }

  function clearMotion() {
    if (frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
    }
    if (stage) {
      stage.style.removeProperty('--n3-x');
      stage.style.removeProperty('--n3-y');
      stage = null;
    }
  }

  function applyMotion() {
    frame = null;
    if (!stage || !stage.isConnected || reduced.matches || !fine.matches) {
      clearMotion();
      return;
    }
    const rect = stage.getBoundingClientRect();
    if (!(rect.width > 0) || !(rect.height > 0)) {
      clearMotion();
      return;
    }
    const clamp = (n) => Math.min(1, Math.max(-1, n));
    const dx = 9 * clamp(2 * (x - rect.left) / rect.width - 1);
    const dy = 7 * clamp(2 * (y - rect.top) / rect.height - 1);
    stage.style.setProperty('--n3-x', dx.toFixed(2) + 'px');
    stage.style.setProperty('--n3-y', dy.toFixed(2) + 'px');
  }

  function fineEvent(event) {
    return event.pointerType === 'mouse' || event.pointerType === 'pen';
  }

  function track(event) {
    if (reduced.matches || !fine.matches || !fineEvent(event)) return;
    const next = stageOf(event.target);
    if (next !== stage) {
      clearMotion();
      stage = next;
    }
    if (!stage || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    x = event.clientX;
    y = event.clientY;
    if (frame === null) frame = window.requestAnimationFrame(applyMotion);
  }

  function leave(event) {
    if (stage && fineEvent(event) && stageOf(event.target) === stage &&
        stageOf(event.relatedTarget) !== stage) {
      clearMotion();
    }
  }

  function pulse(event) {
    if (reduced.matches) return;
    const tapped = stageOf(event.target);
    if (!tapped || !tapped.isConnected) return;
    const layer = tapped.querySelector(ART) || tapped.querySelector(PROPS);
    if (!layer || typeof layer.animate !== 'function') return;
    if (effect) effect.cancel();
    // Individual scale does not replace the layer's CSS translate/transform.
    const animation = layer.animate([
      { scale: '1' },
      { scale: '1.024', offset: 0.4 },
      { scale: '1' }
    ], { duration: 260, easing: 'ease-out' });
    effect = animation;
    const forget = () => {
      if (effect === animation) effect = null;
    };
    animation.onfinish = forget;
    animation.oncancel = forget;
  }

  function motionPreferenceChanged() {
    if (reduced.matches || !fine.matches) clearMotion();
    if (reduced.matches && effect) {
      effect.cancel();
      effect = null;
    }
  }

  function subscribeToPreference(query) {
    if (query.addEventListener) query.addEventListener('change', motionPreferenceChanged);
    else if (query.addListener) query.addListener(motionPreferenceChanged);
  }

  const passive = { passive: true };
  document.addEventListener('pointermove', track, passive);
  document.addEventListener('pointerout', leave, passive);
  document.addEventListener('pointercancel', leave, passive);
  document.addEventListener('click', pulse, passive);
  window.addEventListener('blur', clearMotion);
  subscribeToPreference(reduced);
  subscribeToPreference(fine);
})();
