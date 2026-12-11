/* 11 Эпилог */
(() => {
  const anchor = document.querySelector('[data-car="epilogue"]');
  // parked next to "больше, чем машина", turning slowly as you read
  TS.carZone(1100, (c) => {
    const a = anchor.getBoundingClientRect();
    if (a.top > c.vh * 2.2 || a.top < -c.vh * 5) return null;
    const sp = c.clamp01((c.vh * 1.6 - a.top) / (c.vh * 2.4));
    return { x: a.left, y: a.top, w: 470 * c.u, yaw: -0.95 + sp * 1.1, pitch: 0.1, weight: c.smooth(0.05, 0.4, sp),
      reveal: 1 - c.smooth(-c.vh * 0.6, -c.vh * 1.2, a.top) };
  });
})();
