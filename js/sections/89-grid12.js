/* Grid: 12 columns, 20 gutters, 30 margins at 1440 (column pitch 116.67).
   The chapters were first laid out on 8 columns (20 margin, 175 pitch). This pass re-hangs every block on the
   12-column lines before anything is measured: left edges land on a column start, right edges on a column end.
   New markup should use the 12-column values directly: 30, 146.67, 263.33, 380, 496.67, 613.33, 730, 846.67,
   963.33, 1080, 1196.67, 1313.33. */
(() => {
  const P = 350 / 3, M = 30, G = 20;
  const start = (k) => M + k * P;                  // left edge of column k (0..11)
  // old 8-column line -> new column start (left edges) / new column end (right edges)
  const L = [[20, start(0)], [195, start(1)], [370, start(3)], [545, start(4)], [720, start(6)], [895, start(7)], [1070, start(9)], [1245, start(10)], [1420, 1410]];
  const R = [[195, start(2) - G], [370, start(3) - G], [545, start(5) - G], [720, start(6) - G], [895, start(8) - G], [1070, start(9) - G], [1245, start(11) - G], [1420, 1410], [1400, 1410]];
  const near = (T, v) => T.find((a) => Math.abs(a[0] - v) <= 4);
  const num = (el, k) => { const v = parseFloat(el.style.getPropertyValue(k)); return Number.isFinite(v) ? v : null; };
  const leftDelta = (x) => { let d = L[0][1] - L[0][0]; for (const a of L) if (a[0] <= x + 4) d = a[1] - a[0]; return d; };
  const round = (v) => Math.round(v * 100) / 100;

  const els = [...document.querySelectorAll('[style*="--x"]')].filter((el) => {
    if (el.classList.contains('giant')) return false;
    const x = num(el, '--x');
    if (x === null || x < 16 || x > 1424) return false;
    const outer = el.parentElement && el.parentElement.closest('[style*="--x"]');
    return !(outer && num(outer, '--x'));            // nested coordinates are relative: leave them
  });
  const plan = els.map((el) => {
    const x = num(el, '--x'), y = num(el, '--y'), w = num(el, '--w');
    const a = near(L, x);
    let nx;
    if (a) nx = a[1];
    else if (el.dataset.grid === 'follow') nx = x + 10; // set by hand: follows a block on an even line
    else {
      // a word that continues a line keeps its distance to the block it follows
      let partner = null;
      [...el.parentElement.children].forEach((s) => {
        if (s === el || !s.style) return;
        const sx = num(s, '--x'), sy = num(s, '--y');
        if (sx === null || sy === null || y === null || Math.abs(sy - y) > 2 || sx >= x || !near(L, sx)) return;
        if (!partner || sx > partner) partner = sx;
      });
      nx = x + (partner !== null ? near(L, partner)[1] - partner : leftDelta(x));
    }
    let nw = null;
    if (w !== null && a) { const r = near(R, x + w); if (r) nw = r[1] - nx; }
    return { el, nx, nw };
  });
  plan.forEach(({ el, nx, nw }) => {
    el.style.setProperty('--x', round(nx));
    if (nw !== null && nw > 0) el.style.setProperty('--w', round(nw));
  });
  // indents of headline lines
  document.querySelectorAll('[style*="--in"]').forEach((el) => { const a = near(L, num(el, '--in')); if (a) el.style.setProperty('--in', round(a[1])); });

  // the visible grid (key G or the header switch)
  const g = document.querySelector('.gridlines');
  if (g) { g.innerHTML = '<i></i>'.repeat(12); g.classList.add('gridlines--12'); }
})();
