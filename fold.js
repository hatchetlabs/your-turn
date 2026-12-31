// The card: opening, folding, input, sending.
{
  const DEPTH = 1100, CALM = 2100; let eye = DEPTH; // viewing distance in units. Smaller: stronger perspective
  const LINGER = 2400; // ms an open fold stays open
  const Q = DRAWINGS.length, SEEN = DRAWINGS.slice(); // SEEN: drawings in the opening. Sheets of the chain stay folded, as a pleat.
  const START = '#hatchetlabs/backmatter'; // the chain at the plain address
  const given = new Chain(location.hash), plain = !given.turns.length, base = plain ? new Chain(START) : given, home = plain ? '#' : base.link; let chain = base, N = Q; // base: the chain as received. chain: with the new project. home: the address until it is sent
  const PLEAT = chain.turns.length > 1 ? 18 : 0;
  const PENCIL = 'rgba(23,21,28,.64)'; // inactive text
  const NEXT = 420, EYE = 15, HOLES = [96, 200, 304], BOX = 74, SEND = 148; // on the back: top of the next card, its holes, its text box and its button
  const GAP = { needle: 108, plug: 100, vine: 28 }, HANG = { needle: 12, plug: 12, vine: 108 }, TAGS = { needle: 314, plug: 314, vine: 352 }, ROWS = [374, 328, 294]; // on the back. HANG: strand offset, clear of the next card. GAP: end of a line before it goes in. TAGS: tag height on a line in a hole. ROWS: tag heights where lines cross, loop or share a hole
  const CLOSE = 3.2; // seconds to fold and turn over
  const LEAVE = { gather: [0, 1.2], turn: [1.2, 2.9], wrap: [2.9, 4.9], go: [5.3, 6.9] }, GONE = LEAVE.go[1]; // seconds after sending

  const canvas = document.querySelector('canvas'), x = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const V = { w: 0, h: 0, d: 1, desk: '#888' }, form = document.querySelector('form'), input = document.querySelector('input'), button = document.querySelector('button'), typing = () => document.activeElement === input, asks = button.textContent, why = document.querySelector('form + button'), essay = document.querySelector('dialog');
  const measure = () => {
    V.w = innerWidth; if (!typing() || innerHeight > V.h) V.h = innerHeight; V.d = Math.min(devicePixelRatio || 1, V.w > 900 ? 2 : 3, sharp); // an on-screen keyboard leaves the size unchanged
    canvas.width = Math.round(V.w * V.d); canvas.height = Math.round(V.h * V.d); canvas.style.height = V.h + 'px'; V.desk = getComputedStyle(document.documentElement).backgroundColor;
  };

  let sharp = 3, heavy = 0, phase = 'closed', T = 0, U = 0, clock = 0, last = 0, hurry = 1, veil = 0;
  let blank = null, open = null, low = null, faces = null, pencil = null, ink = null, cover = null, shade = null;
  const prepare = [ // one step per frame while the card is closed
    () => Tile.grain, () => { blank = board(W, H); sheet(blank, W, H, 21); }, () => { cover = blank; }, () => { open = board(W, OPEN); sheet(open, W, OPEN, 9); }, () => { low = board(W, H); low.drawImage(open.canvas, 0, -H, W, OPEN); }, () => { const lis = [...document.querySelectorAll('form li')].map(li => li.textContent.trim()), back = written(lis.slice(0, 2), 1), halves = f => [0, 1].map(i => { const c = board(W, H / 2); c.drawImage(f.canvas, 0, -i * H / 2, W, H); return c.canvas; }); faces = { front: halves(blank), back: halves(back), whole: back.canvas }; pencil = written([lis[2], asks], 3, 54, 89, PENCIL); ink = written([lis[2], ''], 3, 54, 89); for (const c of [pencil, ink]) { Tag.font(c, 0, 15); c.fillStyle = PENCIL; c.textAlign = 'right'; c.fillText(why.textContent, W - 28, H - 24); c.fillRect(W - 28, H - 20, -c.measureText(why.textContent).width, 1); } }, () => Tile.tooth, ...SEEN.map(h => () => h.begin()),
  ];
  let reached = false; const reachOver = () => { if (!reached && DRAWINGS[N - 1].t >= 1) { reached = true; DRAWINGS[N - 1].over(open); } };
  const anchor = url => { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.ariaLabel = url; a.hidden = true; document.querySelector('nav').append(a); return a; };
  const relay = () => { // the lines on the open sheet, as the last turn left them
    const { was, at, put } = chain.turns.at(-1);
    for (const e of ENDS) { const s = STRANDS[e]; if (U < 0 && !s.pts) { s.pts = s.line.pts.map(p => p.slice()); s.back = s.eased = true; } s.lay(lie(e, was, at, put[e]?.loops)); s.place = at[e]; s.lean = clamp(at[e] - 1 + 2 * beside(at, e), -1, 1); }
  };
  const hang = (relaid = true) => {
    DRAWINGS.splice(Q, N, ...past(chain, SEEN[Q - 1])); N = DRAWINGS.length; reached = false;
    if (relaid) relay();
    ENDS.forEach(end => { const s = STRANDS[end], t = chain.on[end]; if (t && s.tag?.thing.url === t.url) { s.tag.thing = t; return; } if (s.tag) s.tag.link.remove(); s.tag = null; if (t) { s.tag = new Tag(x, t, s.color); s.tag.link = anchor(t.url); s.tag.late = .4 * chain.used.indexOf(end); } }); // newest last
    if (phase === 'rest') { DRAWINGS.forEach(h => h.to(1)); sheet(open, W, OPEN, 9); reachOver(); }
  };
  hang();

  // ---------- drawing, in screen pixels ----------
  const Shadow = () => { if (shade) return shade; const n = 160, c = board(n, n, 1); c.shadowColor = 'rgba(25,12,30,1)'; c.shadowBlur = 34; c.shadowOffsetX = 1000; c.fillStyle = '#000'; c.fillRect(-1000 + 44, 44, n - 88, n - 88); return shade = c.canvas; };
  function cast(l, t, w, h, a, spread = 26, drop = 12) { // soft shadow of a rectangle, stretched from one small picture
    const s = Shadow(), n = 160, m = 70, e = spread * 1.6; x.save(); x.globalAlpha = a; l -= e; t += drop - e; w += 2 * e; h += 2 * e; const p = Math.min(e * 1.6, w / 2, h / 2), X = [[0, m, l, p], [m, n - 2 * m, l + p, w - 2 * p], [n - m, m, l + w - p, p]], Y = [[0, m, t, p], [m, n - 2 * m, t + p, h - 2 * p], [n - m, m, t + h - p, p]];
    for (const [sx, sw, dx, dw] of X) for (const [sy, sh, dy, dh] of Y) if (dw > 0 && dh > 0) x.drawImage(s, sx, sy, sw, sh, dx, dy, dw, dh); x.restore();
  }
  // A panel hinged at (cx, y). turn: 0 flat down, PI flat up, between: toward the viewer, beyond: away.
  // Rows stay level in the turn, so the panel is drawn row by row.
  const edge = (y, v, z, turn) => { const k = eye / (eye - v * Math.sin(turn)); return { y: y + v * Math.cos(turn) * k * z, k: k * z }; };
  const brim = () => 1.2 / V.d, sheeted = (color, cx, y, k, far, kf) => { const s = far < y ? -brim() : brim(); x.fillStyle = color; x.beginPath(); x.moveTo(cx - W / 2 * k, y - s); x.lineTo(cx + W / 2 * k, y - s); x.lineTo(cx + W / 2 * kf, far + s); x.lineTo(cx - W / 2 * kf, far + s); x.fill(); }; // the shape of a page, a little past the lines where it meets the next
  const backing = (cx, y, k, far = y, kf = k) => sheeted(INKS.paper, cx, y, k, far, kf); // bare paper below a page. Without it, the table shows through between screen pixels
  function panel(pic, high, cx, y, z, turn, rise, shade = 1, room = 0) { // room: extra picture past the sides and the far edge
    const c = Math.cos(turn), s = Math.sin(turn), at = v => { const e = edge(y, v, z, turn); return [e.y, e.k]; };
    const [far, kf] = at(high), all = high + room, px = pic.height / all, half = W / 2 + room; backing(cx, y, z, far, kf);
    const hem = (v, y, k) => x.drawImage(pic, 0, clamp(rise ? pic.height - v * px : v * px, 0, pic.height - 1), pic.width, 1, cx - half * k, y - brim(), 2 * half * k, 2 * brim()); hem(0, y, z); hem(high, far, kf); // the lines go on across a fold
    if (Math.abs(far - y) < .4) return { y: far, k: kf };
    if (Math.abs(s) < .002) x.drawImage(pic, cx - half * z, Math.min(y, y + all * c * z), 2 * half * z, all * Math.abs(c) * z);
    else {
      const rows = Math.ceil(clamp(Math.abs(at(all)[0] - y) * V.d / 2.4, 12, 400)), o = .7 / V.d, step = all / rows; // rows overlap, picture included
      for (let i = 0; i < rows; i++) { const v = step * (i + .5), [y0] = at(step * i), [y1] = at(step * (i + 1)), k = at(v)[1], tall = Math.abs(y1 - y0), top = Math.min(y0, y1); if (top > V.h + 40 || top + tall < -40) continue; const e = clamp(o / 2 / (tall || 1), 0, 1), v0 = Math.max(0, step * (i - e)), v1 = Math.min(all, step * (i + 1 + e)), up = y1 < y0, a = (v0 / step - i) * tall, b = (v1 / step - i) * tall; x.drawImage(pic, 0, rise ? pic.height - v1 * px : v0 * px, pic.width, (v1 - v0) * px, cx - half * k, up ? y0 - b : y0 + a, 2 * half * k, b - a); }
      const wash = (a, b) => { const g = x.createLinearGradient(0, y, 0, far); g.addColorStop(0, a); g.addColorStop(1, b); sheeted(g, cx, y, z, far, kf); };
      const m = shade * Math.abs(s); if (m) (s < 0) === (c > 0) || c < 0 && s < 0 ? wash(`rgba(24,12,36,${.5 * m})`, `rgba(24,12,36,${.24 * m})`) : wash(`rgba(24,12,36,${.2 * m})`, `rgba(255,255,255,${.16 * m})`);
    }
    return { y: far, k: kf };
  }
  function crease(cx, y, z, deep = 1, way = 1) {
    const w = W * z, l = cx - w / 2, b = 13 * z, g = x.createLinearGradient(0, y - b, 0, y + b);
    g.addColorStop(0, 'rgba(24,12,36,0)'); g.addColorStop(.5, `rgba(24,12,36,${(way > 0 ? .17 : .05) * deep})`); g.addColorStop(.501, `rgba(24,12,36,${(way > 0 ? .05 : .17) * deep})`); g.addColorStop(1, 'rgba(24,12,36,0)');
    x.fillStyle = g; x.fillRect(l, y - b, w, 2 * b); x.fillStyle = `rgba(255,255,255,${.5 * deep})`; x.fillRect(l, y - .5, w, .9); x.fillStyle = `rgba(24,12,36,${.22 * deep})`; x.fillRect(l, y + .4, w, .6);
  }
  function edges(cx, y, k, n, dir) { // stacked sheets, edge on
    const t = Math.max(1, 1.25 * k); backing(cx, y, k * .98, y + dir * (n * t - 2 * brim())); for (let i = n - 1; i >= 0; i--) { const w = (W - i * 1.4) * k, l = cx - w / 2 + (i % 2 ? .8 : -.5) * k; x.fillStyle = i % 2 ? '#e2dccf' : '#fbf8f2'; x.fillRect(l, y + dir * i * t - (dir < 0 ? t : 0), w, t + .3); x.fillStyle = 'rgba(40,22,40,.28)'; x.fillRect(l, y + dir * (i + 1) * t - .5, w, .5); }
  }
  // Sheets behind the card, slightly rotated.
  function askew(cx, y, k, list, lift = 0) { list.forEach(([pic, a, src]) => { x.save(); x.translate(cx - W / 2 * k, y); x.rotate(-a * (1 + lift)); x.fillStyle = 'rgba(30,14,34,.16)'; x.fillRect(1.5, -1.2, W * k, 40 * k); x.drawImage(pic, 0, pic.height * src, pic.width, pic.height * .3, 0, 0, W * k, H * .3 * k); x.fillStyle = 'rgba(30,14,34,.10)'; x.fillRect(0, 0, W * k, H * .3 * k); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 0, W * k, .8); x.restore(); }); }

  // ---------- layout ----------
  const zoom = {
    card: () => Math.min((V.w - 34) / W, V.h * .44 / H), glance: () => Math.min((V.w - 24) / W, V.h * .95 / (Q * H + PLEAT + 370)), rest: () => Math.min((V.w - 24) / W, V.h * .8 / OPEN), back: () => Math.min((V.w - 24) / W, (V.h - 28) / mix(540, NEXT + H, came()), 1.2),
  };
  const restTop = z => Math.max((V.h - OPEN * z) * .56, 58);
  const lean = i => i % 2 ? 1 : -1; // fold direction, going down
  const height = (o, j) => { const q = Math.sqrt(1 - o * o); return H * o * DEPTH / (DEPTH + (j % 2 ? -1 : 1) * H * q); }; // j counts folds up from the open sheet

  const tips = {}, poke = { needle: [-2, 3], plug: [4, 2], vine: [-3, -6] }, tuck = () => { for (const end of ENDS) { const [m, e] = poke[end], at = [90, 200, 306][chain.at[end]] + beside(chain.at, end) * 30; tips[end] = make[end]([[at, -90], [at + m, -40], [at + e, 0]]); } }; tuck();
  const reach = { needle: -10, plug: -6, vine: 30 };
  function dangling(cx, y, z, out) { // strand ends below the closed card
    x.save(); x.beginPath(); x.rect(-1e4, y, 2e4, 1e4); x.clip(); x.translate(cx - W / 2 * z, y); x.scale(z, z);
    for (const k of ['vine', 'plug', 'needle']) { const s = tips[k]; s.out = 1; s.sway = Math.sin(clock * 1.1 + reach[k]) * .05; s.curl = .9 + .25 * Math.sin(clock * .8); x.save(); x.translate(0, reach[k] - 124 * (1 - out)); s.draw(x, clock); x.restore(); } x.restore();
  }

  const tie = [[[-4, 121], [60, 116], [90, 117], [200, 122], [404, 116]], [[96, -4], [92, 60], [91, 116], [70, 96], [44, 92], [42, 108], [66, 118], [92, 117], [112, 98], [138, 90], [144, 106], [118, 120], [92, 118], [84, 150], [88, 210], [85, 286]]].map(p => new Thread(p)); let tied = 0, wrapped = null;
  function wrapping(slip) { // front of the closed card, with the thread still on it
    if (slip >= 1) return cover.canvas; if (wrapped && slip === tied) return wrapped.canvas; wrapped = wrapped || board(W, H); tied = slip; const c = wrapped; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cover.canvas, 0, 0); c.restore();
    tie.forEach((s, i) => { const a = clamp(slip * 1.25 - (1 - i) * .1); if (a >= 1) return; under(c, s.line, 3.1, a, 1, 1.1); s.skin(c, s.line, a, 1); if (a === 0) for (const [p, q] of s.cross) { const u = p / s.line.n - 6 / s.line.len, v = q / s.line.n + 6 / s.line.len; under(c, s.line, 2.4, u, v, 1.4); c.lineCap = 'butt'; s.skin(c, s.line, u, v); } c.lineCap = 'round'; }); return c.canvas;
  }

  // ---------- opening ----------
  const FOLD = 1.9, AFTER = .72; // seconds per fold, and the delay between folds
  const PACE = 1.45 * Math.min(1, 7 / Q), fall = i => 2.02 + PACE * (i - 1), sheetAt = fall(Q); // a long drawing opens faster
  const S = { cover: [.18, 1.15], draw: SEEN.map((h, i) => i ? [fall(i) + .18, fall(i) + .18 + PACE * 1.1] : [.5, 2.35]), drop: [null, ...SEEN.map((h, i) => [fall(i + 1), fall(i + 1) + (i + 1 < Q ? .54 : .68)])], pull: [sheetAt + .1, sheetAt + 2.1], strands: [sheetAt + .7, sheetAt + 2.6], fold: [sheetAt + 2.9, sheetAt + 2.9 + FOLD + AFTER * (Q - 1)] }; S.end = S.fold[1] + .05;
  const on = ([a, b], f = ease.both) => f(clamp((T - a) / (b - a)));

  function opening() {
    SEEN.forEach((h, i) => { if (T > S.draw[i][0]) h.to(clamp((T - S.draw[i][0]) / (S.draw[i][1] - S.draw[i][0]))); });
    if (T > S.strands[0]) { DRAWINGS.forEach(h => h.to(1)); reachOver(); }
    const zc = zoom.card(), zg = zoom.glance(), zr = zoom.rest(), pull = on(S.pull, t => smooth(0, 1, t)), long = Q * H + PLEAT;
    // view: the newest panel, then the whole strip, then the open sheet
    let look = H / 2; for (let i = 1; i < Q; i++) look = mix(look, H * i + H * .36, on([S.drop[i][0] - .1, S.drop[i][1] + .25]));
    const z = Math.exp(mix(Math.log(zc), Math.log(zg), pull)), top0 = V.h / 2 - look * zc, topG = V.h / 2 - (long + 364) / 2 * zg, start = mix(top0, topG, pull), cx = V.w / 2;
    U = Q; if (T > S.fold[0]) { // zoom follows the folding
      const ajar = j => Math.cos(Math.PI / 2 * smooth(0, 1, (T - S.fold[0] - AFTER * (Q - 1 - j)) / FOLD)); let h = PLEAT * ajar(0); U = 0; for (let j = 0; j < Q; j++) { U += ajar(j); h += height(ajar(j), j); }
      const near = 1 - U / Q, zn = Math.exp(mix(Math.log(z), Math.log(zr), near)); return draw(cx, mix(start, restTop(zr), near) + h * zn, zn, U, SEEN, PLEAT, ajar);
    }
    x.save(); const closed = 1 - on([0, .8]); x.translate(cx, V.h / 2); x.rotate(-.045 * closed); x.translate(-cx, -V.h / 2);
    let y = start, n = 1; const o = S.drop.map(d => d ? clamp((T - d[0]) / (d[1] - d[0])) : 1); while (n <= Q && o[n] > 0) n++;
    const flat = o.reduce((sum, v, i) => v >= 1 ? sum + (i < Q ? H : OPEN) + (i === Q ? PLEAT : 0) : sum, 0) * z; cast(cx - W / 2 * z, y, W * z, flat, .42);
    let bottom = { y, k: z }; const rest = Q + 2 - n + (PLEAT ? 2 : 0);
    for (let i = 0; i < n; i++) {
      if (i === Q && PLEAT) { pleat(cx, y, z); y += PLEAT * z; }
      const pic = i < Q ? SEEN[i].picture(clock) : open.canvas, high = i < Q ? H : OPEN, e = o[i] >= 1 ? 1 : settle(o[i]); if (y > V.h + 50) break;
      bottom = panel(pic, high, cx, y, z, e >= 1 ? 0 : Math.acos(clamp(e, 0, 1)) * lean(i), false); if (i) crease(cx, y, z, 1, i % 2 ? 1 : -1); y = bottom.y;
    }
    if (n <= Q) { edges(cx, bottom.y, bottom.k, rest, 1); dangling(cx, bottom.y + rest * 1.25 * z, bottom.k, 1 - on([sheetAt - .4, sheetAt], t => t)); }
    else { crease(cx, y - OPEN / 2 * z, z, o[Q] >= 1 ? .35 : 0, 1); if (T > S.strands[0]) laid(cx, start + long * z, z); }
    const c = on(S.cover, t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); if (c < 1) { const a = c * Math.PI * 2; if (a < Math.PI * 1.5) panel(a < Math.PI / 2 ? wrapping(on([0, .5], t => t)) : cover.canvas, H, cx, start, z, a, false); }
    x.restore();
  }
  function pleat(cx, y, z, much = 1) { // the pleat, from the front
    const h = PLEAT * z * much, n = 4; backing(cx, y, z, y + h); for (let i = 0; i < n; i++) { const t = y + h * i / n, g = x.createLinearGradient(0, t, 0, t + h / n); g.addColorStop(0, i % 2 ? '#aaa196' : '#fffdf8'); g.addColorStop(1, i % 2 ? '#f3eee4' : '#c9c1b3'); x.fillStyle = g; const w = (W + (i % 2 ? 1.6 : -1)) * z; x.fillRect(cx - w / 2, t, w, h / n + .4); }
    x.fillStyle = 'rgba(24,12,36,.3)'; x.fillRect(cx - W / 2 * z, y, W * z, .7); x.fillRect(cx - W / 2 * z, y + h - .4, W * z, .7);
  }
  const settle = t => t < .82 ? ease.out(t / .82) * 1 : 1 - .025 * Math.sin((t - .82) / .18 * Math.PI);

  // ---------- sheet. U > 0: open folds above it. U = 0: at rest. U = -1: folded and turned over ----------
  const gaze = Object.assign([0, .5], { x: 0, y: .5, blink: 0 });
  function draw(cx, y, z, u, list = DRAWINGS, gap = 0, ajar = j => clamp(u - j)) { // ajar: 0..1 per fold
    let top = y, k = z, far = list.length, up = 0; const L = far; while (far && ajar(far - 1) < .001) far--; for (let j = 0; j < far && up < 9 * H; j++) up += height(ajar(j), j);
    const thin = u < 0 ? Math.abs(Math.cos(Math.PI * turnedBy(-u))) : 1, off = u < 0 ? Math.sin(Math.PI * (folded(-u) < 1 ? folded(-u) : turnedBy(-u))) : 0; cast(cx - W / 2 * z, y - up * z + H / 2 * (1 - thin) * z, W * z, (u < 0 ? H * (1 + Math.max(0, Math.cos(Math.PI * folded(-u)))) * thin : OPEN + up) * z, .42 * (.3 + .7 * thin), 26 + 18 * off, 12 + 24 * off);
    for (let j = 0; j < far; j++) { // j counts up from the open sheet
      const h = list[L - 1 - j], o = ajar(j); if (gap && !j) { const much = o; pleat(cx, top - gap * z * much, z, much); top -= gap * z * much; }
      if (top < -60) { top -= H * z * o; continue; }
      const turn = o >= 1 ? Math.PI : Math.PI + Math.acos(clamp(o, 0, 1)) * (j % 2 ? -1 : 1), tall = top, p = top - H * z > V.h ? { y: top - H * z, k: z } : panel(h.picture(clock, gaze), H, cx, top, k, turn, true);
      if (j) crease(cx, tall, z, 1, j % 2 ? 1 : -1); top = p.y; k = p.k;
    }
    const next = list[L - 2 - Math.max(0, far - 1)];
    if (next) { x.save(); x.beginPath(); x.rect(-50, -50, V.w + 100, Math.max(0, top + 1.2) + 50); x.clip(); askew(cx, top, k, u < 0 ? fan(-u, N) : [[next.picture(clock), .034, .02], [blank.canvas, .015, .3]], tease); x.restore(); }
    if (u < 0) { eye = CALM; shutting(cx, y, z, -u); eye = DEPTH; return; }
    if (y < V.h + 40) { x.drawImage(open.canvas, cx - W / 2 * z, y, W * z, OPEN * z); crease(cx, y + OPEN / 2 * z, z, .35, 1); if (u > 0) crease(cx, y, z, 1, 1); else brow(cx, y, z); rim(cx, y + OPEN * z, z, 2.4); }
    laid(cx, y, z);
  }
  function brow(cx, y, z) { x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(cx - W / 2 * z, y, W * z, .9); const g = x.createLinearGradient(0, y, 0, y + 9 * z); g.addColorStop(0, 'rgba(24,12,36,.13)'); g.addColorStop(1, 'rgba(24,12,36,0)'); x.fillStyle = g; x.fillRect(cx - W / 2 * z, y, W * z, 9 * z); }
  // First half of c: the lower half folds up. Second half: the card turns over.
  const folded = c => smooth(0, 1, c * 2), turnedBy = c => smooth(0, 1, c * 2 - 1), THICK = 9, STACK = 6.5;
  const rim = (cx, y, k, t, way = 1) => { const h = Math.max(.6, t * k), top = way > 0 ? y : y - h; backing(cx, y, k, top + h / 2); x.fillStyle = INKS.paper; x.fillRect(cx - W / 2 * k, top, W * k, h); x.fillStyle = 'rgba(40,22,40,.3)'; x.fillRect(cx - W / 2 * k, way > 0 ? top + h - .5 : top, W * k, .6); };
  const stack = (cx, y, k, t, way) => { if (t * k < .3) return; backing(cx, y, k * .98, y + way * Math.max(0, t * k - 2 * brim())); for (let i = 0; i < 5; i++) { const h = t * k / 5, top = way > 0 ? y + i * h : y - (i + 1) * h, w = (W - (i % 2) * 1.2) * k; x.fillStyle = i % 2 ? '#e2dccf' : '#f8f4ec'; x.fillRect(cx - w / 2, top, w, h + .3); x.fillStyle = 'rgba(40,22,40,.26)'; x.fillRect(cx - w / 2, way > 0 ? top + h - .4 : top, w, .5); } }; // stacked sheets, edge on
  const fan = (c, n) => { const f = folded(c), tuck = 1 - smooth(.75, 1, f); return c * 2 > 1 ? [] : DRAWINGS.slice(Math.max(0, n - 5), n - 1).map((h, i, all) => [h.picture(clock), (.034 + (all.length - 1 - i) * .012 * Math.sin(Math.PI * f)) * tuck, .02]).concat([[blank.canvas, .015 * tuck, .3]]); };
  // The lower half and everything on it are one picture.
  const ROOM = 80; let lap = null;
  function lying() {
    const r = Math.min(K, zoom.rest() * V.d * 1.15); if (lap?.r !== r) lap = Object.assign(board(W + 2 * ROOM, H + ROOM, r), { r });
    lap.clearRect(0, 0, W + 2 * ROOM, H + ROOM); lap.drawImage(low.canvas, ROOM, 0, W, H); lap.save(); lap.translate(ROOM, -H); lines(lap); lap.restore(); return lap.canvas;
  }
  function shutting(cx, y, z, c) {
    const a = Math.PI * folded(c), b = Math.PI * turnedBy(c), mid = y + H * z; nextCard(cx, y, z);
    if (c * 2 < 1) {
      const up = a > Math.PI / 2, dim = folded(c), g = x.createLinearGradient(0, mid, 0, y); g.addColorStop(0, `rgba(24,12,36,${.42 * dim})`); g.addColorStop(1, `rgba(24,12,36,${.14 * dim})`);
      x.drawImage(open.canvas, 0, 0, open.canvas.width, open.canvas.height / 2, cx - W / 2 * z, y, W * z, H * z); brow(cx, y, z); laid(cx, y, z, y, mid); x.fillStyle = g; x.fillRect(cx - W / 2 * z, y, W * z, H * z);
      if (up) stack(cx, mid, z, STACK, 1); const p = up ? panel(cover.canvas, H, cx, mid, z, a, true, .7) : panel(lying(), H, cx, mid, z, a, false, 1, ROOM); rim(cx, p.y, p.k, 3 * Math.sin(a), up ? -1 : 1);
      if (up) { const h = 90 * Math.sin(a) * z, q = x.createLinearGradient(0, p.y, 0, p.y - h); q.addColorStop(0, 'rgba(24,12,36,.3)'); q.addColorStop(1, 'rgba(24,12,36,0)'); if (h > 1 && p.y > y) { x.fillStyle = q; x.fillRect(cx - W / 2 * z, Math.max(y, p.y - h), W * z, Math.min(h, p.y - y)); } } else crease(cx, mid, z, .35 + .5 * Math.sin(a), 1);
      return;
    }
    // The card turns about its middle. The strands hang from its open edge.
    const over = b > Math.PI / 2, s = Math.sin(b), at = y + H / 2 * z, lip = edge(at, H / 2, z, Math.PI + b); hanging(cx, lip.y, lip.k);
    if (b < .002 || b > Math.PI - .002) { x.drawImage(over ? faces.whole : cover.canvas, cx - W / 2 * z, y, W * z, H * z); return stack(cx, mid, z, STACK, 1); }
    const [top, bottom] = over ? faces.back : faces.front, on = at + (over ? 1 : -1) * THICK / 2 * s * z, deep = Math.abs(Math.cos(b));
    const away = over ? panel(bottom, H / 2, cx, on, z, Math.PI + b, false, 0) : panel(top, H / 2, cx, on, z, Math.PI + b, true, 0), near = over ? panel(top, H / 2, cx, on, z, b, true, 0) : panel(bottom, H / 2, cx, on, z, b, false, 0);
    const seam = 3 * deep, px = K * 1.5, face = over ? faces.whole : cover.canvas; x.drawImage(face, 0, face.height / 2 - px, face.width, 2 * px, cx - W / 2 * z, on - seam / 2 * z, W * z, seam * z); // covers the seam between the halves
    const g = x.createLinearGradient(0, away.y, 0, near.y); g.addColorStop(0, `rgba(24,12,36,${.34 * s})`); g.addColorStop(1, `rgba(24,12,36,${.16 * s})`); x.fillStyle = g; x.beginPath(); x.moveTo(cx - W / 2 * away.k, away.y); x.lineTo(cx + W / 2 * away.k, away.y); x.lineTo(cx + W / 2 * near.k, near.y); x.lineTo(cx - W / 2 * near.k, near.y); x.closePath(); x.fill();
    if (over) { stack(cx, near.y, near.k, THICK * s, -1); stack(cx, away.y, away.k, STACK * deep, 1); } else stack(cx, near.y, near.k, THICK * s + STACK * deep, 1);
  }
  function written(lines, first, start, apart = 34, color = INKS.ink) { // numbered lines, text from index.html
    const c = board(W, H), left = 66, wide = W - left - 14, px = 20, rows = []; sheet(c, W, H, 14 + first); Tag.font(c, 0, px); c.fillStyle = color; c.textBaseline = 'alphabetic';
    lines.forEach((line, i) => { let row = ''; for (const w of line.split(/\s+/)) if (row && c.measureText(row + ' ' + w).width > wide) { rows.push([row, i]); row = w; } else row = row ? row + ' ' + w : w; rows.push([row, i]); });
    const gap = 29; let y = start ?? (H - rows.length * gap - apart * (lines.length - 1)) / 2 + px, was = -1;
    for (const [text, i] of rows) { if (i !== was) { if (i) y += apart; Tag.font(c, 1, 34); c.fillText(first + i, 28, y + 4); Tag.font(c, 0, px); was = i; } c.fillText(text, left, y); y += gap; } return c;
  }
  // The next card. Pencil until active.
  const came = () => ease.both(out), nextTop = () => NEXT + (1 - came()) * 470 + away;
  function nextCard(cx, y, z) {
    if (!out || trip > LEAVE.turn[0]) return; const t = y + nextTop() * z; if (t > V.h + 40) return; cast(cx - W / 2 * z, t, W * z, H * z, .42 * (1 - smooth(...LEAVE.gather, trip))); x.drawImage(pencil.canvas, cx - W / 2 * z, t, W * z, H * z); if (inked) { x.globalAlpha = inked; x.drawImage(ink.canvas, cx - W / 2 * z, t, W * z, H * z); x.globalAlpha = 1; } x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(cx - W / 2 * z, t, W * z, .9); rim(cx, t + H * z, z, 2.4);
    x.save(); x.translate(cx - W / 2 * z, t); x.scale(z, z); HOLES.forEach((h, i) => { x.save(); x.translate(h, EYE); Tag.hole(x, 0, `rgba(35,25,45,${.16 + .3 * glow[i]})`, 1.05 + .35 * glow[i]); x.restore(); });
    x.strokeStyle = `rgba(23,21,28,${mix(.24, .45, inked)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(66, BOX + 42); x.lineTo(372, BOX + 42); x.stroke();
    x.save(); x.textBaseline = 'middle'; x.beginPath(); x.rect(60, BOX, 312, 42); x.clip(); Tag.font(x, 0, Math.max(16, 16 * z) / z); x.fillStyle = input.value ? INKS.ink : PENCIL; if (!input.value || !typing()) x.fillText(input.value || input.placeholder, 66, BOX + 22); x.restore(); // the text of the box. The browser draws it only while typing
    if (trip) { x.textBaseline = 'middle'; x.fillStyle = INKS.ink; x.fillRect(58, SEND, 316, 60); x.fillStyle = '#fffdf8'; x.textAlign = 'center'; Tag.font(x, 1, 19); x.fillText(button.textContent, 216, SEND + 31); } // the button, while the card moves
    x.restore();
  }
  const hanging = (cx, y, k) => laid(cx, y - H * k, k, y);
  function laid(cx, y, z, from = y, to = 1e4) {
    if (y > V.h) return; x.save(); x.beginPath(); x.rect(-1e4, from, 2e4, to - from); x.clip(); x.translate(cx - W / 2 * z, y); x.scale(z, z); lines(x); x.restore();
  }
  const lines = x => { const all = Object.values(STRANDS).sort((a, b) => (a === taken) - (b === taken)); for (const part of ['draw', 'label']) for (const s of all) { x.save(); x.translate(0, s.slip); s[part](x, clock); x.restore(); } }; // tags above the lines, the one in hand on top
  const tall = (u, z) => { let h = 0; for (let j = 0; j < N && j < u; j++) h += height(clamp(u - j), j); return h * z + 20; };
  const where = () => { // position on the screen
    const b = smooth(0, 1, -U), zf = zoom.rest(), zb = zoom.back(); return { z: mix(zf, zb, b), cx: V.w / 2, y: mix(U > 0 ? Math.max(restTop(zf), tall(U, zf)) : restTop(zf), (V.h - mix(540, NEXT + H, came()) * zb) / 2, b) + slap * 5 - rise };
  };

  // ---------- input ----------
  // trip: seconds since the card began to leave, bound: 0 or GONE
  let bump = 0, hint = -1.4, tease = 0, slap = 0, hold = 0, speed = 0, taken = null, down = null, touch = null, quiet = 0, lull = 0, inside = false, out = 0, away = 0, inked = 0, back = false, writing = false, swap = null, rise = 0, aim = null, going = null, glow = [0, 0, 0], trip = 0, bound = 0, look = null, wheeled = 0;
  const pointer = { x: 0, y: 0, near: false };
  const toUnits = (px, py) => { const { z, cx, y } = where(); return [(px - cx) / z + W / 2, (py - y) / z, z]; };
  const put = () => { const all = {}; for (const e of ENDS) { const { held, put: hole, loops } = STRANDS[e]; if (held) all[e] = { hole, loops }; } return all; }, any = () => ENDS.some(e => STRANDS[e].held);
  const along = (s, a, b) => s.line.pts.reduce((d, [px, py]) => py + s.slip > H + 4 && py + s.slip < NEXT + EYE ? Math.min(d, Math.hypot(a - px, b - py - s.slip)) : d, 1e9);
  const over = s => { const [a, b, z] = toUnits(pointer.x, pointer.y), way = (pointer.y - down.y) / z, i = HOLES.reduce((n, h, j) => Math.abs(h - a - touch.dx) < Math.abs(HOLES[n] - a - touch.dx) ? j : n, 0), other = i !== s.hole; return (down.held ? b > NEXT - 12 - (other ? s.reach : 0) : way > 28 || out > .95 && b > H + 30) ? i : -1; }; // the hole a dragged line goes to. -1: none
  const slack = s => { // the loops of a dragged line between the card and the hole. '' for a direct way
    const p = (s.pts || []).map(([a, b]) => [a, b + s.slip]), i = p.findIndex(([, b]) => b > H + 4); if (i < 0 || i > p.length - 3) return ''; const way = p.slice(i), low = Math.max(NEXT - 20, ...way.map(q => q[1])), pts = way.map(([a, b]) => [a, clamp((b - H) / (low - H)) * 120]);
    const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), end = pts[pts.length - 1]; if (pts.reduce((d, q, j) => d + (j ? len(q, pts[j - 1]) : 0), 0) < len(pts[0], end) * 1.35 + 60) return '';
    const thin = (a, b, d) => { let far = d, k = 0; const [ax, ay] = pts[a], [bx, by] = pts[b], l = len(pts[a], pts[b]); for (let j = a + 1; j < b; j++) { const o = l < 1 ? len(pts[j], pts[a]) : Math.abs((bx - ax) * (ay - pts[j][1]) - (ax - pts[j][0]) * (by - ay)) / l; if (o > far) { far = o; k = j; } } return k ? [...thin(a, k, d), ...thin(k, b, d)] : [pts[a]]; };
    let few, d = 3; do few = thin(0, pts.length - 1, d).slice(1); while (few.length > 24 && (d *= 1.3)); return marks(few.map(([a, b]) => [a, b / 120]));
  };
  const pick = (px, py) => { const [a, b, z] = toUnits(px, py); let best = null, d = 34 / z; for (const k in STRANDS) { const s = STRANDS[k], at = s.grab(a, b - s.slip), g = s.in === 1 && at ? b > H && b < NEXT + EYE + 22 ? along(s, a, b) : 1e9 : at; if (g < d) { d = g; best = s; } } return best; };
  const holeAt = (px, py) => { const [a, b, z] = toUnits(px, py); return U === -1 && out > .95 ? HOLES.findIndex(h => Math.hypot(a - h, b - NEXT - EYE) < 22 / z) : -1; }, lineAt = i => STRANDS[ENDS.find(e => STRANDS[e].held && STRANDS[e].hole === i) || ENDS.find(e => STRANDS[e].hole === i)], swapIn = s => { undo(); s.held ? let_go(s) : pull(s); };
  const onNext = (px, py) => { const [a, b] = toUnits(px, py); return U === -1 && out > .95 && b > NEXT && b < NEXT + H && a > 0 && a < W; };
  const pastAt = (px, py) => { const [a, b] = toUnits(px, py), j = Math.floor(-b / H), h = DRAWINGS[N - 1 - j]; return b < 0 && j < U && h && h.at ? h.at(a, H + b + j * H) : null; }; // tag on an open sheet of the chain
  const raise = () => { hint = 0; };
  const stay = () => N > Q ? 1e9 : LINGER; // the chain stays open until the next input
  const pulled = p => { const stick = 30; return Math.max(0, p - stick * (1 - Math.exp(-p / stick))) / (H * zoom.rest()); }, unpulled = u => { const t = u * H * zoom.rest(); let p = t; for (let i = 0; i < 12; i++) p = t + 30 * (1 - Math.exp(-p / 30)); return u > 0 ? p : 0; };
  const turn = to => { aim = to; hint = 9; hold = 0; if (still.matches) { U = to; aim = null; veil = 1; } input.blur(); }; // 0: open, -1: folded and turned over

  function begin() { while (prepare.length) prepare.shift()(); if (phase !== 'closed') return; phase = 'opening'; T = 0; canvas.style.cursor = 'default'; if (still.matches) { DRAWINGS.forEach(h => h.to(1)); for (const k in STRANDS) STRANDS[k].out = 1; T = S.pull[1]; veil = 1; } }
  const press = e => {
    e.preventDefault(); pointer.x = e.clientX; pointer.y = e.clientY; pointer.near = true; quiet = 0;
    if (trip || bound) { if (trip === GONE) bring(); return; } if (phase === 'closed') return begin(); if (phase === 'opening') { down = { at: clock }; if (T < S.strands[1]) hurry = 5; return; }
    try { canvas.setPointerCapture(e.pointerId); } catch { }
    const s = U < 0 && U > -1 ? null : pick(e.clientX, e.clientY); down = { aim, held: !!s?.held, put: !s && onNext(e.clientX, e.clientY), x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId, from: U, p: unpulled(U), way: 0, fast: 0, t: e.timeStamp, wrote: typing() }; input.blur(); aim = null; hold = 0; speed = 0; canvas.style.cursor = 'grabbing';
    if (s) { taken = s; const [a, b] = toUnits(e.clientX, e.clientY), [ex, ey] = s.end; touch = { dx: s.held ? 0 : ex - a, dy: s.held ? 0 : ey + s.slip - b, x: ex, y: ey }; s.back = false; }
  };
  const move = e => {
    const dt = e.timeStamp - (down?.t ?? 0), was = pointer.y; pointer.x = e.clientX; pointer.y = e.clientY; pointer.near = e.pointerType === 'mouse' || !!down; if (phase !== 'rest') return; quiet = 0; if (trip) { canvas.style.cursor = trip === GONE ? 'pointer' : 'default'; return; }
    if (!down) { canvas.style.cursor = pick(e.clientX, e.clientY) || lineAt(holeAt(e.clientX, e.clientY)) || pastAt(e.clientX, e.clientY) ? 'pointer' : 'grab'; return; }
    down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y)); if (dt > 0) { down.fast = mix(down.fast, (pointer.y - was) / dt, .5); down.t = e.timeStamp; } if (taken) return;
    const dy = e.clientY - down.y; if (!down.way && Math.abs(dy) > 5) down.way = Math.sign(dy); if (!down.way) return;
    if (down.from > 0 || down.from === 0 && down.way > 0) U = clamp(pulled(Math.max(0, down.p + dy)), 0, N); // down: unfolds the drawings
    else if (down.put) away = Math.max(0, dy) / where().z; // pushes the next card away
    else U = clamp(down.from + dy / (H * zoom.rest() * 1.8), -1, 0); // up: folds and turns over
  };
  const release = e => {
    if (phase === 'opening') { down = null; return; } if (!down) return; const tapped = down.moved < 6 && e.type === 'pointerup', { x: px, y: py } = pointer, s = taken; taken = null; canvas.style.cursor = 'grab';
    const [a, b] = toUnits(px, py);
    if (s) {
      const tag = s.tag && s.grab(a, b - s.slip) === 0;
      if (tapped) { if (U === 0) turn(-1); else if (tag) { going = s.tag.link; look = s; } else swapIn(s); } // front: a tap turns the card over, links open only on the back
      else if (U < 0) { const i = e.type === 'pointerup' ? over(s) : -1; undo(); if (i < 0) let_go(s); else pull(s, i, slack(s)); } // over a hole: tied. Pulled out of the next card: released
      else if (b < 46) s.back = true; // released at the top edge: returns
    } else if (down.put) { const hole = tapped ? holeAt(px, py) : -1; if (away > 60) { undo(); for (const k in STRANDS) let_go(STRANDS[k]); } else if (hole < 0) writing = tapped && !down.wrote; else if (lineAt(hole)) swapIn(lineAt(hole)); }
    else if (U > -1 && U < 0) turn(tapped ? down.aim ?? 0 : down.fast < -.35 ? -1 : down.fast > .35 ? 0 : down.from === 0 ? (U < -.05 ? -1 : 0) : U > -.95 ? 0 : -1);
    else if (tapped) {
      const old = pastAt(px, py); if (old) { going = anchor(old.url); going.once = true; hold = stay(); }
      else if (U === 0 && b < 8 && b > -40) { aim = 1; hold = stay(); } else if (U === 0) { if (b > 0 && b < OPEN && Math.abs(a - W / 2) < W / 2) turn(-1); else raise(); } else if (U === -1 && !down.wrote && b > 0 && b < H) turn(0);
    } else if (U > 0) hold = U > .93 ? stay() : 0;
    down = null; touch = null;
  };
  canvas.addEventListener('click', () => { // opening a project also ties it
    if (writing) { writing = false; activate(); input.focus(); }
    if (going) { going.click(); if (going.once) going.remove(); else if (!sent && !look.held) pull(look); } going = look = null;
  });
  canvas.addEventListener('pointerdown', press); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release); canvas.addEventListener('pointerleave', () => { if (!down) pointer.near = false; });
  canvas.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  addEventListener('hashchange', () => location.reload());
  addEventListener('wheel', e => {
    if (essay.open) return; e.preventDefault(); if (phase === 'closed') return begin(); if (phase !== 'rest' || down) return; const dy = e.deltaY * (e.deltaMode ? 24 : 1), late = e.timeStamp - wheeled < 260; quiet = 0; if (trip || bound) { if (trip === GONE && !late && Math.abs(dy) > 3) bring(); wheeled = e.timeStamp; return; } if (U < 0 || aim !== null || late && wheeled) { if (late) { wheeled = e.timeStamp; return; } }
    if (U < 0 || U === 0 && dy > 0) { if (Math.abs(dy) > 3 && (dy < 0) === U < 0) { wheeled = e.timeStamp; turn(U < 0 ? 0 : -1); } return; } // one flick, one turn
    wheeled = 0; U = clamp(pulled(Math.max(0, unpulled(U) - dy)), 0, N); hold = U > .93 ? stay() : 260; speed = 0;
  }, { passive: false });
  addEventListener('keydown', e => {
    const k = e.key; if (typing() || essay.open) return; if (phase === 'closed') { if (k === 'Enter' || k === ' ') { e.preventDefault(); begin(); } return; } if (phase !== 'rest') return;
    if (trip || bound) { if (trip === GONE && /^(Enter| |Arrow|Page)/.test(k)) { e.preventDefault(); bring(); } return; }
    if (k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); if (U < 0) return turn(0); aim = Math.min(N, Math.floor((aim ?? U) + 1.001)); hold = stay(); } else if (k === 'ArrowDown' || k === 'PageDown') { e.preventDefault(); if (U > 0) { aim = null; hold = 0; } else turn(-1); } else if (k === 'Escape') { aim = null; hold = 0; if (U < 0) turn(0); }
  });

  // ---------- tying, linking, sending ----------
  const via = () => base.spell(put()), page = url => thing(url.replace(/#.*/, ''))?.url, own = page(location.href); let ready = null, mine = false, sent = '', asked = -1e4;
  const slot = () => 'card ' + home, keep = () => { try { (via() || input.value) && !(plain && sent) ? localStorage.setItem(slot(), JSON.stringify({ ends: via(), made: input.value, sent: !!sent })) : localStorage.removeItem(slot()); } catch { } }; // stored per link, on this device. The plain address starts again after sending
  function pull(s, hole = s.hole, loops = '') { Object.assign(s, { held: true, put: hole, loops, back: false, kick: .6 }); if (!sent) say(); keep(); }
  function let_go(s) { s.held = false; s.loops = ''; if (!s.in) s.back = true; keep(); }
  const say = what => { button.textContent = button.dataset[what] || asks; };
  function undo() { if (!sent) return; sent = ''; swap = null; chain = base; hang(); history.replaceState(null, '', home); say(); } // an edit after sending replaces the sent project
  const activate = () => { back = true; form.className = 'back'; }; let left = 0;
  const leave = () => { bound = GONE; input.blur(); tuck(); }, bring = () => { bound = 0; say('again'); };
  const gone = () => { left = left || Date.now(); }, returned = () => { const time = left && Date.now() - left; left = 0; if (time > 6e5) activate(); if (time > 3e3 && sent && U === -1 && button.textContent === button.dataset.copied) leave(); }; // return after ten minutes. A copied card leaves on the first return
  document.addEventListener('visibilitychange', () => document.hidden ? gone() : returned()); addEventListener('blur', gone); addEventListener('focus', returned);
  input.addEventListener('focus', activate);
  const read = () => { const text = input.value.trim(); ready = thing(text.match(/\s(https?:\/\/\S+)/)?.[1] || text); mine = !!ready && page(ready.url) === own; if (mine) ready = null; }; // accepts text before the link
  input.addEventListener('input', e => {
    undo(); say(); read(); if (ready && /paste/i.test(e.inputType || '')) tidy(); keep();
  });
  const tidy = () => { if (ready && !sent) input.value = ready.key; };
  input.addEventListener('blur', () => { tidy(); keep(); scrollTo(0, 0); });
  async function pass(link) { // share sheet or copy. Returns the button state, empty if cancelled
    const url = location.href.replace(/#.*/, '') + link; if (navigator.share) try { await navigator.share({ title: document.title, url }); return 'again'; } catch (e) { if (e.name === 'AbortError') return ''; }
    try { await navigator.clipboard.writeText(url); } catch { const was = input.value; input.value = url; input.select(); if (!document.execCommand('copy')) { say('copy'); return ''; } input.value = was; } return 'copied';
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); quiet = 0; activate(); if (e.timeStamp - asked < 800) return; if (!ready) { say(input.value.trim() && !mine ? 'wrong' : 'empty'); button.animate?.(still.matches ? { opacity: [.4, 1] } : { translate: ['0', '-7px', '6px', '-3px', '0'] }, 300); return input.focus(); }
    for (const k in STRANDS) STRANDS[k].kick = 1; const next = sent ? null : new Chain(base.link).take(ready, put()); asked = e.timeStamp; const how = await pass(sent || next.link); if (!how) return; if (sent) { say(how); if (how === 'again' && !swap) leave(); return; } const end = next.turns.at(-1).end;
    input.blur(); sent = next.link; say(how); history.replaceState(null, '', sent); swap = { end, next, over: how === 'again' }; keep();
  });
  const kept = (() => { try { return JSON.parse(localStorage.getItem(slot())); } catch { return null; } })() || {};
  if (kept.ends) { // return visit: next card out, stored strands tied
    activate();
    prepare.push(...DRAWINGS.map(h => () => h.to(1)), () => {
      const was = base.read(String(kept.ends)); input.value = String(kept.made || ''); read(); for (const e of ENDS) { const s = STRANDS[e]; s.out = 1; if (s.tag) { s.tag.late = 0; s.tag.shown = 1; } Object.assign(s, { put: 0, loops: '' }, was[e], { held: !!was[e], up: was[e] ? 1 : 0 }); if (s.held) s.put = was[e].hole; }
      if (kept.sent && ready) { chain = new Chain(base.link).take(ready, was); sent = chain.link; hang(); for (const e of ENDS) if (STRANDS[e].tag) { STRANDS[e].tag.late = 0; STRANDS[e].tag.shown = 1; } say('again'); }
      phase = 'rest'; U = -1; inside = true; out = inked = 1; hint = 9; veil = 1; for (const e of ENDS) STRANDS[e].slip = HANG[e]; reachOver(); canvas.style.cursor = 'grab'; rest(0); for (const e of ENDS) if (STRANDS[e].held) { STRANDS[e].relax(toward(e, NEXT + EYE - HANG[e]), 1); STRANDS[e].in = STRANDS[e].firm = 1; }
    });
  }

  // ---------- the essay, over the card. One step in the history ----------
  // focus goes to the text: Safari outlines the first button after a tap
  const show = open => { if (open && !essay.open) { essay.showModal(); essay.querySelector('article').focus(); essay.scrollTop = 0; } else if (!open) essay.close(); };
  why.addEventListener('click', () => { show(true); history.pushState({ essay: true }, ''); });
  essay.addEventListener('close', () => { if (history.state?.essay) history.back(); });
  let mark = 0, before = 0; const lift = quote => { document.querySelector('.lifted')?.classList.remove('lifted'); quote?.classList.add('lifted'); }; // out of the fade
  essay.addEventListener('click', e => { // a number goes to its quote, the arrow at a quote back to the same place in the text. The address keeps the chain
    if (e.target.closest('button')) return show(false); const a = e.target.closest('a[href^="#"]'), behavior = still.matches ? 'auto' : 'smooth'; if (!a) return; e.preventDefault(); if (a.closest('section')) return essay.scrollTo({ top: mark, behavior });
    mark = before = essay.scrollTop; const quote = document.getElementById(a.hash.slice(1)); lift(quote); quote.scrollIntoView({ behavior }); quote.animate({ background: ['#f2be47', '#f2be4700'] }, 2400);
  });
  essay.addEventListener('scroll', () => { const up = essay.scrollTop < before; before = essay.scrollTop; if (up && document.querySelector('.lifted')?.getBoundingClientRect().top > innerHeight) lift(); }); // scrolled up past it
  addEventListener('popstate', () => show(history.state?.essay)); show(history.state?.essay);

  // ---------- motion ----------
  function lead(s, px, py) { const before = s.end[2]; s.carry(px, py); const a = before + s.tilt - s.end[2]; s.tilt = Math.atan2(Math.sin(a), Math.cos(a)); }
  const toward = (e, hy) => { // way to a hole in the next card. hy: height of the end
    const s = STRANDS[e], h = s.home.pts, n = h.length - 1, [ex, ey] = h[n], hx = HOLES[s.hole], at = y => y - s.slip, low = Math.min(hy, at(NEXT - 26));
    const near = hx + (hy > low ? beside(holes(), e) * 14 : 0), room = Math.max(0, low - at(268)) ** 2 / 66, from = near + clamp(ex - near, -room, room), straight = s.hole === s.place && !s.loops, m = straight ? n - 34 : h.findLastIndex(p => p[1] < at(246)), way = straight ? [h[m], h[n - 22], [mix(ex, near, .3), mix(ey, hy, .34)], [mix(ex, near, .85), mix(ey, hy, .7)]] : [h[m], [from, at(250)], ...course(from, at(268), near, low, s.loops)];
    return Line.of([...h.slice(0, m), ...line(hy > low || way.length === 4 ? [...way, [hx, hy]] : way).pts], 2);
  };
  const loose = s => !s.held && s !== taken;
  const holes = () => { const at = {}; ENDS.forEach((e, i) => { at[e] = STRANDS[e].held ? STRANDS[e].hole : -1 - i; }); return at; }; // of the lines put in
  function rest(dt) {
    if (trip !== bound) { trip = still.matches ? bound : clamp(trip + (bound ? dt : -dt * 1.8), 0, GONE); if (still.matches) veil = 1; }
    const soon = f => 1 - Math.exp(-dt * f), want = U === -1 && (any() || taken && down.moved > 10) ? 1 : 0, inn = ENDS.filter(e => STRANDS[e].held), mess = inn.some((e, i) => STRANDS[e].hole !== STRANDS[e].place || STRANDS[e].loops || inn.some((o, j) => j < i && STRANDS[o].hole === STRANDS[e].hole)), aimed = taken && U === -1 && down.moved > 10 ? over(taken) : -1;
    const up = 160 * smooth(...LEAVE.gather, trip); // the lines go in with the next card
    HOLES.forEach((h, i) => { glow[i] = mix(glow[i], i === aimed ? 1 : 0, soon(14)); });
    if (U > -.5 === inside) { inside = !inside; relay(); for (const k in STRANDS) { const s = STRANDS[k]; if (s.pts) { s.pts = null; s.build(); s.back = s.eased = false; s.in = 0; } } } // hidden inside the card, reset to the home shape
    lull = U === -1 && (out === 0 || out === 1) ? lull + dt : 0;
    if (taken && touch && (!taken.held || down.moved > 6)) { // the end follows the pointer, the strand follows the end
      const edge = 14, [a, b, z] = toUnits(clamp(pointer.x, edge, V.w - edge), clamp(pointer.y, edge, V.h - edge)), [l] = toUnits(edge, 0), [r] = toUnits(V.w - edge, 0), [, low] = toUnits(0, V.h - edge), k = soon(16); if (taken.held) { undo(); taken.held = false; }
      if (taken.line.len < 2200) { touch.x = mix(touch.x, clamp(a + touch.dx, l, r), k); touch.y = mix(touch.y, clamp(b + touch.dy, 12, low) - taken.slip, k); }
      const from = taken.last; if (Math.hypot(touch.x - from[0], touch.y - from[1]) > 2.5) lead(taken, touch.x, touch.y);
      taken.tilt *= Math.exp(-dt * 11);
    }
    for (const k in STRANDS) {
      const s = STRANDS[k], pulse = lull < 7 && !want && !sent && !taken && !still.matches && s.tag ? 16 : 0, dip = pulse ? pulse * Math.max(0, Math.sin(lull * 1.9 - ENDS.indexOf(k) * .9)) ** 6 : 0; // before the first one is taken, each strand dips in turn, then rests
      if (s !== taken) s.tilt *= Math.exp(-dt * 7); s.leave = mix(s.leave, swap?.end === k && !s.in && !s.pts ? 1.03 : 0, soon(7)); s.dip = mix(s.dip || 0, dip, soon(12)); if (s !== taken && !s.in) s.hole = s.held ? s.put : chain.at[k]; // a loose line stays in its place
     
      const above = Object.values(STRANDS).filter(o => o.tag && loose(o) && o.hole === s.hole).map(o => o.hook[1] + o.slip), rows = ROWS.filter(y => above.every(t => Math.abs(y - t) > 44)), high = mess || above.length ? rows[inn.filter(e => STRANDS[e].hole === s.hole).indexOf(k)] ?? ROWS[2] : TAGS[k]; s.high = mix(s.high ?? high, high, soon(8)); const side = U === -1 && s.held ? s.hole - 1 : s.lean; s.side = mix(s.side ?? side, side, soon(8)); s.up = clamp(s.up + (s.held && U === -1 ? dt * 3 : s === taken ? 0 : -dt * 5));
      s.slip = U > -.5 ? 0 : HANG[k] + s.dip - 150 * s.leave - up; // front: on the sheet. Back: hanging out of it
      if (swap?.end === k && s.leave > 1) { chain = swap.next; hang(false); s.tag.shown = 1; s.tag.late = 0; swap = swap.over && { over: true }; } // the old tag leaves, the new one enters
      const free = s !== taken || down.moved <= 6, goes = U === -1 && s.held && free && s.hole === s.put && swap?.end !== k, hover = NEXT - GAP[k] - HANG[k] + Math.min(0, away) + up, hole = NEXT + away + EYE - s.slip; s.gate = nextTop() + EYE - s.slip;
      if (!free) s.in = 0; else if (goes && out === 1 && (s.in || Math.hypot(s.last[0] - HOLES[s.hole], s.last[1] - hover) < 3)) s.in = Math.min(1, s.in + dt * 2.2); else if (!goes) s.in = Math.max(0, s.in - dt * 4);
      const key = [s.hole, s.loops, s.place, beside(holes(), k)].join(); if (key !== s.key) { s.key = key; s.firm = 0; } s.firm = Math.min(1, s.firm + dt * 1.6);
      if (s.in || goes && want) { if (s.in < 1 || s.firm < 1 || Math.abs(s.done - hole) > .01) s.relax(toward(k, mix(hover, hole, ease.both(s.in))), s.in ? mix(soon(8), 1, s.firm ** 2) : soon(trip ? 30 : 8)); s.done = s.firm < 1 ? 1e9 : hole; s.back = false; s.eased = true; } // over its hole first, then in
      else if (U < 0 && s.pts && s !== taken && (U < -.5 || Math.abs(s.last[0] - W / 2) > W / 2 + 40 || s.last[1] > OPEN + 40)) s.back = true;
      if (s.tag) { // tags lag behind the end
        const t = s.tag, [hx] = s.hook, vx = (hx - (t.x ?? hx)) / Math.max(dt, .001); t.x = hx; if (s.out >= 1 && (t.late -= dt) <= 0) { if (!t.shown && s === STRANDS[chain.turns.at(-1).end]) s.kick = 1; t.shown = Math.min(1, t.shown + dt * 3); }
        const lean = clamp(-vx * .0022, -.7, .7) + s.side * .04 + (still.matches ? 0 : Math.sin(clock * 1.1 + s.reach) * .02); t.speed += ((lean - t.swing) * 90 - t.speed * 9) * dt; t.swing += t.speed * dt;
      }
      if (s.back && s.pts && (U < 0 || s.eased)) { s.eased = true; if (s.relax(s.home, soon(9)) < .8) { s.pts = null; s.build(); s.back = s.eased = false; } } else if (s.back && (!s.pts || s.reel(Math.max(5, Math.round((s.pts.length - s.home.n) * dt * 9))))) s.back = false;
      s.kick = (s.kick || 0) * Math.exp(-dt * 3); const [ex, ey, a] = s.end, idle = still.matches || U % 1 ? 0 : Math.sin(clock * .9 + ex) * .035 + Math.sin(clock * 1.7 + ex * 2) * .012; let to = idle + Math.sin(clock * 26) * .22 * s.kick;
      s.sway += (to - s.sway) * soon(6); s.curl = 1 + (still.matches ? 0 : .16 * Math.sin(clock * .8)) - (s === taken ? .45 : 0);
    }
    if (swap && !swap.end && ENDS.every(e => STRANDS[e].leave < .02 && (!STRANDS[e].held || STRANDS[e].in === 1))) { swap = null; if (U === -1) leave(); }
    const hung = Object.values(STRANDS).filter(s => s.tag).sort((a, b) => a.hook[0] - b.hook[0]); // tags at one height keep apart. A tag on a loose line stays, the other one makes room
    hung.forEach((s, i) => { let to = 0; hung.forEach((q, j) => { const way = Math.sign(i - j); if (way && Math.abs(q.hook[1] + q.slip - s.hook[1] - s.slip) < 44) to += way * Math.max(0, (q.tag.w + s.tag.w) / 2 + 5 - way * (s.hook[0] + s.side * s.tag.w * .28 - q.hook[0] - q.side * q.tag.w * .28)) * (U > -.5 || loose(s) === loose(q) ? .5 : loose(s) ? 0 : 1); }); s.apart = mix(s.apart || 0, to, soon(5)); });
    if (!down) {
      if (aim !== null && U <= 0 && aim <= 0) { const was = U; U = U < aim ? Math.min(aim, U + dt / CLOSE) : Math.max(aim, U - dt / CLOSE); if (was > -.5 && U <= -.5) slap = .6; if (U === aim) aim = null; }
      else if (aim !== null) { U = mix(U, aim, soon(9)); if (Math.abs(U - aim) < .004) { U = aim; aim = null; } }
      else if (U > .93 && U % 1 && hold > 0 && quiet > .3) aim = Math.max(1, Math.round(U)); // a half open page opens fully
      else if (U > 0) { if (hold > 0) { hold -= dt * 1000; speed = 0; } else { speed += dt * (U > 1 ? 7 : 11); U = Math.max(0, U - speed * dt); if (!U) { slap = Math.min(1, speed / 5); speed = 0; } } }
    }
    slap *= Math.exp(-dt * 13);
    out = still.matches ? want : want ? Math.min(1, out + dt / .9) : Math.max(0, out - dt / .6); if (!out || !down) away = !out ? 0 : want ? mix(away, 0, soon(10)) : away; if (trip) away = -NEXT * smooth(...LEAVE.gather, trip);
    inked = back ? still.matches ? 1 : Math.min(1, inked + dt / .4) : 0;
    if (U === 0 && !down && aim === null) hint += dt; else hint = 9; // one small lift, then still
    const show = hint > 0 && hint < 2.4 && !still.matches ? Math.sin(Math.PI * hint / 2.4) ** 2 : 0; bump = Math.abs(bump + .085 * show) < .0004 ? -.085 * show : mix(bump, -.085 * show, soon(20));
    tease += ((pointer.near && !down && U === 0 && pointer.y < where().y + 24 ? .9 : 0) - tease) * soon(12);
    if (typing() && window.visualViewport) { const { z, y } = where(), v = visualViewport; rise = mix(rise, Math.max(0, y + rise + (NEXT + H + 6) * z - v.offsetTop - v.height), soon(12)); } else rise = rise < .5 ? 0 : mix(rise, 0, soon(12)); // clear of the keyboard
    const { y, z, cx } = where(), gx = pointer.near ? clamp((pointer.x - cx) / (120 * z), -1, 1) : Math.sin(clock * .7), gy = pointer.near ? clamp((pointer.y - (y - 200 * z * clamp(U))) / (150 * z), -1, 1) : .3, f = soon(14); gaze.x = mix(gaze.x, gx, f); gaze.y = mix(gaze.y, gy, f); gaze[0] = gaze.x; gaze[1] = gaze.y; gaze.blink = clock % 3.4 < .13 || (!down && U > 0 && U < .5 && !bump) ? 1 : 0;
  }
  function frame(ms) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || 0), idle = phase === 'closed' ? !prepare.length : phase === 'rest' && !down && (U === 0 || U === -1) && quiet > 2.5 && !bump && !swap && trip === bound; if (!innerWidth || !innerHeight || essay.open || idle && ms - last < 30) return; if (phase === 'opening' || down) { heavy = mix(heavy, ms - last, .06); if (heavy > 38 && sharp > 1.5) { sharp = V.d * .75; heavy = 0; measure(); } } // slow device: lower resolution, same speed
    last = ms; clock += still.matches ? 0 : dt; quiet += dt;
    if (canvas.width !== Math.round(innerWidth * V.d) || !typing() && canvas.height !== Math.round(innerHeight * V.d)) measure();
    x.setTransform(V.d, 0, 0, V.d, 0, 0); x.imageSmoothingQuality = 'high'; x.fillStyle = V.desk; x.fillRect(0, 0, V.w, V.h);
    if (phase === 'closed') { if (prepare.length) prepare.shift()(); if (!kept.ends) shut(); }
    else if (phase === 'opening') {
      const wait = down && T >= S.strands[1] && T < S.fold[0] + .05; if (!wait) T += dt * (still.matches ? .45 : T < S.strands[1] ? hurry : 1); if (T > S.strands[1]) hurry = 1;
      ENDS.forEach((k, i) => { STRANDS[k].out = Math.max(STRANDS[k].out, ease.out(clamp((T - S.strands[0] - i * .16) / (S.strands[1] - S.strands[0] - .32)))); });
      if (still.matches && T >= S.fold[0]) { veil = 1; T = S.end; }
      if (T >= S.end) { phase = 'rest'; U = 0; canvas.style.cursor = 'grab'; DRAWINGS.forEach(h => h.to(1)); reachOver(); rest(0); const p = where(); draw(p.cx, p.y, p.z, U); } else opening();
    } else { rest(dt); const p = where(); if (trip) sending(p); else draw(p.cx, p.y, p.z, U + bump); }
    laidOver();
    if (veil > .01) { x.globalAlpha = veil; x.fillStyle = V.desk; x.fillRect(0, 0, V.w, V.h); x.globalAlpha = 1; veil -= dt * 2; }
  }
  let seen = 0;
  function laidOver() { // links and form, positioned over the canvas
    const p = phase === 'rest' && where(), put = (el, l, t, w, h, least = 0, size = 16) => { el.style.cssText = `width:${w * p.z}px;height:${h * p.z}px;transform:translate(${p.cx + (l - W / 2) * p.z}px,${p.y + t * p.z}px);font-size:${Math.max(least, size * p.z)}px`; };
    for (const end of ENDS) { const s = STRANDS[end], g = s.tag; if (!g) continue; const [hx, hy] = s.hook; g.link.hidden = !p || !!trip; if (p) put(g.link, hx - g.w / 2 + s.over, hy + s.slip - 10, g.w, 44); }
    form.hidden = why.hidden = !p || !out || !!trip; seen = trip ? 1 : form.hidden ? 0 : Math.min(1, seen + .12); form.style.opacity = seen * (1 - clamp(veil)); if (!form.hidden) { put(input, 60, nextTop() + BOX, 312, 42, 16); if (!typing()) input.style.color = 'transparent'; put(button, 58, nextTop() + SEND, 316, 60, 0, 19); put(why, W - 172, nextTop() + 220, 172, 60, 0, 15); }
  }
  function shut() { // the closed card
    const z = zoom.card(), cx = V.w / 2, y = V.h / 2 - H / 2 * z, lift = .05 + (still.matches ? 0 : .07 * Math.max(0, Math.sin(clock * 1.5)) ** 2) + (pointer.near ? .1 : 0); shut.l = mix(shut.l ?? lift, lift, .12);
    if (!cover) return; x.save(); x.translate(cx, V.h / 2); x.rotate(-.045); x.translate(-cx, -V.h / 2); closed(cx, y, z, 0, 1, shut.l); x.restore();
  }
  function closed(cx, y, z, slip, ends, lift) {
    cast(cx - W / 2 * z, y, W * z, H * z, .55); dangling(cx, y + H * z + 4, z, ends); x.drawImage(cover.canvas, cx - W / 2 * z, y, W * z, H * z); edges(cx, y + H * z, z, 5, 1);
    x.fillStyle = `rgba(24,12,36,${.34 - lift * .4})`; x.fillRect(cx - W / 2 * z, y, W * z, H * z); panel(wrapping(slip), H, cx, y, z, lift, false); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(cx - W / 2 * z, y, W * z, 1);
  }
  function sending(p) { // the next card goes in, the card turns over, the thread goes around it, and it slides away
    if (trip === GONE) return; const part = k => clamp((trip - LEAVE[k][0]) / (LEAVE[k][1] - LEAVE[k][0])), cx = V.w / 2, home = zoom.card(), m = smooth(.4, LEAVE.turn[1], trip), z = Math.exp(mix(Math.log(p.z), Math.log(home), m)), y = mix(p.y + H / 2 * p.z, V.h / 2, m) - H / 2 * z, q = part('go'), far = (q < .5 ? q * q : q - .25) / .75, wrap = part('wrap');
    x.save(); x.translate(cx + V.w * .22 * far, V.h / 2 - (V.h / 2 + H * z) * far); x.rotate(-.045 * m + .35 * far); x.translate(-cx, -V.h / 2);
    if (wrap) closed(cx, y, z, 1 - smooth(0, 1, wrap), smooth(0, .6, wrap), .05 * smooth(.8, 1, wrap)); else draw(cx, y, z, part('turn') / 2 - 1); x.restore();
  }

  new MutationObserver(measure).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', measure);
  measure(); requestAnimationFrame(frame);
  window.card = { get bump() { return bump; }, get state() { return { phase, T, U, link: chain.link, via: via(), sent, out, trip, gone: trip === GONE }; }, where }; // for inspection
}
