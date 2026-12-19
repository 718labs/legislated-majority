'use strict';
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];

/* ---------- helpers ---------- */
function interp(anchors, year, cols) {
  if (year <= anchors[0][0]) return anchors[0].slice(1, 1 + cols);
  const last = anchors[anchors.length - 1];
  if (year >= last[0]) return last.slice(1, 1 + cols);
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i], b = anchors[i + 1];
    if (year >= a[0] && year <= b[0]) {
      const t = (year - a[0]) / (b[0] - a[0]);
      const out = [];
      for (let c = 1; c <= cols; c++) out.push(a[c] + (b[c] - a[c]) * t);
      return out;
    }
  }
}
function setupCanvas(cv) {
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth || cv.parentElement.clientWidth, h = +cv.getAttribute('height');
  if (cv._w !== w || cv._h !== h) {
    cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
    cv._w = w; cv._h = h;
  }
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return [ctx, w, h];
}
const fmtK = v => v >= 100 ? Math.round(v) + 'k' : (Math.round(v * 10) / 10) + 'k';

/* ---------- scroll progress + reveal ---------- */
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
}, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.08 });
$$('.reveal').forEach(el => io.observe(el));

/* ---------- 1. hero stacked area ---------- */
const heroCv = $('#hero-chart');
let heroMode = 'share', heroYear = 2020, heroAnim = null;
$('#hero-legend').innerHTML = DATA.groups.map(g =>
  `<span><i class="sw" style="background:${g.color}"></i>${g.label}</span>`).join('') +
  `<span><i class="sw" style="background:#8e2f2f"></i>Door closed</span><span><i class="sw" style="background:#2e7d4f"></i>Door opened</span>`;

function drawHero(uptoYear) {
  const [ctx, W, H] = setupCanvas(heroCv);
  const pad = { l: 44, r: 12, t: 26, b: 30 }, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const x = y => pad.l + (y - 1790) / (2020 - 1790) * iw;
  const maxRaw = 331.4;
  const yv = v => heroMode === 'share' ? pad.t + ih - v / 100 * ih : pad.t + ih - v / maxRaw * ih;
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#6b7280'; ctx.strokeStyle = 'rgba(120,120,120,.25)';
  const ticks = heroMode === 'share' ? [0, 25, 50, 75, 100] : [0, 100, 200, 300];
  ticks.forEach(t => {
    ctx.beginPath(); ctx.moveTo(pad.l, yv(t)); ctx.lineTo(W - pad.r, yv(t)); ctx.stroke();
    ctx.fillText(heroMode === 'share' ? t + '%' : t + 'M', 6, yv(t) + 4);
  });
  for (let yr = 1800; yr <= 2020; yr += 40) ctx.fillText(yr, x(yr) - 12, H - 8);
  // stacked layers, bottom = white
  const years = [];
  for (let y = 1790; y <= uptoYear; y += 2) years.push(y);
  if (years[years.length - 1] !== uptoYear) years.push(uptoYear);
  const series = years.map(y => {
    const v = interp(DATA.popShare, y, 6);
    const shares = v.slice(0, 5), total = v[5];
    return heroMode === 'share' ? shares : shares.map(s => s / 100 * total);
  });
  for (let g = 0; g < 5; g++) {
    ctx.beginPath();
    years.forEach((y, i) => {
      let cum = 0; for (let k = 0; k <= g; k++) cum += series[i][k];
      i === 0 ? ctx.moveTo(x(y), yv(cum)) : ctx.lineTo(x(y), yv(cum));
    });
    for (let i = years.length - 1; i >= 0; i--) {
      let cum = 0; for (let k = 0; k < g; k++) cum += series[i][k];
      ctx.lineTo(x(years[i]), yv(cum));
    }
    ctx.closePath(); ctx.fillStyle = DATA.groups[g].color; ctx.globalAlpha = .92; ctx.fill(); ctx.globalAlpha = 1;
  }
  // law markers
  DATA.heroLaws.filter(l => l.year <= uptoYear).forEach(l => {
    ctx.strokeStyle = l.type === 'closed' ? '#8e2f2f' : '#2e7d4f'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x(l.year), pad.t); ctx.lineTo(x(l.year), pad.t + ih); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle; ctx.save();
    ctx.translate(x(l.year) + 4, pad.t + ih - 6); ctx.rotate(-Math.PI / 2);
    ctx.font = 'bold 11px sans-serif'; ctx.fillText(l.label, 0, 0); ctx.restore();
  });
  $('#hero-year').textContent = Math.round(uptoYear);
}
drawHero(2020);
addEventListener('resize', () => drawHero(heroYear));
$('#hero-play').addEventListener('click', () => {
  if (heroAnim) { cancelAnimationFrame(heroAnim); heroAnim = null; $('#hero-play').textContent = '▶ Play 1790 → 2020'; return; }
  $('#hero-play').textContent = '⏸ Pause';
  let y = heroYear >= 2020 ? 1790 : heroYear, last = performance.now();
  const step = now => {
    y += (now - last) / 1000 * 15; last = now; heroYear = y;
    if (y >= 2020) { y = 2020; heroYear = 2020; drawHero(y); heroAnim = null; $('#hero-play').textContent = '▶ Play 1790 → 2020'; return; }
    drawHero(y); heroAnim = requestAnimationFrame(step);
  };
  drawHero(y); heroAnim = requestAnimationFrame(step);
});
$('#hero-toggle').addEventListener('click', e => {
  heroMode = heroMode === 'share' ? 'raw' : 'share';
  e.target.textContent = heroMode === 'share' ? 'Show raw population' : 'Show share (%)';
  drawHero(2020);
});

/* ---------- 2. law cards + matrix ---------- */
$('#law-cards').innerHTML = DATA.laws.map(l => `
  <article class="law-card ${l.type}" data-tags="${l.tags.join(' ')}">
    <div class="yr">${l.year}</div><h4>${l.name}</h4>
    <p class="who">${l.who}</p><p>${l.effect}</p>
  </article>`).join('');
$('#law-filters').addEventListener('click', e => {
  const btn = e.target.closest('[data-filter]'); if (!btn) return;
  $$('#law-filters .chip').forEach(c => c.classList.toggle('active', c === btn));
  const f = btn.dataset.filter;
  $$('.law-card').forEach(card =>
    card.classList.toggle('hide', f !== 'all' && !card.dataset.tags.split(' ').includes(f)));
});
(function matrix() {
  const dec = DATA.matrixDecades;
  let html = '<tr><th></th>' + dec.map(d => `<th>${d}s</th>`).join('') + '</tr>';
  DATA.matrix.forEach((row, i) => {
    html += `<tr data-row="${i}"><td class="grp">${row.group}</td>` + dec.map(d => {
      let st = d + 9 >= row.from ? 'yes' : 'no';
      if (row.special && row.special[d] !== undefined) st = row.special[d] === 2 ? 'part' : 'no';
      return `<td class="${st}" title="${row.group}, ${d}s"></td>`;
    }).join('') + '</tr>';
  });
  $('#matrix').innerHTML = html;
  $('#matrix').addEventListener('click', e => {
    const tr = e.target.closest('tr[data-row]'); if (!tr) return;
    const row = DATA.matrix[+tr.dataset.row];
    $('#matrix-note').textContent = row.group + ' — ' + row.note;
  });
})();

/* ---------- 3. bar chart race ---------- */
const raceEl = $('#race-chart');
function arrivalsAt(year) {
  const a = DATA.arrivals; const vals = {};
  const keys = new Set(); a.forEach(([, o]) => Object.keys(o).forEach(k => keys.add(k)));
  keys.forEach(k => {
    const pts = a.map(([y, o]) => [y, o[k] || 0]);
    vals[k] = interp(pts, year, 1)[0];
  });
  return Object.entries(vals).filter(([, v]) => v > 0.5).sort((x, y) => y[1] - x[1]).slice(0, 10);
}
let raceOrder = '';
function drawRace(year) {
  const rows = arrivalsAt(year);
  const max = Math.max(...rows.map(r => r[1]), 1);
  const order = rows.map(r => r[0]).join('|');
  if (order !== raceOrder) {
    raceOrder = order;
    raceEl.innerHTML = rows.map(([name, v]) => `
    <div class="race-row" data-name="${name}"><span>${name}</span>
      <div class="bar" style="width:${(v / max * 100).toFixed(1)}%;background:${DATA.countryColors[name] || '#9a9a9a'}"></div>
      <span class="val">${fmtK(v)}</span></div>`).join('');
  } else {
    rows.forEach(([name, v]) => {
      const row = raceEl.querySelector(`[data-name="${name}"]`);
      if (!row) return;
      row.querySelector('.bar').style.width = (v / max * 100).toFixed(1) + '%';
      row.querySelector('.val').textContent = fmtK(v);
    });
  }
  $('#race-year').textContent = Math.round(year);
}
drawRace(1820);
let raceAnim = null;
$('#race-play').addEventListener('click', () => {
  if (raceAnim) { cancelAnimationFrame(raceAnim); raceAnim = null; $('#race-play').textContent = '▶ Play 1820 → 2023'; return; }
  $('#race-play').textContent = '⏸ Pause';
  let y = 1820, last = performance.now();
  const step = now => {
    y += (now - last) / 1000 * 6; last = now;
    if (y >= 2023) { drawRace(2023); raceAnim = null; $('#race-play').textContent = '▶ Play 1820 → 2023'; return; }
    drawRace(y); raceAnim = requestAnimationFrame(step);
  };
  raceAnim = requestAnimationFrame(step);
});

/* quota dumbbells */
(function quota() {
  const max = 283738;
  $('#quota-chart').innerHTML =
    '<div class="legend"><span><i class="sw" style="background:#cbbf9f"></i>Arrivals in 1914</span>' +
    '<span><i class="sw" style="background:#8e2f2f"></i>Annual quota under 1924 law</span></div>' +
    DATA.quota.map(([name, q, arr]) => `
    <div class="quota-row"><span>${name}</span><div class="quota-track">
      <div class="arr" style="width:${arr / max * 100}%"></div>
      <span style="left:calc(${arr / max * 100}% + 6px);top:0">${arr.toLocaleString()}</span>
      <div class="quo" style="width:${q / max * 100}%"></div>
      <span style="left:calc(${q / max * 100}% + 6px);top:1.25rem">${q === 0 ? '0 — excluded' : q.toLocaleString()}</span>
    </div></div>`).join('');
})();

/* slope mini-charts */
(function slopes() {
  $('#slope-chart').innerHTML = DATA.slopes.map(s => {
    const W = 260, H = 150, max = s.before;
    const y1 = 18, y2 = H - 30 - (s.after / max) * (H - 60);
    return `<div class="slope-card"><h4>${s.title}</h4>
      <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${s.group} fell from ${s.before.toLocaleString()} to ${s.after.toLocaleString()}">
        <line x1="60" y1="${y1}" x2="200" y2="${y2}" stroke="#8e2f2f" stroke-width="3"/>
        <circle cx="60" cy="${y1}" r="5" fill="#8e2f2f"/><circle cx="200" cy="${y2}" r="5" fill="#8e2f2f"/>
        <text x="60" y="${y1 - 8}" text-anchor="middle" font-size="12" font-weight="bold">${s.before.toLocaleString()}</text>
        <text x="200" y="${y2 - 8}" text-anchor="middle" font-size="12" font-weight="bold">${s.after.toLocaleString()}</text>
        <text x="60" y="${H - 8}" text-anchor="middle" font-size="11">${s.beforeLabel}</text>
        <text x="200" y="${H - 8}" text-anchor="middle" font-size="11">${s.afterLabel}</text>
      </svg><p class="note">${s.group} per year, before vs. after.</p></div>`;
  }).join('');
})();

/* ---------- 4. origins + foreign-born ---------- */
function drawOrigins(key) {
  $('#origins-chart').innerHTML = DATA.origins[key].map(([name, v, color]) => `
    <div class="origin-row"><span>${name}</span>
      <div class="bar" style="width:${v}%;background:${color}"></div>
      <span class="val">${v}%</span></div>`).join('');
}
drawOrigins('y1960');
$$('[data-origins]').forEach(btn => btn.addEventListener('click', () => {
  $$('[data-origins]').forEach(b => b.classList.toggle('active', b === btn));
  drawOrigins(btn.dataset.origins);
}));

function lineChart(cv, anchors, opts) {
  const [ctx, W, H] = setupCanvas(cv);
  const pad = { l: 44, r: 14, t: 18, b: 28 }, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const x0 = anchors[0][0], x1 = anchors[anchors.length - 1][0];
  const x = y => pad.l + (y - x0) / (x1 - x0) * iw;
  const yv = v => pad.t + ih - v / opts.max * ih;
  ctx.font = '11px sans-serif';
  opts.ticks.forEach(t => {
    ctx.strokeStyle = 'rgba(140,140,140,.3)'; ctx.beginPath();
    ctx.moveTo(pad.l, yv(t)); ctx.lineTo(W - pad.r, yv(t)); ctx.stroke();
    ctx.fillStyle = opts.axis; ctx.fillText(opts.tickFmt(t), 4, yv(t) + 4);
  });
  anchors.forEach(([y]) => { if (y % 40 === 10 || y === x1) { ctx.fillStyle = opts.axis; ctx.fillText(y, x(y) - 12, H - 6); } });
  if (opts.area) {
    ctx.beginPath(); ctx.moveTo(x(x0), yv(0));
    anchors.forEach(([y, v]) => ctx.lineTo(x(y), yv(v)));
    ctx.lineTo(x(x1), yv(0)); ctx.closePath();
    ctx.fillStyle = opts.color; ctx.globalAlpha = .3; ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  anchors.forEach(([y, v], i) => i === 0 ? ctx.moveTo(x(y), yv(v)) : ctx.lineTo(x(y), yv(v)));
  ctx.strokeStyle = opts.color; ctx.lineWidth = 2.6; ctx.stroke();
  (opts.labels || []).forEach(([y, v, text]) => {
    ctx.fillStyle = opts.color; ctx.beginPath(); ctx.arc(x(y), yv(v), 4, 0, 7); ctx.fill();
    ctx.font = 'bold 11px sans-serif'; ctx.fillText(text, x(y) - 20, yv(v) - 10); ctx.font = '11px sans-serif';
  });
}
lineChart($('#fb-chart'), DATA.foreignBorn, {
  max: 16, ticks: [0, 5, 10, 15], tickFmt: t => t + '%', color: '#c9a227', axis: '#aeb9c6', area: true,
  labels: [[1890, 14.8, '1890: 14.8%'], [1970, 4.7, '1970: 4.7%'], [2023, 14.3, '2023: 14.3%']]
});

/* ---------- 5. projections + enforcement ---------- */
$('#proj-legend').innerHTML = [
  ['White (non-Hispanic)', '#c9a227'], ['Hispanic / Latino', '#1f8a7a'],
  ['Asian American', '#b03a3a'], ['Black American', '#4a6fa5']
].map(([l, c]) => `<span><i class="sw" style="background:${c}"></i>${l}</span>`).join('');
(function proj() {
  const cv = $('#proj-chart'), [ctx, W, H] = setupCanvas(cv);
  const pad = { l: 44, r: 14, t: 18, b: 28 }, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const x = y => pad.l + (y - 2020) / 45 * iw, yv = v => pad.t + ih - v / 65 * ih;
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#6b7280';
  [0, 20, 40, 60].forEach(t => {
    ctx.strokeStyle = 'rgba(120,120,120,.25)'; ctx.beginPath();
    ctx.moveTo(pad.l, yv(t)); ctx.lineTo(W - pad.r, yv(t)); ctx.stroke();
    ctx.fillText(t + '%', 10, yv(t) + 4);
  });
  [2020, 2035, 2050, 2065].forEach(y => ctx.fillText(y, x(y) - 12, H - 6));
  // uncertainty band around white line (±3 pts by 2065)
  ctx.beginPath();
  DATA.projection.forEach(([y, w], i) => { const b = (y - 2020) / 45 * 3; i === 0 ? ctx.moveTo(x(y), yv(w + b)) : ctx.lineTo(x(y), yv(w + b)); });
  [...DATA.projection].reverse().forEach(([y, w]) => { const b = (y - 2020) / 45 * 3; ctx.lineTo(x(y), yv(w - b)); });
  ctx.closePath(); ctx.fillStyle = '#c9a227'; ctx.globalAlpha = .22; ctx.fill(); ctx.globalAlpha = 1;
  const cols = ['#c9a227', '#1f8a7a', '#b03a3a', '#4a6fa5'];
  for (let g = 0; g < 4; g++) {
    ctx.beginPath();
    DATA.projection.forEach((row, i) => i === 0 ? ctx.moveTo(x(row[0]), yv(row[g + 1])) : ctx.lineTo(x(row[0]), yv(row[g + 1])));
    ctx.strokeStyle = cols[g]; ctx.lineWidth = 2.8; ctx.stroke();
    const last = DATA.projection[DATA.projection.length - 1];
    ctx.fillStyle = cols[g]; ctx.font = 'bold 12px sans-serif';
    ctx.fillText(last[g + 1] + '%', x(2065) - 34, yv(last[g + 1]) - 6); ctx.font = '11px sans-serif';
  }
  // plurality crossover marker ~2044.5 where white crosses 50
  ctx.strokeStyle = '#8e2f2f'; ctx.setLineDash([5, 4]); ctx.beginPath();
  ctx.moveTo(x(2044.5), pad.t); ctx.lineTo(x(2044.5), pad.t + ih); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#8e2f2f'; ctx.font = 'bold 11px sans-serif';
  ctx.fillText('~2044–45: plurality', x(2044.5) - 40, pad.t + 12);
})();
lineChart($('#removals-chart'), DATA.removals, {
  max: 480, ticks: [0, 150, 300, 450], tickFmt: t => t + 'k', color: '#8e2f2f', axis: '#6b7280', area: true,
  labels: [[2013, 438, '2013 peak: 438k'], [2021, 59, '2021: 59k'], [2024, 271, '2024: 271k']]
});
(function detention() {
  const cv = $('#detention-chart'), [ctx, W, H] = setupCanvas(cv);
  const pad = { l: 44, r: 14, t: 22, b: 28 }, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const n = DATA.detention.length, bw = iw / n * .62;
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#6b7280';
  [0, 20, 40, 60].forEach(t => {
    const y = pad.t + ih - t / 70 * ih;
    ctx.strokeStyle = 'rgba(120,120,120,.25)'; ctx.beginPath();
    ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke(); ctx.fillText(t + 'k', 10, y + 4);
  });
  DATA.detention.forEach(([y, v], i) => {
    const bx = pad.l + iw / n * i + (iw / n - bw) / 2;
    const bh = v / 70 * ih;
    ctx.fillStyle = y === 2025 ? '#8e2f2f' : '#4a6fa5';
    ctx.fillRect(bx, pad.t + ih - bh, bw, bh);
    ctx.fillStyle = '#0e1a2b'; ctx.font = 'bold 11px sans-serif';
    ctx.fillText(v + 'k', bx + bw / 2 - 12, pad.t + ih - bh - 5);
    ctx.font = '11px sans-serif'; ctx.fillStyle = '#6b7280';
    ctx.fillText(y, bx + bw / 2 - 12, H - 6);
  });
})();

/* redraw canvases on resize (debounced) */
let rsz, lastW = innerWidth;
addEventListener('resize', () => {
  clearTimeout(rsz);
  rsz = setTimeout(() => { if (Math.abs(innerWidth - lastW) > 80) location.reload(); }, 400);
});
