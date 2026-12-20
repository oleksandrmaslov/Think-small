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
    ['ch-generation', 'Символ поколения', '1960—2003'],
    ['ch-epilogue', 'Эпилог', '1959'],
  ];
  CH.forEach((c) => { c[1] = TS.t(c[1]); });
  TS.chapters = CH;
  const pad = (n) => String(n).padStart(2, '0');
  const live = [];
  CH.forEach(([id, title, years], i) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    $$('.label', sec).forEach((l) => { if (l.textContent.trim() === title) l.remove(); });
    // The row takes the paper the chapter opens on: a full-width plate at the very top of the
    // section (the factory sheet in 02) wins over the section's own colour, so no band shows.
    const clear = (c) => c === 'rgba(0, 0, 0, 0)';
    const plate = [...sec.children].find((c) => c.offsetTop <= 1 && c.offsetWidth >= sec.offsetWidth - 2 && !clear(getComputedStyle(c).backgroundColor));
    const cs = getComputedStyle(plate || sec);
    const row = document.createElement('div');
    row.className = 'chap';
    row.style.background = clear(cs.backgroundColor) ? '' : cs.backgroundColor;
    row.style.color = getComputedStyle(sec).color;
    row.innerHTML = `<span>(${pad(i + 1)})</span><span>${title}</span><span>${years}</span>`;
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
    cap.innerHTML = `<b>${TS.t('Рис.')} ${pad(++fig)}</b>${img.alt}`;
    f.parentNode.insertBefore(cap, f.nextSibling);
  });
  const old = $('.horizon__cap'); if (old) old.remove();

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
      const end = $('.finale'); if (end && end.getBoundingClientRect().top < window.innerHeight * 0.5) k = -1;
      if (k === cur) return;
      cur = k;
      ind.classList.toggle('off', k < 0);
      if (k >= 0) ind.innerHTML = `<i>${pad(live[k].n)} / ${pad(live.length)}</i><span>${live[k].title}</span>`;
    };
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('load', upd);
  }
})();
