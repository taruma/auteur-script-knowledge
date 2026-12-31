/* You, Everywhere runtime — Deterministic async mount entrypoint.
 * Fetches external JSON payloads (assets/ye-data/*.json) first, then mounts every widget in order.
 * Load strictly last after all other assets/ye/*.js deferred scripts.
 */
(async () => {
  const YE = window.YE;
  if (!YE) {
    console.error('You, Everywhere runtime failed to initialize: window.YE is missing.');
    return;
  }

  if (YE.preloadData) await YE.preloadData();
  else YE.loadRuns?.();

  document.querySelectorAll('.ye-run-card[data-ye-run]').forEach((mount) => {
    if (mount.closest('.ye-run-pair')) return;
    YE.mountSingleRunCard?.(mount, mount.dataset.yeRun);
  });

  document.querySelectorAll('.ye-run-pair[data-ye-pair]').forEach((mount) => {
    YE.mountRunPair?.(mount);
  });

  document.querySelectorAll('[data-ye-grid]').forEach((mount) => {
    YE.mountArithmeticGrid?.(mount);
  });

  document.querySelectorAll('[data-ye-grid-pair]').forEach((mount) => {
    YE.mountPairedGrid?.(mount);
  });

  document.querySelectorAll('[data-ye-morph]').forEach((mount) => {
    YE.mountPacingMorph?.(mount);
  });

  document.querySelectorAll('[data-ye-dissector]').forEach((mount) => {
    if (mount.closest('[data-ye-dissector-pair]')) return;
    YE.mountPromptDissector?.(mount);
  });

  document.querySelectorAll('[data-ye-dissector-pair]').forEach((mount) => {
    YE.mountDissectorPair?.(mount);
  });

  document.querySelectorAll('[data-ye-pool-proof]').forEach((mount) => {
    YE.mountPoolProof?.(mount);
  });

  document.querySelectorAll('[data-ye-identity-check]').forEach((mount) => {
    YE.mountIdentityCheck?.(mount);
  });

  document.querySelectorAll('[data-ye-emotion-strip]').forEach((mount) => {
    YE.mountEmotionStrip?.(mount);
  });

  document.querySelectorAll('[data-ye-aesthetic-board]').forEach((mount) => {
    YE.mountAestheticBoard?.(mount);
  });

  document.querySelectorAll('[data-ye-wardrobe-matrix]').forEach((mount) => {
    YE.mountWardrobeMatrix?.(mount);
  });

  document.querySelectorAll('[data-ye-polarity-diff]').forEach((mount) => {
    YE.mountPolarityDiff?.(mount);
  });

  document.querySelectorAll('[data-ye-presence-bars]').forEach((mount) => {
    YE.mountPresenceBars?.(mount);
  });

  document.querySelectorAll('[data-ye-color-ribbon]').forEach((mount) => {
    YE.mountColorRibbon?.(mount);
  });

  document.querySelectorAll('[data-ye-boundary-corridor]').forEach((mount) => {
    YE.mountBoundaryCorridor?.(mount);
  });

  document.querySelectorAll('[data-ye-hold-energy]').forEach((mount) => {
    YE.mountHoldEnergy?.(mount);
  });

  document.querySelectorAll('[data-ye-canary-proof]').forEach((mount) => {
    YE.mountCanaryProof?.(mount);
  });

  document.querySelectorAll('[data-ye-emotion-arc]').forEach((mount) => {
    YE.mountEmotionArc?.(mount);
  });

  document.querySelectorAll('[data-ye-chroma-leak]').forEach((mount) => {
    YE.mountChromaLeak?.(mount);
  });

  document.querySelectorAll('[data-ye-aspect-stage]').forEach((mount) => {
    YE.mountAspectStage?.(mount);
  });

  document.querySelectorAll('[data-ye-r6-hold-motion]').forEach((mount) => {
    YE.mountR6HoldMotion?.(mount);
  });

  document.querySelectorAll('[data-ye-occlusion-strip]').forEach((mount) => {
    YE.mountOcclusionStrip?.(mount);
  });

  document.querySelectorAll('[data-ye-r6-seed-matrix]').forEach((mount) => {
    YE.mountR6SeedMatrix?.(mount);
  });

  document.querySelectorAll('[data-ye-r6-seed-durations]').forEach((mount) => {
    YE.mountR6SeedDurations?.(mount);
  });

  document.querySelectorAll('[data-ye-r7-durations]').forEach((mount) => {
    YE.mountR7DurationProfile?.(mount);
  });

  document.querySelectorAll('[data-ye-r7-audio-ruler]').forEach((mount) => {
    YE.mountR7AudioRuler?.(mount);
  });

  document.querySelectorAll('[data-ye-r7-lipsync]').forEach((mount) => {
    YE.mountR7LipSync?.(mount);
  });

  document.querySelectorAll('[data-ye-r7-palette]').forEach((mount) => {
    YE.mountR7Palette?.(mount);
  });

  document.querySelectorAll('[data-ye-r7-wardrobe]').forEach((mount) => {
    YE.mountR7WardrobeLedger?.(mount);
  });

  document.querySelectorAll('[data-ye-r8-tempo]').forEach((mount) => {
    YE.mountR8Tempo?.(mount);
  });

  document.querySelectorAll('[data-ye-r8-cast-stage]').forEach((mount) => {
    YE.mountR8CastStage?.(mount);
  });

  document.querySelectorAll('[data-ye-r9-tempo]').forEach((mount) => {
    YE.mountR9Tempo?.(mount);
  });

  document.querySelectorAll('[data-ye-r9-bridge]').forEach((mount) => {
    YE.mountR9Bridge?.(mount);
  });

  document.querySelectorAll('[data-ye-r9-foley]').forEach((mount) => {
    YE.mountR9FoleyBoard?.(mount);
  });

  document.querySelectorAll('[data-ye-r9-cast-stage]').forEach((mount) => {
    YE.mountR9CastStage?.(mount);
  });
})();
