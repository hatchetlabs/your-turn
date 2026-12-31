// Shared by all drawings: units, colors, paper, lines, brushes.
// Units: a panel is 400 x 280, the open sheet 400 x 560.
const W = 400, H = 280, OPEN = 560, K = 3; // K: canvas pixels per unit

const INKS = {
  paper: '#f8f5ef', ink: '#17151c', blue: '#143f8c', red: '#ee3a2a',
  gold: '#f9b31f', pink: '#f59bb4', green: '#2c8f55', deep: '#0c2456',
};

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const ease = { out: t => 1 - (1 - t) ** 3, in: t => t ** 3, both: t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2,
  back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 };

function random(seed) {
  let a = seed * 2654435761 >>> 0;
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.in = (a, b) => a + (b - a) * r();
  r.bell = () => (r() + r() + r() + r() - 2) / 1.2;
  r.pick = list => list[r() * list.length | 0];
  return r;
}
const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise(x, y = 0, s = 0) { // value noise, 0..1
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v);
}
const wobble = (x, s, y = 0) => noise(x, y, s) * 2 - 1;

function rgb(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function tint(c, t, a = 1) { // t < 0: toward black, t > 0: toward white
  const k = t < 0 ? 0 : 255; t = Math.abs(t);
  const [r, g, b] = rgb(c).map(v => Math.round(mix(v, k, t)));
  return `rgba(${r},${g},${b},${a})`;
}

function board(w, h, k = K) {
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d'); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; return x;
}

// A line through points in even steps, with position and angle at any distance.
class Line {
  constructor(pts, step = 2, closed = false) {
    const raw = [], n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], m = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 2));
      for (let k = 0; k < m; k++) {
        const t = k / m, t2 = t * t, t3 = t2 * t;
        raw.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
      }
    }
    raw.push(closed ? raw[0] : pts[n - 1]);
    Line.even(this, raw, step);
  }
  static of(raw, step = 2) { const l = Object.create(Line.prototype); Line.even(l, raw, step); return l; }
  static even(l, raw, step) {
    let len = 0; const d = [0];
    for (let i = 1; i < raw.length; i++) d.push(len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const n = Math.max(1, Math.round(len / step)); l.pts = []; l.len = len; l.n = n;
    for (let i = 0, j = 0; i <= n; i++) {
      const s = len * i / n; while (j < d.length - 2 && d[j + 1] < s) j++;
      const f = d[j + 1] > d[j] ? (s - d[j]) / (d[j + 1] - d[j]) : 0, p = raw[j], q = raw[Math.min(j + 1, raw.length - 1)];
      l.pts.push([mix(p[0], q[0], f), mix(p[1], q[1], f)]);
    }
  }
  at(t) { // 0..1 -> [x, y, angle]
    const f = clamp(t) * this.n, i = Math.min(this.n - 1, f | 0), p = this.pts[i], q = this.pts[i + 1], g = f - i;
    const a = this.pts[Math.max(0, i - 1)], b = this.pts[Math.min(this.n, i + 2)];
    return [mix(p[0], q[0], g), mix(p[1], q[1], g), Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  side(t, o) { const [x, y, a] = this.at(t); return [x - Math.sin(a) * o, y + Math.cos(a) * o]; }
  shift(o) { return Line.of(this.pts.map((p, i) => this.side(i / this.n, typeof o === 'function' ? o(i / this.n) : o)), this.len / this.n); }
  trace(x, a = 0, b = 1) {
    const m = Math.max(1, Math.ceil((b - a) * this.n)); x.beginPath();
    for (let i = 0; i <= m; i++) { const p = this.at(mix(a, b, i / m)); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }
  }
  shape(x) { x.beginPath(); this.pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); }
}
const line = (pts, step) => new Line(pts, step);
const loop = (pts, step) => new Line(pts, step, true);
const straight = (pts, step) => Line.of(pts, step);
const oval = (x, y, rx, ry = rx, step = 2) => { const p = []; for (let i = 0; i <= 72; i++) p.push([x + rx * Math.cos(i / 72 * TAU), y + ry * Math.sin(i / 72 * TAU)]); return Line.of(p, step); };

// One tile of paper grain, shared by all sheets.
const Tile = {
  get grain() {
    const n = 420, c = board(n, n, 1), im = c.createImageData(n, n), d = im.data;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = .55 * hash(x, y, 3) + .45 * hash(x >> 1, y >> 1, 4) - .5, i = (y * n + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = v < 0 ? 40 : 255; d[i + 3] = Math.abs(v) * 34;
    }
    c.putImageData(im, 0, 0); Object.defineProperty(this, 'grain', { value: c.canvas }); return c.canvas;
  },
  get tooth() { // height of the paper surface, 0..1
    const n = 384, v = new Float32Array(n * n);
    const wrap = (x, y, f, s) => { const p = n / f, i = Math.floor(x / f), j = Math.floor(y / f), u = x / f - i, w = y / f - j, a = u * u * (3 - 2 * u), e = w * w * (3 - 2 * w); return mix(mix(hash(i % p, j % p, s), hash((i + 1) % p, j % p, s), a), mix(hash(i % p, (j + 1) % p, s), hash((i + 1) % p, (j + 1) % p, s), a), e); };
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++) v[i++] = .42 * wrap(x, y, 4, 9) + .33 * wrap(x, y, 8, 10) + .25 * hash(x, y, 11);
    Object.defineProperty(this, 'tooth', { value: v }); return v;
  },
  made: {},
  wax(color, bite) { // color on that surface. A higher bite leaves more paper bare
    const key = color + bite; if (this.made[key]) return this.made[key];
    const n = 384, c = board(n, n, 1), im = c.createImageData(n, n), d = im.data, [r, g, b] = rgb(color), v = this.tooth;
    for (let i = 0, j = 0; j < v.length; i += 4, j++) { const z = (v[j] - .5) * 40; d[i] = clamp(r + z, 0, 255); d[i + 1] = clamp(g + z, 0, 255); d[i + 2] = clamp(b + z, 0, 255); d[i + 3] = clamp((v[j] - bite) * 9) * 235; }
    c.putImageData(im, 0, 0); return this.made[key] = c.canvas;
  },
};
function patterned(x, tile, k = K) { if (tile.as?.k === k) return tile.as.p; const p = x.createPattern(tile, 'repeat'); if (p.setTransform && typeof DOMMatrix !== 'undefined') p.setTransform(new DOMMatrix([1 / k, 0, 0, 1 / k, 0, 0])); tile.as = { k, p }; return p; }
function grain(x, w, h, a = 1) { x.save(); x.globalAlpha = a; x.fillStyle = patterned(x, Tile.grain); x.fillRect(0, 0, w, h); x.restore(); }
function sheet(x, w, h, seed = 1) {
  x.fillStyle = INKS.paper; x.fillRect(0, 0, w, h);
  const r = random(seed * 77);
  for (let i = 0; i < w * h / 1500; i++) {
    const a = r() * TAU, l = r.in(3, 10), px = r() * w, py = r() * h;
    x.strokeStyle = r() < .5 ? 'rgba(120,100,70,.10)' : 'rgba(255,255,255,.5)'; x.lineWidth = .35;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l, py + Math.sin(a) * l, px + Math.cos(a + .8) * l * 1.6, py + Math.sin(a + .8) * l * 1.6); x.stroke();
  }
  grain(x, w, h, .8);
}

// A wide brush. dry: how much of the line the bristles skip.
function brush(x, l, width, a, b, { color = INKS.ink, dry = .3, seed = 1, alpha = .92, load = 1, hairs = 2.1 } = {}) {
  const top = Math.max(...[0, .15, .3, .5, .7, .85, 1].map(width)), n = Math.max(3, Math.round(top * hairs)), r = random(seed), step = Math.min(.05, 1.8 / l.len);
  x.strokeStyle = color; x.globalAlpha = alpha; x.lineCap = 'butt';
  for (let j = 0; j < n; j++) {
    const o = (j + .5) / n * 2 - 1 + r.bell() * .05, edge = Math.abs(o), wet = r.in(.55, 1.15) * load, fat = top / n * r.in(1.25, 2.3);
    const start = (edge ** 2 * top * .42 + r() * top * .12) / l.len, end = 1 - r() * top * dry * .8 / l.len;
    x.lineWidth = fat; let on = false; x.beginPath();
    for (let t = a; ; t = Math.min(b, t + step)) {
      const w = width(t), d = t * l.len, dryness = dry * (.25 + t * 1.25) + edge * edge * .16;
      const ink = noise(d * .035, j * .9, seed) * .74 + noise(d * .12, j * 1.7, seed + 5) * .26, p = l.side(t, o * w / 2 + wobble(d * .04, seed + 3, j * .3) * .35);
      const yes = ink * wet + .28 > dryness * 1.25 && edge * top < w + .2 && t >= start && t <= end;
      if (yes) on ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); on = yes;
      if (t >= b) break;
    }
    x.stroke();
  }
  x.globalAlpha = 1;
}

// A drawing: one panel.
//   out    x of each line that leaves, 0 to 400. Passed to the next drawing.
//   draw   called once with { from, to, paper, op, piece, random }. from: out of the previous drawing. to: out of this one.
//          May return a function, called every frame with (x, t, now, look). x: 2D context on clean paper.
//          t: 0 to 1 while the drawing appears. now: seconds. look: pointer direction, -1 to 1 per axis.
//          op(a, b, f): permanent marks between times a and b. f(x, p, q) draws from p to q.
//          piece(a, b, f): redrawn until b, then fixed. f(x, p) draws all of it at progress p.
//   tail   (x, end, at) continues a line over the crease onto the next sheet. Optional.
//   lands  time the previous tails appear, 0 to 1. Optional.
class Drawing {
  constructor(spec, before) { Object.assign(this, { lands: 0, tail: Drawing.smear }, spec); this.before = before; this.seed = before ? before.seed + 1 : 1; this.t = 0; this.ops = null; }
  begin() {
    if (this.ops) return this; this.ops = []; this.pieces = []; const paper = this.base = this.face = board(W, H); sheet(paper, W, H, this.seed);
    const op = (a, b, draw) => this.ops.push({ a, b, draw, f: 0 }), piece = (a, b, draw) => this.pieces.push({ a, b, draw });
    if (this.before) op(this.lands, this.lands, x => this.before.over(x));
    this.live = this.draw({ from: this.before ? this.before.out : {}, to: this.out, paper, op, piece, random: random(this.seed) }) || null;
    this.ops.sort((p, q) => p.a - q.a); return this;
  }
  over(x) { for (const end in this.out) { x.save(); this.tail(x, end, this.out[end]); x.restore(); } }
  static smear(x, end, at) { x.globalCompositeOperation = 'multiply'; const p = this.picture(0); x.drawImage(p, (at - 3) * K, p.height - 2, 6 * K, 1, at - 3, 0, 6, 9); }
  to(t) {
    this.begin(); if (t <= this.t) return; this.t = t; const x = this.base;
    const kept = draw => { x.save(); draw(); x.restore(); };
    for (const o of this.ops) { if (o.a > t) break; if (o.f >= 1) continue; const f = o.b > o.a ? clamp((t - o.a) / (o.b - o.a)) : 1; kept(() => o.draw(x, o.f, f)); o.f = f; }
    while (this.pieces.length && this.pieces[0].b <= t) { const p = this.pieces.shift(); kept(() => p.draw(x, 1)); }
  }
  picture(now, look) {
    this.begin(); if (!this.live && !this.pieces.length) return this.base.canvas;
    if (this.face === this.base) this.face = board(W, H);
    const x = this.face; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.base.canvas, 0, 0); x.restore();
    for (const p of this.pieces) if (p.a < this.t) { x.save(); p.draw(x, clamp((this.t - p.a) / (p.b - p.a))); x.restore(); }
    if (this.live) { x.save(); this.live(x, this.t, now, look); x.restore(); } return x.canvas;
  }
}
const DRAWINGS = [];
const drawing = spec => DRAWINGS.push(new Drawing(spec, DRAWINGS[DRAWINGS.length - 1]));
