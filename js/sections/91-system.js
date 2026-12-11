/* Editorial system: chapter rows, figure captions, two-column body text, running chapter indicator.
   Runs at parse time (before TS start), so everything it adds is measured by ScrollTrigger. */
(() => {
  const { $, $$ } = TS;
  const CH = [
    ['ch-preface', 'Предисловие', '1959'],
    ['ch-horizon', 'Новый горизонт', '1931—1939'],
    ['ch-war', 'Испытание войной', '1939—1955'],
    ['ch-alien', 'Чужак в Америке', '1949—1958'],
    ['ch-boom', 'Маркетинговый бум', '1959—1966'],
    ['ch-generation', 'Символ поколения', '1960—1972'],
    ['ch-epilogue', 'Эпилог', '1972—2003'],
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const live = [];
  CH.forEach(([id, title, years], i) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    $$('.label', sec).forEach((l) => { if (l.textContent.trim() === title) l.remove(); });
    const cs = getComputedStyle(sec);
    const row = document.createElement('div');
    row.className = 'chap';
    row.style.background = cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? '' : cs.backgroundColor;
    row.style.color = cs.color;
    row.innerHTML = `<span>(${pad(i + 1)})</span><span>${title}</span><span>${years}</span><span>${pad(i + 1)} / ${pad(CH.length)}</span>`;
    sec.parentNode.insertBefore(row, sec);
    live.push({ row, n: i + 1, title });
  });

  /* captions under photographs, numbered through the page */
  let fig = 0;
  $$('.flow figure.ph').forEach((f) => {
    const img = $('img', f);
    if (!img || !img.alt || f.closest('.preface, .horizon__people')) return;
    const v = (k) => parseFloat(f.style.getPropertyValue(k)) || 0;
    const cap = document.createElement('p');
    cap.className = 'cap abs fade';
    cap.style.setProperty('--x', v('--x'));
    cap.style.setProperty('--y', v('--y') + v('--h') + 12);
    cap.innerHTML = `<b>Рис. ${pad(++fig)}</b>${img.alt}`;
    f.parentNode.insertBefore(cap, f.nextSibling);
  });
  const old = $('.horizon__cap'); if (old) old.remove();

  /* small print carries the order: reading paragraphs are numbered chapter.paragraph, posters and photos are named */
  let chapN = 0, parN = 0;
  $$('main > *').forEach((node) => {
    const k = CH.findIndex((c) => c[0] === node.id);
    if (k >= 0) { chapN = k + 1; parN = 0; }
    if (!chapN) return;
    $$('p.t20[style*="--w"], p.t32[style*="--w"]', node).forEach((p) => {
      if (p.matches('.whisper, .finale__end, .cap, .label') || p.textContent.trim().length < 80) return;
      const n = document.createElement('span');
      n.className = 'pn'; n.setAttribute('aria-hidden', 'true');
      n.textContent = `(${chapN}.${++parN})`;
      p.insertBefore(n, p.firstChild);
    });
  });
  $$('.poster-thumb__cap').forEach((c) => { c.textContent = /фото/i.test(c.textContent) ? '(Фото) Смотреть' : '(Плакат) Смотреть'; });
  $$('.cap b').forEach((b) => { b.textContent = b.textContent.replace('Рис. ', '(Фото) '); });

  /* measure: wide 20px paragraphs become two columns */
  $$('p.t20').forEach((p) => { if (parseFloat(p.style.getPropertyValue('--w')) >= 800) p.classList.add('cols2'); });

  /* running indicator */
  const chrome = $('.chrome');
  if (chrome && live.length) {
    const ind = document.createElement('p');
    ind.className = 'chrome__chap off';
    chrome.appendChild(ind);
    let cur = -1;
    const upd = () => {
      let k = -1;
      live.forEach((c, i) => { if (c.row.getBoundingClientRect().top < window.innerHeight * 0.5) k = i; });
      const end = $('.foot'); if (end && end.getBoundingClientRect().top < window.innerHeight * 0.5) k = -1;
      if (k === cur) return;
      cur = k;
      ind.classList.toggle('off', k < 0);
      if (k >= 0) ind.innerHTML = `<i>${pad(live[k].n)} / ${pad(live.length)}</i><span>${live[k].title}</span>`;
    };
    /* construction mode: shows the eight columns everything hangs on (also key G) */
    const g = document.createElement('button');
    g.className = 'chrome__grid';
    g.type = 'button';
    const paint = () => { g.innerHTML = `<span>(Сетка)</span><b>${document.body.classList.contains('show-grid') ? 'Вкл' : 'Выкл'}</b>`; };
    g.addEventListener('click', () => { document.body.classList.toggle('show-grid'); paint(); });
    window.addEventListener('keydown', () => setTimeout(paint, 0));
    paint();
    chrome.appendChild(g);
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('load', upd);
  }
})();
