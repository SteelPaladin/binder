/* Card artwork: every face is drawn on a canvas, 750 x 1050 units. */
const Cards = (() => {
  const W = 750, H = 1050;
  // main: colour for controls and glows. tint: readable on dark. deep: card body.
  const MEDIA = {
    film: { name: 'Film', plural: 'Films', by: 'Directed by', main: '#d8492f', tint: '#ff8a6f', deep: '#35110b' },
    tv: { name: 'TV', plural: 'TV', by: '', main: '#3f6fe6', tint: '#8fb0ff', deep: '#0e1b40' },
    book: { name: 'Book', plural: 'Books', by: 'Written by', main: '#cf9433', tint: '#f2c272', deep: '#33230a' },
    comic: { name: 'Comic', plural: 'Comics', by: 'Written by', main: '#d43f80', tint: '#ff92bd', deep: '#380f22' },
    album: { name: 'Album', plural: 'Albums', by: '', main: '#8468e0', tint: '#bfaeff', deep: '#1f1740' },
    gig: { name: 'Concert', plural: 'Concerts', by: 'At', main: '#8ba31c', tint: '#d5e97c', deep: '#232a08' },
    fest: { name: 'Festival', plural: 'Festivals', by: '', main: '#1390c4', tint: '#86d5f6', deep: '#07283a' },
    game: { name: 'Game', plural: 'Games', by: 'Developed by', main: '#1f9d88', tint: '#74dcc9', deep: '#08302a' }
  };
  const RARITY = ['Common', 'Uncommon', 'Rare', 'Ultra rare', 'Secret rare'];
  const TEXT = '"Hanken Grotesk", "Helvetica Neue", Arial, sans-serif', DISPLAY = TEXT;

  function rng(str) {
    let h = 1779033703;
    for (const ch of str) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; }
    return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, cols) { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
  function disc(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function poly(c, f, ...p) { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); }
  function ridge(c, w, h, base, amp, f, r, step = 9) {
    c.fillStyle = f; c.beginPath(); c.moveTo(0, h); let x = 0, up = r() > .5; c.lineTo(0, base);
    while (x < w) { x += w / step * (.6 + r() * .8); c.lineTo(x, base + (up ? -1 : .35) * amp * (.4 + r() * .6)); up = !up; }
    c.lineTo(w, h); c.closePath(); c.fill();
  }
  function wave(c, w, h, base, amp, f, r, n = 2) {
    const p = r() * 6; c.fillStyle = f; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) c.lineTo(x, base + Math.sin(x / w * Math.PI * n + p) * amp);
    c.lineTo(w, h); c.closePath(); c.fill();
  }
  function stars(c, w, h, n, r, f = '#fff') { for (let i = 0; i < n; i++) { c.globalAlpha = .35 + r() * .65; disc(c, r() * w, r() * h, .8 + r() * 2, f); } c.globalAlpha = 1; }
  function glow(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

  const PAL = {
    space: [['#120c2b', '#5a2a63', '#f08a5d', '#f7d08a'], ['#04192b', '#0f5264', '#7fd1c7', '#fbe7b2'], ['#1c0a16', '#7a1f35', '#f2674a', '#ffd7a1']],
    city: [['#14213a', '#d0603f', '#0c1220', '#ffd27a'], ['#0d2b33', '#e2a24a', '#07171c', '#ffe9ad'], ['#2a1437', '#e0567a', '#140a1d', '#ffc98a']],
    peaks: [['#29476b', '#f1b48a', '#4d6b86', '#fff0d8'], ['#3b2450', '#ee8f76', '#6b4668', '#ffe3bd'], ['#184a4c', '#d9dba0', '#3f7a70', '#fffbe0']],
    woods: [['#0e1c22', '#58807b', '#0a1215', '#e8e3c4'], ['#240c10', '#a83a2c', '#14070a', '#ffd9b0'], ['#111532', '#566fae', '#090b1c', '#e9eeff']],
    sea: [['#f0705a', '#ffd38a', '#1c5876', '#fff1cf'], ['#234a86', '#f3b2a0', '#143257', '#fff0dc'], ['#1a7484', '#f6e3a8', '#0c4354', '#fffce8']],
    burst: [['#f2b531', '#e8563a', '#23314f', '#fff4d6'], ['#3bb0a4', '#f6d95b', '#c23a4b', '#fffaf0'], ['#ee7fa0', '#fbd1b0', '#2c4aa0', '#fff6ea']],
    blast: [['#2b0f12', '#f0602a', '#160709', '#ffe08a'], ['#101c33', '#e8a13b', '#090f1d', '#fff0b8']],
    desert: [['#e5673f', '#fbd08a', '#9c3f2b', '#fff0c6'], ['#2d3a6b', '#ef9e6c', '#57304a', '#ffe7ba'], ['#4aa0b0', '#f7dfa9', '#b5653a', '#fffbe6']],
    hills: [['#79bfd4', '#f8edc2', '#4f8f52', '#fffdf0'], ['#ee9d6a', '#fce3a6', '#7c7a35', '#fff8e0'], ['#5f86c4', '#f7cfc3', '#3d6f63', '#fff4ec']],
    blocks: [['#18324b', '#2f6d86', '#f2784b', '#f8dfae'], ['#3a1d3f', '#87406a', '#f3b04d', '#fde9c6'], ['#e9dfc9', '#f6efdf', '#d9523c', '#2b5876']],
    road: [['#2a2350', '#f0805c', '#1a1530', '#ffe0a0'], ['#24596b', '#f5cf93', '#15323d', '#fff4d0'], ['#5a1c2c', '#f2a45a', '#2c0d17', '#ffecc0']],
    deep: [['#0d6e88', '#04202f', '#021019', '#bdf3ea'], ['#17508f', '#0a1638', '#050a1e', '#d3e7ff'], ['#128070', '#052a2b', '#021415', '#eaffd8']],
    room: [['#33202a', '#59323a', '#1a0f15', '#ffcf7d'], ['#1c2d33', '#345258', '#0d171a', '#ffe0a3'], ['#3c2a1a', '#6b4a2b', '#1c1209', '#ffdd9a']]
  };
  // more palettes and small hue shifts so thousands of cards vary
  Object.assign(PAL, {
    discs: [['#e9dcc3', '#d9482f', '#1d2a44', '#e8a93a'], ['#16211f', '#e6b04a', '#d5583f', '#efe6d2'], ['#28356b', '#f08a72', '#f3e3c6', '#5fb3a8']],
    bars: [['#191a26', '#e4564c', '#f0a94b', '#f3e8d2'], ['#efe4cf', '#23435c', '#d8603c', '#e3ad45'], ['#143a3a', '#e7c26a', '#ec7d5c', '#f5eedc']],
    bloom: [['#f0dfcb', '#c9415a', '#253a5e', '#eba046'], ['#1b2440', '#ef8f7a', '#f1cf7d', '#6e8fd8'], ['#2f1c2b', '#e96a53', '#f4c9a4', '#a34b77']],
    arcs: [['#ecdfca', '#27465c', '#db5a3c', '#e9b04c'], ['#1c1b26', '#db4f5f', '#ecc36b', '#5a78c9'], ['#113c40', '#f0dcb4', '#ea7a4f', '#5fae9e']],
    folds: [['#1a1c2e', '#5b4fc0', '#ec7f86', '#f8d9a8'], ['#0f2a33', '#1f7f86', '#e9a463', '#f7ead0'], ['#2d1220', '#b3324f', '#f0894f', '#fbdca4']],
    panel: [['#000000']]
  });
  function shift(hex, d) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, s = M == m ? 0 : (M - m) / (1 - Math.abs(2 * l - 1));
    let h = M == m ? 0 : M == r ? (g - b) / (M - m) % 6 : M == g ? (b - r) / (M - m) + 2 : (r - g) / (M - m) + 4; h = (h * 60 + d + 360) % 360;
    const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4);
  }
  const SCENE = {
    discs(c, w, h, p, r) { c.fillStyle = p[0]; c.fillRect(0, 0, w, h); const R = h * (.26 + r() * .1), x = w * (.36 + r() * .1), y = h * (.42 + r() * .12); disc(c, x, y, R, p[1]); disc(c, x + R * (1 + r() * .3), y + R * (r() - .4) * .8, R * (.7 + r() * .35), p[3] + 'd9'); disc(c, w * (.74 + r() * .14), h * (.2 + r() * .12), R * .3, p[2]); c.strokeStyle = p[2]; c.lineWidth = 3; const q = r(); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x, y, R * (1.12 + i * .1), 2.2 + q, 3.9 + q); c.stroke(); } c.fillStyle = p[2]; c.fillRect(0, h * .86, w, 6); },
    bars(c, w, h, p, r) { c.fillStyle = p[0]; c.fillRect(0, 0, w, h); const n = 11 + Math.floor(r() * 8), b = w * .84 / n, q = r() * 6; for (let i = 0; i < n; i++) { const t = h * (.14 + .52 * Math.abs(Math.sin(i * .47 + q)) + r() * .1), x = w * .08 + i * b; c.fillStyle = [p[1], p[2], p[3]][Math.floor(r() * 3)]; rr(c, x + b * .14, h * .5 - t / 2, b * .72, t, b * .36); c.fill(); } },
    bloom(c, w, h, p, r) { c.fillStyle = p[0]; c.fillRect(0, 0, w, h); c.translate(w * (.42 + r() * .16), h * .5); const n = 6 + Math.floor(r() * 7); for (let L = 0; L < 3; L++) { const R = h * (.62 - L * .18); c.fillStyle = [p[1], p[3], p[2]][L]; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * 6.283 + L * Math.PI / n); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(R * .3, -R * .34, 0, -R); c.quadraticCurveTo(-R * .3, -R * .34, 0, 0); c.fill(); c.restore(); } } disc(c, 0, 0, h * .06, p[0]); },
    arcs(c, w, h, p, r) { const n = 4, s = w / n, m = Math.ceil(h / s); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = i * s, y = j * s, k = Math.floor(r() * 4), a = Math.floor(r() * 4), f = p[(a + 1 + Math.floor(r() * 3)) % 4]; c.fillStyle = p[a]; c.fillRect(x, y, s + 1, s + 1); c.save(); c.beginPath(); c.rect(x, y, s + 1, s + 1); c.clip(); const cx = x + (k % 2) * s, cy = y + (k > 1) * s, t = r(); if (t < .55) { disc(c, cx, cy, s, f); if (t < .25) disc(c, cx, cy, s * .5, p[a]); } else if (t < .75) disc(c, x + s / 2, y + s / 2, s * .34, f); else poly(c, f, [x, y], [x + s, y], [x, y + s]); c.restore(); } },
    folds(c, w, h, p, r) { c.fillStyle = grad(c, 0, 0, w, h, [p[0], p[1]]); c.fillRect(0, 0, w, h); const q = r() * 6; for (let i = 0; i < 9; i++) { const y = h * (.12 + i * .105); c.fillStyle = grad(c, 0, y - 60, w, y + 120, i < 4 ? [p[1], p[2], p[0]] : [p[2], p[3], p[1]]); c.globalAlpha = .82; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 10) c.lineTo(x, y + Math.sin(x / w * 4.2 + q + i * .5) * h * .1 + Math.sin(x / w * 9 + i) * h * .018); c.lineTo(w, h); c.fill(); } c.globalAlpha = 1; },
    panel(c, w, h, p, r) {
      const ink = '#12100f', g = 13, a = h * (.44 + r() * .12), sk = (r() - .5) * 60, v = w * (.38 + r() * .24), mid = a + g / 2 - sk + 2 * sk * v / w, path = q => { c.beginPath(); q.forEach((z, i) => i ? c.lineTo(...z) : c.moveTo(...z)); c.closePath(); };
      c.fillStyle = '#f3ecdc'; c.fillRect(0, 0, w, h); const kinds = ['city', 'woods', 'blast', 'peaks', 'burst', 'desert', 'room', 'space', 'sea'];
      for (const q of [[[g, g], [w - g, g], [w - g, a - g / 2 + sk], [g, a - g / 2 - sk]], [[g, a + g / 2 - sk], [v - g / 2, mid], [v - g / 2 - sk * .5, h - g], [g, h - g]], [[v + g / 2, mid], [w - g, a + g / 2 + sk], [w - g, h - g], [v + g / 2 - sk * .5, h - g]]]) {
        const xs = q.map(z => z[0]), ys = q.map(z => z[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), ww = Math.max(...xs) - x0, hh = Math.max(...ys) - y0, k = kinds.splice(Math.floor(r() * kinds.length), 1)[0], P = PAL[k][Math.floor(r() * PAL[k].length)];
        c.save(); path(q); c.clip(); c.save(); c.translate(x0, y0); SCENE[k](c, ww, hh, P, r); c.restore(); c.globalAlpha = .16; for (let y = y0; y < y0 + hh; y += 9) for (let x = x0 + (Math.round((y - y0) / 9) % 2) * 4.5; x < x0 + ww; x += 9) disc(c, x, y, 2.6 * (y - y0) / hh + .5, ink); c.restore(); path(q); c.lineWidth = 7; c.strokeStyle = ink; c.stroke();
      }
    },
    space(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, w * .4, h, [p[0], p[0], p[1]]); c.fillRect(0, 0, w, h); stars(c, w, h, 110, r);
      const x = w * (.35 + r() * .35), y = h * (.36 + r() * .1), R = Math.min(w, h) * (.2 + r() * .08), a = -.5 + r() * .5;
      const ring = (s, e) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(1, .26); c.lineWidth = R * .2; c.strokeStyle = p[3]; c.beginPath(); c.arc(0, 0, R * 1.65, s, e); c.stroke(); c.lineWidth = R * .05; c.strokeStyle = p[2]; c.beginPath(); c.arc(0, 0, R * 1.9, s, e); c.stroke(); c.restore(); };
      const rings = r() > .4; glow(c, x, y, R * 2.4, p[2] + '66'); if (rings) ring(Math.PI, Math.PI * 2);
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); c.fillStyle = grad(c, x - R, y - R, x + R, y + R, [p[3], p[2], p[1]]); c.fillRect(x - R, y - R, R * 2, R * 2);
      c.globalAlpha = .22; for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? p[0] : p[3]; c.fillRect(x - R, y - R + R * 2 * r(), R * 2, R * .1); } c.globalAlpha = .55; disc(c, x + R * .55, y + R * .5, R * 1.2, p[0] + '88'); c.restore(); c.globalAlpha = 1;
      if (rings) ring(0, Math.PI); disc(c, w * r(), h * .14, R * .16, p[3]);
      c.fillStyle = p[0]; c.beginPath(); c.ellipse(w * .5, h * 1.18, w * .95, h * .36, 0, 0, 7); c.fill(); c.strokeStyle = p[2]; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 6; i++) { c.fillStyle = p[1]; c.beginPath(); c.ellipse(w * r(), h * (.9 + r() * .08), 14 + r() * 30, 5 + r() * 6, 0, 0, 7); c.fill(); }
    },
    city(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, 0, h * .8, [p[0], p[1]]); c.fillRect(0, 0, w, h); const sx = w * (.2 + r() * .6); glow(c, sx, h * .46, h * .4, p[3] + '88'); disc(c, sx, h * .46, h * .11, p[3]);
      [[.62, .28, .35], [.75, .34, .65], [.95, .4, 1]].forEach(([b, amp, k], L) => {
        let x = -10; while (x < w) {
          const bw = w * (.07 + r() * .08), bh = h * amp * (.45 + r() * .75), y = h * b - bh; c.globalAlpha = k; c.fillStyle = L == 0 ? p[0] : p[2]; c.fillRect(x, y, bw, h); if (r() > .7) c.fillRect(x + bw * .45, y - h * .06, 4, h * .06); c.globalAlpha = 1;
          if (L) for (let yy = y + 12; yy < h; yy += 18) for (let xx = x + 9; xx < x + bw - 10; xx += 15) if (r() > .72) { c.fillStyle = r() > .3 ? p[3] : p[1]; c.fillRect(xx, yy, 6, 9); } x += bw + (L == 2 ? 8 : 0);
        }
      });
    },
    peaks(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, 0, h * .7, [p[0], p[1]]); c.fillRect(0, 0, w, h); const x = w * (.25 + r() * .5); disc(c, x, h * .3, h * .09, p[3]);
      c.globalAlpha = .35; ridge(c, w, h, h * .55, h * .2, p[2], r, 6); c.globalAlpha = 1;
      const m = (cx, top, half, base) => { poly(c, p[2], [cx - half, base], [cx, top], [cx + half, base]); poly(c, p[0], [cx, top], [cx + half, base], [cx + half * .15, base], [cx - half * .08, top + (base - top) * .45]); const s = .22; poly(c, p[3], [cx - half * s, top + (base - top) * s], [cx, top], [cx + half * s, top + (base - top) * s], [cx + half * .08, top + (base - top) * s * .8], [cx, top + (base - top) * s * 1.3], [cx - half * .1, top + (base - top) * s * .8]); };
      m(w * (.2 + r() * .1), h * .34, w * .3, h * .85); m(w * (.68 + r() * .12), h * (.22 + r() * .08), w * .4, h * .9); c.globalAlpha = .5; wave(c, w, h, h * .74, h * .025, p[1], r); c.globalAlpha = 1;
      ridge(c, w, h, h * .84, h * .06, p[0], r, 14); if (r() > .45) { const tx = w * (.3 + r() * .3), b = h * .82; c.fillStyle = '#0d1420'; c.fillRect(tx - 14, b - h * .16, 28, h * .2); c.fillRect(tx - 34, b - h * .08, 68, h * .14); poly(c, '#0d1420', [tx - 20, b - h * .16], [tx, b - h * .25], [tx + 20, b - h * .16]); c.fillStyle = p[3]; c.fillRect(tx - 3, b - h * .12, 6, 12); } wave(c, w, h, h * .92, h * .02, '#0d1420', r);
    },
    woods(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, 0, h, [p[0], p[1]]); c.fillRect(0, 0, w, h); const x = w * (.3 + r() * .4), y = h * (.25 + r() * .1); glow(c, x, y, h * .42, p[3] + '77'); disc(c, x, y, h * .12, p[3]);
      const pine = (px, b, t, f) => { for (let i = 0; i < 4; i++) { const k = t * (.13 + i * .055), yy = b - t + t * i * .21; poly(c, f, [px - k, yy + t * .32], [px, yy], [px + k, yy + t * .32]); } c.fillStyle = f; c.fillRect(px - 4, b - t * .1, 8, t * .12); };
      c.globalAlpha = .35; for (let i = 0; i < 16; i++)pine(w * i / 15, h * .8, h * (.25 + r() * .2), p[0]); c.globalAlpha = .25; c.fillStyle = p[3]; c.fillRect(0, h * .72, w, h * .05); c.globalAlpha = 1;
      for (let i = 0; i < 10; i++)pine(w * (i + r() * .6) / 9, h * .96, h * (.32 + r() * .34) * (Math.abs(i / 9 - .5) + .55), p[2]); wave(c, w, h, h * .93, h * .015, p[2], r);
      poly(c, p[1], [w * .5 - 5, h * .86], [w * .5 + 5, h * .86], [w * .62, h], [w * .4, h]);
    },
    sea(c, w, h, p, r) {
      const hz = h * .58; c.fillStyle = grad(c, 0, 0, 0, hz, [p[0], p[1]]); c.fillRect(0, 0, w, hz); const x = w * (.25 + r() * .5); disc(c, x, hz - h * .04, h * .17, p[3]);
      c.globalAlpha = .55; for (let i = 0; i < 6; i++) { const y = h * (.08 + r() * .38), ww = w * (.15 + r() * .3), xx = r() * w; rr(c, xx - ww / 2, y, ww, 12, 6); c.fillStyle = p[3]; c.fill(); } c.globalAlpha = 1;
      c.fillStyle = grad(c, 0, hz, 0, h, [p[2], '#0a1c2c']); c.fillRect(0, hz, w, h); for (let i = 0; i < 15; i++) { const y = hz + 6 + i * (h - hz) / 15, ww = h * .3 * (1 - i / 22) * (.5 + r() * .7); c.fillStyle = p[3]; c.globalAlpha = .85 - i * .045; rr(c, x - ww / 2 + (r() - .5) * 26, y, ww, 5, 2.5); c.fill(); } c.globalAlpha = 1;
      if (r() > .35) { const b = w * (x < w / 2 ? .74 : .24), y = hz + h * .1; poly(c, '#0a1c2c', [b - 48, y], [b + 48, y], [b + 32, y + 20], [b - 34, y + 20]); poly(c, p[3], [b - 2, y - 6], [b - 2, y - 96], [b + 42, y - 6]); poly(c, p[1], [b - 8, y - 6], [b - 8, y - 76], [b - 38, y - 6]); } else { poly(c, '#0a1c2c', [0, h], [0, h * .63], [w * .1, h * .6], [w * .2, h * .75], [w * .34, h * .8], [w * .4, h]); }
    },
    burst(c, w, h, p, r) {
      c.fillStyle = p[0]; c.fillRect(0, 0, w, h); const x = w * (.35 + r() * .3), y = h * (.5 + r() * .2), n = 14; for (let i = 0; i < n; i++) { const a = i / n * 6.283; poly(c, p[1], [x, y], [x + Math.cos(a) * 2000, y + Math.sin(a) * 2000], [x + Math.cos(a + .22) * 2000, y + Math.sin(a + .22) * 2000]); }
      const R = Math.min(w, h) * .27; disc(c, x + 10, y + 14, R, p[2]); disc(c, x, y, R, p[3]); c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); disc(c, x + R * .5, y + R * .55, R * .95, p[0]); c.fillStyle = p[2]; for (let i = -3; i < 4; i++)c.fillRect(x - R, y + i * R * .3, R * 2, R * .08); c.restore();
      for (let i = 0; i < 34; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6); c.fillStyle = [p[2], p[3], p[1]][i % 3]; const s = 9 + r() * 14; i % 2 ? c.fillRect(-s / 2, -s / 4, s, s / 2) : disc(c, 0, 0, s * .4, c.fillStyle); c.restore(); }
    },
    blast(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, 0, h, [p[0], p[1]]); c.fillRect(0, 0, w, h); const x = w * (.35 + r() * .3), y = h * .6; for (let i = 0; i < 26; i++) { const a = r() * 6.283, l = h * (.5 + r()); c.globalAlpha = .28; poly(c, p[3], [x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + Math.cos(a + .05) * l, y + Math.sin(a + .05) * l]); } c.globalAlpha = 1;
      const star = (R, k, f, n) => { const q = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, rad = i % 2 ? R * k : R * (.75 + r() * .35); q.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]); } poly(c, f, ...q); }; star(h * .42, .6, p[1], 13); star(h * .29, .6, p[3], 11); star(h * .15, .6, '#fff', 9);
      for (let i = 0; i < 16; i++) { const a = r() * 6.283, d = h * (.32 + r() * .4), s = 8 + r() * 20, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; poly(c, p[2], [X, Y - s], [X + s, Y + s * .4], [X - s * .7, Y + s * .7]); } ridge(c, w, h, h * .88, h * .07, p[2], r, 12);
    },
    desert(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, 0, h * .7, [p[0], p[1]]); c.fillRect(0, 0, w, h); disc(c, w * (.2 + r() * .6), h * .4, h * .13, p[3]);
      const mesa = (x, y, ww, hh) => { poly(c, p[2], [x, y + hh], [x + ww * .14, y], [x + ww * .86, y], [x + ww, y + hh]); poly(c, '#00000033', [x + ww * .6, y], [x + ww * .86, y], [x + ww, y + hh], [x + ww * .68, y + hh]); c.fillStyle = p[1] + '66'; c.fillRect(x + ww * .1, y + hh * .3, ww * .8, 6); }; mesa(w * (-.05 + r() * .1), h * .44, w * .3, h * .3); mesa(w * (.55 + r() * .12), h * (.36 + r() * .06), w * .36, h * .36);
      wave(c, w, h, h * .7, h * .03, p[1], r); wave(c, w, h, h * .8, h * .035, p[0], r, 1.5); wave(c, w, h, h * .9, h * .03, p[2], r); const x = w * (.12 + r() * .7), y = h * .95; c.strokeStyle = '#1d1a14'; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * .27); c.moveTo(x, y - h * .1); c.lineTo(x - 32, y - h * .1); c.lineTo(x - 32, y - h * .18); c.moveTo(x, y - h * .13); c.lineTo(x + 30, y - h * .13); c.lineTo(x + 30, y - h * .22); c.stroke(); c.lineCap = 'butt'; c.lineJoin = 'miter';
    },
    hills(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, 0, h * .7, [p[0], p[1]]); c.fillRect(0, 0, w, h); disc(c, w * (.2 + r() * .6), h * .24, h * .09, p[3]); for (let i = 0; i < 3; i++) { const x = w * r(), y = h * (.12 + r() * .25); c.globalAlpha = .9;[[0, 0, 24], [26, -9, 30], [56, 0, 22]].forEach(q => disc(c, x + q[0], y + q[1], q[2], p[3])); c.globalAlpha = 1; }
      c.globalAlpha = .5; wave(c, w, h, h * .58, h * .06, p[2], r); c.globalAlpha = .8; wave(c, w, h, h * .7, h * .06, p[2], r, 1.6); c.globalAlpha = 1; wave(c, w, h, h * .82, h * .05, p[2], r, 1.3); c.fillStyle = '#00000026'; c.fillRect(0, h * .9, w, h);
      const x = w * (.25 + r() * .5), y = h * .84; c.fillStyle = '#4b2e1c'; c.fillRect(x - 7, y - h * .16, 14, h * .2);[[0, -.24, .1], [-.07, -.18, .08], [.07, -.18, .08]].forEach(q => disc(c, x + q[0] * h, y + q[1] * h, q[2] * h, '#1f4a35')); disc(c, x - h * .03, y - h * .26, h * .055, '#3c7650'); for (let i = 0; i < 24; i++)disc(c, r() * w, h * (.88 + r() * .11), 3 + r() * 3, i % 2 ? p[3] : p[1]);
    },
    blocks(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, w, h, [p[0], p[1]]); c.fillRect(0, 0, w, h); const s = Math.min(w, h) * .12, cx = w / 2, cy = h * .62; const cube = (i, j, k, col) => { const x = cx + (i - j) * s * .866, y = cy + (i + j) * s * .5 - k * s; poly(c, col, [x, y - s], [x + s * .866, y - s * .5], [x, y], [x - s * .866, y - s * .5]); poly(c, col, [x - s * .866, y - s * .5], [x, y], [x, y + s], [x - s * .866, y + s * .5]); poly(c, '#00000033', [x - s * .866, y - s * .5], [x, y], [x, y + s], [x - s * .866, y + s * .5]); poly(c, col, [x + s * .866, y - s * .5], [x, y], [x, y + s], [x + s * .866, y + s * .5]); poly(c, '#00000066', [x + s * .866, y - s * .5], [x, y], [x, y + s], [x + s * .866, y + s * .5]); };
      for (let i = -2; i < 3; i++)for (let j = -2; j < 3; j++) { const n = r() > .18 ? Math.floor(r() * r() * 4.5) + 1 : 0; for (let k = 0; k < n; k++)cube(i, j, k, k == n - 1 && r() > .55 ? p[2] : p[3]); }
    },
    road(c, w, h, p, r) {
      const hz = h * .52, x = w * (.4 + r() * .2); c.fillStyle = grad(c, 0, 0, 0, hz, [p[0], p[1]]); c.fillRect(0, 0, w, h); disc(c, x + (r() - .5) * w * .3, hz - h * .08, h * .13, p[3]); c.globalAlpha = .6; ridge(c, w, h, hz, h * .1, p[0], r, 8); c.globalAlpha = 1; c.fillStyle = p[2]; c.fillRect(0, hz, w, h); poly(c, '#0009', [x - 5, hz], [x + 5, hz], [w * .92, h], [w * .08, h]); for (let i = 0; i < 6; i++) { const a = Math.pow(i / 6, 2), b = Math.pow((i + .5) / 6, 2), L = t => [x + (w / 2 - x) * t, hz + (h - hz) * t]; const [ax, ay] = L(a), [bx, by] = L(b); poly(c, p[3], [ax - 1 - a * 11, ay], [ax + 1 + a * 11, ay], [bx + 1 + b * 11, by], [bx - 1 - b * 11, by]); }
      for (let i = 1; i < 6; i++) { const t = Math.pow(i / 5.2, 2), px = x + (w * 1.02 - x) * t, y = hz + (h - hz) * t * .8, l = 20 + t * h * .55; c.fillStyle = '#0b0a12'; c.fillRect(px, y - l, 3 + t * 9, l); c.fillRect(px - l * .13, y - l * .9, l * .28, 2 + t * 6); }
    },
    deep(c, w, h, p, r) {
      c.fillStyle = grad(c, 0, 0, 0, h, [p[0], p[1]]); c.fillRect(0, 0, w, h); c.globalAlpha = .16; for (let i = 0; i < 6; i++) { const x = w * r(), d = w * .15; poly(c, p[3], [x, 0], [x + 40, 0], [x + d + 110, h * .9], [x + d - 40, h * .9]); } c.globalAlpha = 1;
      const fish = (x, y, s, f, d) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, s, s * .42, 0, 0, 7); c.fill(); poly(c, f, [x - d * s * .8, y], [x - d * s * 1.5, y - s * .45], [x - d * s * 1.5, y + s * .45]); disc(c, x + d * s * .55, y - s * .08, s * .08, p[2]); }; const d = r() > .5 ? 1 : -1; for (let i = 0; i < 11; i++)fish(w * (.2 + r() * .6), h * (.2 + r() * .32), 9 + r() * 9, p[3] + '99', d); fish(w * (.4 + r() * .2), h * .56, 58, p[3], d);
      ridge(c, w, h, h * .86, h * .06, p[2], r, 10); for (let i = 0; i < 9; i++) { let x = w * r(), y = h; c.strokeStyle = i % 2 ? p[2] : p[0]; c.lineWidth = 11; c.beginPath(); c.moveTo(x, y); const t = h * (.15 + r() * .26), q = r() * 6; for (let k = 0; k <= 10; k++)c.lineTo(x + Math.sin(k * .8 + q) * 13, y - t * k / 10); c.stroke(); } c.strokeStyle = p[3]; c.lineWidth = 2; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(r() * w, r() * h * .8, 3 + r() * 9, 0, 7); c.stroke(); }
    },
    room(c, w, h, p, r) {
      c.fillStyle = p[1]; c.fillRect(0, 0, w, h * .76); c.fillStyle = p[2]; c.fillRect(0, h * .76, w, h); const x = w * (r() > .5 ? .16 : .56), y = h * .14, ww = w * .28, hh = h * .4; c.fillStyle = grad(c, 0, y, 0, y + hh, ['#16294a', '#c56a55']); c.fillRect(x, y, ww, hh); disc(c, x + ww * .7, y + hh * .28, 17, p[3]); c.strokeStyle = p[0]; c.lineWidth = 13; c.strokeRect(x, y, ww, hh); c.lineWidth = 7; c.beginPath(); c.moveTo(x + ww / 2, y); c.lineTo(x + ww / 2, y + hh); c.moveTo(x, y + hh / 2); c.lineTo(x + ww, y + hh / 2); c.stroke();
      const lx = x < w / 2 ? w * .7 : w * .26, ly = h * .34; glow(c, lx, ly + 40, h * .5, p[3] + '88'); c.globalAlpha = .18; poly(c, p[3], [lx - 48, ly + 36], [lx + 48, ly + 36], [lx + 200, h * .82], [lx - 200, h * .82]); c.globalAlpha = 1; c.fillStyle = p[2]; c.fillRect(lx - 4, ly, 8, h * .38); poly(c, p[3], [lx - 30, ly - 38], [lx + 30, ly - 38], [lx + 56, ly + 38], [lx - 56, ly + 38]); c.fillStyle = p[0]; c.fillRect(w * .1, h * .7, w * .8, 20); c.fillRect(w * .15, h * .7, 18, h); c.fillRect(w * .83, h * .7, 18, h); let bx = w * .42; for (let i = 0; i < 5; i++) { const b = 17 + r() * 15, l = h * (.1 + r() * .08); c.fillStyle = [p[3], '#b2483a', '#47707c', p[2]][i % 4]; c.fillRect(bx, h * .7 - l, b, l); bx += b + 2; }
    }
  };
  let noise; function grain(c) { if (!noise) { noise = document.createElement('canvas'); noise.width = noise.height = 160; const n = noise.getContext('2d'), d = n.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } n.putImageData(d, 0, 0); } return c.createPattern(noise, 'repeat'); }
  function art(c, item, x, y, w, h) {
    const r = rng(item.id), pals = PAL[item.a], turn = (r() - .5) * 44, p = pals[Math.floor(r() * pals.length)].map(k => shift(k, turn));
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.save(); if (r() > .5 && item.a != 'panel') { c.translate(w, 0); c.scale(-1, 1); } SCENE[item.a](c, w, h, p, r); c.restore(); c.globalAlpha = 1;
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = .13; c.fillStyle = grain(c); c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const g = c.createRadialGradient(w / 2, h * .42, h * .3, w / 2, h * .5, h * .95); g.addColorStop(0, '#0000'); g.addColorStop(1, '#0009'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
  }
  // Real artwork, when it has loaded: it.pic is the poster, cover or sleeve; it.scene a wide still.
  function fitted(c, im, x, y, w, h, cover, top = .5) { const k = (cover ? Math.max : Math.min)(w / im.naturalWidth, h / im.naturalHeight), W = im.naturalWidth * k, H = im.naturalHeight * k; c.drawImage(im, x + (w - W) / 2, y + (h - H) * top, W, H); }
  const LIVE = it => it.m == 'gig' || it.m == 'fest';
  function picture(c, it, x, y, w, h, full) {
    if (!it.pic && !it.scene) return art(c, it, x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.imageSmoothingQuality = 'high';
    if (full) fitted(c, it.pic || it.scene, x, y, w, h, true, it.m == 'album' ? .5 : LIVE(it) ? .3 : .12); else if (it.scene) fitted(c, it.scene, x, y, w, h, true, LIVE(it) ? .22 : .5);
    else { const s = document.createElement('canvas'); s.width = 24; s.height = 20; const z = s.getContext('2d'); fitted(z, it.pic, 0, 0, 24, 20, true); c.imageSmoothingEnabled = true; c.drawImage(s, x - 30, y - 30, w + 60, h + 60); c.fillStyle = '#0000006e'; c.fillRect(x, y, w, h); c.shadowColor = '#000a'; c.shadowBlur = 34; c.shadowOffsetY = 10; fitted(c, it.pic, x, y + 20, w, h - 40, false); c.shadowColor = '#0000'; }
    c.restore();
  }
  function star(c, x, y, R, k) { // k: 0 empty, .5 half, 1 full
    const path = () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .45 : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
    const f = c.fillStyle; path(); c.save(); c.globalAlpha *= .22; c.fill(); c.restore(); if (k) { c.save(); c.beginPath(); c.rect(x - R, y - R, R * 2 * k, R * 2); c.clip(); path(); c.fillStyle = f; c.fill(); c.restore(); }
  }
  function starRow(c, x, y, R, v) { for (let i = 0; i < 5; i++)star(c, x + R + i * R * 2.25, y, R, Math.max(0, Math.min(1, v - i))); }
  function lines(c, text, max) { const out = []; for (const para of text.split('\n')) { let l = ''; for (let word of para.split(' ')) { while (c.measureText(word).width > max) { let n = word.length; while (n > 1 && c.measureText(word.slice(0, n)).width > max) n--; if (l) { out.push(l); l = ''; } out.push(word.slice(0, n)); word = word.slice(n); } const t = l ? l + ' ' + word : word; if (c.measureText(t).width > max) { out.push(l); l = word; } else l = t; } out.push(l); } return out; }
  function icon(c, m, x, y, s) { // little medium emblem in a disc
    c.save(); c.translate(x, y); c.scale(s / 24, s / 24); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineJoin = 'round';
    if (m == 'film') { rr(c, -10, -8, 20, 16, 2.5); c.stroke(); poly(c, '#fff', [-3, -4.5], [5, 0], [-3, 4.5]); } if (m == 'tv') { rr(c, -11, -7, 22, 14, 3); c.stroke(); c.beginPath(); c.moveTo(-5, -12); c.lineTo(0, -7); c.lineTo(5, -12); c.moveTo(-6, 10); c.lineTo(6, 10); c.stroke(); }
    if (m == 'gig') { rr(c, -4.5, -12, 9, 14, 4.5); c.fill(); c.beginPath(); c.arc(0, -2.5, 8.5, 0, Math.PI); c.moveTo(0, 6); c.lineTo(0, 11); c.moveTo(-5, 11); c.lineTo(5, 11); c.stroke(); } if (m == 'fest') { c.beginPath(); c.moveTo(0, -8); c.lineTo(-12, 9); c.lineTo(12, 9); c.closePath(); c.moveTo(-4.5, 9); c.lineTo(0, 1); c.lineTo(4.5, 9); c.moveTo(-2.5, -11.5); c.lineTo(0, -8); c.lineTo(2.5, -11.5); c.stroke(); }
    if (m == 'comic') { rr(c, -11, -10, 22, 15, 6); c.stroke(); poly(c, '#fff', [-5, 5], [2, 5], [-6, 11]); c.fillRect(-1.3, -7, 2.6, 5.5); disc(c, 0, 1.4, 1.5, '#fff'); } if (m == 'album') { c.beginPath(); c.arc(0, 0, 11, 0, 7); c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 7, .3, 1.5); c.stroke(); c.beginPath(); c.arc(0, 0, 7, 3.4, 4.6); c.stroke(); disc(c, 0, 0, 3, '#fff'); } if (m == 'book') { c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-5, -10, -11, -8); c.lineTo(-11, 7); c.quadraticCurveTo(-5, 5, 0, 9); c.quadraticCurveTo(5, 5, 11, 7); c.lineTo(11, -8); c.quadraticCurveTo(5, -10, 0, -6); c.lineTo(0, 9); c.stroke(); } if (m == 'game') { rr(c, -12, -7, 24, 14, 7); c.stroke(); c.fillRect(-8, -1.3, 7, 2.6); c.fillRect(-5.8, -3.5, 2.6, 7); disc(c, 4, 2, 1.7, '#fff'); disc(c, 7.5, -1.8, 1.7, '#fff'); } c.restore();
  }
  function gem(c, r, x, y, s, f) { c.fillStyle = f; if (r == 0) disc(c, x, y, s * .72, f); else if (r == 1) poly(c, f, [x, y - s], [x + s * .8, y], [x, y + s], [x - s * .8, y]); else { const n = r - 1; for (let i = 0; i < n; i++) { c.fillStyle = f; star(c, x + i * s * 1.9, y, s, 1); } } }
  function border(c, r) {
    if (r == 0) return grad(c, 0, 0, W, H, ['#57524c', '#2d2a27', '#4a4540']); if (r == 1) return grad(c, 0, 0, W, H, ['#f1f4f7', '#7f8a95', '#dfe5ea', '#6f7a86', '#cdd5dc']); if (r == 2) return grad(c, 0, 0, W, H, ['#ffe9a8', '#a8741d', '#f8dd95', '#8f5f14', '#e8c266']);
    if (r == 3) return grad(c, 0, 0, W, H, ['#a5ecff', '#f7b4e4', '#fff0b0', '#a9f5cf', '#b7bfff']); return grad(c, 0, 0, W, H, ['#ffdf80', '#ff8f7d', '#ffe9a0', '#74dcff', '#d9a2ff', '#ffdf80']);
  }
  function foil(c, r) { // still foil for thumbnails
    if (r < 2) return; c.save(); c.beginPath(); r == 2 ? c.rect(36, 84, 678, 556) : c.rect(0, 0, W, 650); c.clip(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = r == 2 ? .42 : .55; c.fillStyle = grad(c, 0, 0, W, 760, ['#ff4d6d', '#ffd23f', '#3bf0a0', '#35b6ff', '#c04dff', '#ff4d6d', '#ffd23f']); c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'screen'; c.globalAlpha = 1; c.fillStyle = grad(c, 60, 0, 620, 420, ['#0000', '#0000', '#ffffff50', '#0000', '#ffffff2a', '#0000', '#0000']); c.fillRect(0, 0, W, H); c.restore();
  }
  const track = (c, v) => { try { c.letterSpacing = v + 'px'; } catch (e) { } };
  function title(c, text, x, y, max, big = 58) { // y: centre of the block. One line if it fits, else two
    let s = big; const set = () => { c.font = `700 ${s}px ${DISPLAY}`; track(c, -s * .022); }; set(); while (c.measureText(text).width > max && s > big * .78) { s -= 2; set(); }
    if (c.measureText(text).width <= max) c.fillText(text, x, y); else { s = Math.round(big * .74); set(); let l = lines(c, text, max); while (l.length > 2 && s > 25) { s -= 2; set(); l = lines(c, text, max); } if (l.length > 2) l[1] = clip(c, l.slice(1).join(' '), max); l.slice(0, 2).forEach((t, i) => c.fillText(t, x, y + (i - .5) * s * 1.08)); } track(c, 0);
  }
  function clip(c, t, max) { if (c.measureText(t).width <= max) return t; while (t && c.measureText(t + '…').width > max) t = t.slice(0, -1); return t.trimEnd() + '…'; }
  function short(p) { // "180,387 votes" -> ["180K", "votes"]
    const [n, ...rest] = p.split(' '), v = +n.replace(/,/g, ''); if (n.endsWith('/100')) return [n.slice(0, -4), 'Spotify score']; return [v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'M' : v >= 1000 ? (v < 1e4 ? (v / 1000).toFixed(1).replace('.0', '') : Math.round(v / 1000)) + 'K' : n, rest.join(' ')];
  }
  function frame(c, it) {
    const M = MEDIA[it.m]; rr(c, 0, 0, W, H, 38); c.clip(); c.fillStyle = border(c, it.r); c.fillRect(0, 0, W, H); rr(c, 15, 15, W - 30, H - 30, 25); c.fillStyle = grad(c, 0, 0, W * .5, H, [M.deep, '#0d0b0b']); c.fill(); c.clip(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .1; c.fillStyle = grain(c); c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  function footer(c, it) { gem(c, it.r, 54, 990, 10, it.r ? '#fff' : '#ffffffb0'); c.fillStyle = '#ffffffd9'; c.textAlign = 'left'; c.font = `600 24px ${TEXT}`; c.fillText(RARITY[it.r], 78 + Math.max(0, it.r - 2) * 19, 991); c.textAlign = 'right'; c.fillStyle = '#ffffff90'; c.font = `500 24px ${TEXT}`; if (it.n) c.fillText('No. ' + it.n, 706, 991); }
  function front(c, it, row) {
    const M = MEDIA[it.m], full = it.r > 2; c.save(); frame(c, it); c.textBaseline = 'middle';
    if (full) { picture(c, it, 15, 15, 720, 760, true); c.fillStyle = grad(c, 0, 15, 0, 150, ['#000000a8', '#00000000']); c.fillRect(0, 15, W, 135); c.fillStyle = grad(c, 0, 440, 0, 780, ['#0b090900', '#0b0909f2', '#0b0909']); c.fillRect(0, 440, W, H); }
    else { picture(c, it, 36, 84, 678, 556); c.lineWidth = 3; c.strokeStyle = it.r == 2 ? '#e9c878' : it.r == 1 ? '#cfd7de' : '#ffffff40'; c.strokeRect(36, 84, 678, 556); }
    c.fillStyle = '#ffffffe0'; c.font = `600 26px ${TEXT}`; c.textAlign = 'left'; c.fillText(M.name, 44, 52); c.textAlign = 'right'; c.fillText(it.y || '', 706, 52);
    disc(c, 662, 640, 41, border(c, it.r)); disc(c, 662, 640, 36, M.main); icon(c, it.m, 662, 640, 38);
    c.textAlign = 'left'; c.fillStyle = '#fff'; title(c, it.t, 44, 714, 655); c.font = `500 27px ${TEXT}`; c.fillStyle = M.tint; c.fillText(clip(c, (M.by && it.by && !it.g ? M.by + ' ' : '') + it.by, 655), 45, 785);
    c.fillStyle = '#ffffff2e'; c.fillRect(44, 822, 662, 1.5); c.fillRect(44, 950, 662, 1.5); const P = short(it.p), rated = row && row.log && row.rate;
    const col = (x, big, small, lab, f = '#fff') => { c.fillStyle = f; c.font = `600 45px ${TEXT}`; track(c, -.8); c.fillText(big, x, 869); const w = c.measureText(big).width; track(c, 0); if (small) { c.fillStyle = '#ffffff90'; c.font = `500 25px ${TEXT}`; c.fillText(small, x + w + 4, 874); } c.fillStyle = '#ffffffa8'; c.font = `500 24px ${TEXT}`; c.fillText(lab, x, 916); return w; };
    if (it.m == 'gig') col(44, row && row.log ? longDate(row.date).replace(/ (\w{3})\w* \d+$/, ' $1') : '–', '', 'Date'); else if (it.m == 'fest') col(44, String(it.y || '–'), '', 'Year'); else if (it.m == 'album') it.s == null ? col(44, String(it.y || '–'), '', 'Released') : col(44, String(it.s), '/500', 'Critics’ rank'); else if (it.s == null) col(44, '–', '', 'Public score'); else col(44, String(it.s), '/' + it.x, 'Public score'); col(290, LIVE(it) && P[0] == '0' ? '–' : P[0], '', P[1][0].toUpperCase() + P[1].slice(1));
    if (rated) { const w = col(520, String(row.rate), '', 'Your rating'); c.fillStyle = M.tint; star(c, 520 + w + 26, 867, 18, 1); } else col(520, '–', '', row && row.log ? 'No rating' : 'Your rating', '#ffffff70'); footer(c, it); c.restore();
  }
  function longDate(d) { const [y, m, k] = d.split('-').map(Number); return new Date(y, m - 1, k).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function back(c, it, row) {
    const M = MEDIA[it.m]; c.save(); frame(c, it); c.textBaseline = 'middle'; c.fillStyle = '#ffffffe0'; c.font = `600 26px ${TEXT}`; c.textAlign = 'left'; c.fillText(M.name, 44, 52); c.textAlign = 'right'; c.fillText(it.y || '', 706, 52); c.textAlign = 'left'; c.fillStyle = '#fff'; title(c, it.t, 44, 134, 655, 54); c.fillStyle = '#ffffff2e'; c.fillRect(44, 196, 662, 1.5); c.fillRect(44, 950, 662, 1.5);
    if (row && row.log) {
      c.fillStyle = M.tint; if (row.rate) starRow(c, 44, 256, 29, row.rate); else { c.font = `600 34px ${TEXT}`; c.fillText('Logged', 44, 256); } c.fillStyle = '#ffffffb0'; c.textAlign = 'right'; c.font = `500 26px ${TEXT}`; c.fillText(it.m == 'fest' ? String(it.y) : longDate(row.date), 706, 257); c.textAlign = 'left'; c.fillStyle = row.text ? '#fffffff2' : '#ffffff80';
      let s = 42, l; const text = row.text || 'No review yet.'; do { c.font = `500 ${s}px ${TEXT}`; l = lines(c, text, 655); s -= 2; } while (l.length * (s + 2) * 1.36 > 600 && s > 20); const lh = (s + 2) * 1.36, max = Math.floor(600 / lh); if (l.length > max) { l = l.slice(0, max); l[max - 1] = l[max - 1].slice(0, -1) + '…'; } l.forEach((t, i) => c.fillText(t, 44, 346 + i * lh));
    } else { c.fillStyle = '#fff'; starRow(c, 44, 256, 29, 0); c.fillStyle = '#ffffff80'; c.font = `500 38px ${TEXT}`; c.fillText('Your review will go here.', 44, 346); } footer(c, it); c.restore();
  }
  function sealed(c) { c.save(); rr(c, 0, 0, W, H, 38); c.clip(); c.fillStyle = border(c, 2); c.fillRect(0, 0, W, H); rr(c, 15, 15, W - 30, H - 30, 25); c.fillStyle = grad(c, 0, 0, W, H, ['#24201d', '#0d0b0b']); c.fill(); c.clip(); const k = Object.values(MEDIA).map(m => m.main); c.lineWidth = 15; for (let i = 0; i < 18; i++) { c.strokeStyle = k[i % k.length]; c.globalAlpha = 1 - i * .035; c.beginPath(); c.arc(W / 2, H * .43, 34 + i * 31, 0, 7); c.stroke(); } c.globalAlpha = 1; c.fillStyle = grad(c, 0, 560, 0, 860, ['#0d0b0b00', '#0d0b0b']); c.fillRect(0, 560, W, H); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 86px ${TEXT}`; track(c, -2); c.fillText('Binder', W / 2, 908); track(c, 0); c.restore(); }
  function make(fn, scale, ...a) { const k = document.createElement('canvas'); k.width = W * scale; k.height = H * scale; const c = k.getContext('2d'); c.scale(scale, scale); fn(c, ...a); return k; }
  return { W, H, MEDIA, RARITY, DISPLAY, TEXT, front, back, sealed, foil, clip, track, make, rr, grad, lines, starRow, disc, thumb(it, row, scale = .44) { return make(c => { front(c, it, row); c.save(); rr(c, 0, 0, W, H, 38); c.clip(); foil(c, it.r); c.restore(); }, scale); } };
})();
