// Three strands lie on the open sheet: thread and needle, cable and plug, vine.
const under = (x, l, w, a = 0, b = 1, dark = 1) => { // soft shadow, light from the top left
  x.save(); x.translate(1.9, 3.3); x.lineCap = 'round'; for (const [g, o] of [[6, .03], [4.6, .035], [3.2, .045], [1.9, .055], [.6, .065], [-.8, .075]]) { x.strokeStyle = `rgba(35,25,45,${o * dark})`; x.lineWidth = Math.max(.5, w + g); l.trace(x, a, b); x.stroke(); } x.restore();
};
const slashes = (x, l, gap, w, lean, a, b, phase = 0) => { // short marks across a strand, for twist and braid
  x.beginPath(); const n0 = Math.ceil(a * l.len / gap), n1 = Math.floor(b * l.len / gap);
  for (let i = n0; i <= n1; i++) { const t = (i + phase) * gap / l.len, d = lean / l.len, [ax, ay] = l.side(t - d, -w), [bx, by] = l.side(t + d, w); x.moveTo(ax, ay); x.lineTo(bx, by); }
};

const Ends = {
  needle(x, s = 1) { // eye at 0,0, pointing along +x
    const L = 96, w = 2.7, body = () => { x.beginPath(); x.moveTo(-7, 0); x.bezierCurveTo(-7, -w * 1.15, 4, -w * 1.25, 14, -w); x.lineTo(L * .55, -w * .8); x.quadraticCurveTo(L * .84, -w * .5, L - 6, 0); x.quadraticCurveTo(L * .84, w * .5, L * .55, w * .8); x.lineTo(14, w); x.bezierCurveTo(4, w * 1.25, -7, w * 1.15, -7, 0); x.closePath(); x.moveTo(-3, 0); x.ellipse(2.5, 0, 6, 1.15, 0, Math.PI, -Math.PI, true); };
    return { L, body, w };
  },
};

class Tag { // A tag, w wide, from 10 above its hole to 34 below.
  static paper(x, w, h, color) { // hole at 0,0
    const shape = () => { x.beginPath(); x.moveTo(-w / 2 + 9, -10); x.lineTo(w / 2 - 9, -10); x.lineTo(w / 2, -1); x.lineTo(w / 2, h - 3); x.quadraticCurveTo(w / 2, h, w / 2 - 3, h); x.lineTo(-w / 2 + 3, h); x.quadraticCurveTo(-w / 2, h, -w / 2, h - 3); x.lineTo(-w / 2, -1); x.closePath(); };
    x.fillStyle = 'rgba(35,25,45,.09)'; for (const k of [1, 1.6, 2.3]) { x.save(); x.translate(1.5 * k, 2.6 * k); shape(); x.fill(); x.restore(); }
    shape(); x.fillStyle = color || '#fffdf8'; x.fill(); x.fillStyle = patterned(x, Tile.grain); x.fill(); x.strokeStyle = color ? 'rgba(255,255,255,.35)' : 'rgba(35,25,45,.22)'; x.lineWidth = .7; x.stroke();
  }
  static hole(x, at, ring = 'rgba(255,255,255,.92)', r = 1) { for (const [q, c] of [[5.6 * r, ring], [3 * r, '#2a2430']]) { x.beginPath(); x.arc(at, 0, q, 0, TAU); x.fillStyle = c; x.fill(); } }
  static font(x, bold, px) { x.font = `${bold ? 700 : 500} ${px}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`; }
  constructor(x, thing, color) {
    let { who, what, hub } = thing; const wide = s => x.measureText(s).width, fit = (s, max, tail) => { while (s.length > 3 && wide(s) > max) s = tail ? '…' + s.slice(2) : s.slice(0, -2) + '…'; return s; };
    x.save(); let size = 12.5; Tag.font(x, 1, size); while (size > 9 && wide(what) > 88) Tag.font(x, 1, size -= .5); what = fit(what, 92); const w = wide(what) + 30; Tag.font(x, 0, 8.4); who = fit(who.find(s => wide(s) <= 98) || who.at(-1), 98, !hub); // a long host is cut at the start, so the domain stays visible
     this.w = clamp(Math.max(w, wide(who) + 20), 62, 118); x.restore();
    Object.assign(this, { thing, who, what, size, color, shown: 0, swing: 0, speed: 0 });
  }
  draw(x, over = 0, opens = true) {
    const w = this.w, r = w / 2 - 9; x.save(); x.translate(over, 0); Tag.paper(x, w, 34, this.color); Tag.hole(x, -over);
    x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.globalAlpha = .85; Tag.font(x, 0, 8.4); x.fillText(this.who, -r, 13.8); x.globalAlpha = 1; if (!this.who) x.translate(0, -4.5); Tag.font(x, 1, this.size); x.fillText(this.what, -r, 27.6);
    if (opens) { x.strokeStyle = '#fff'; x.lineWidth = 1.3; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(r - 6.5, 27); x.lineTo(r, 20.5); x.moveTo(r - 5, 20.5); x.lineTo(r, 20.5); x.lineTo(r, 25.5); x.stroke(); } x.restore();
  }
}

class Strand {
  constructor(kind, w, pts, stiff = 0) { this.kind = kind; this.w = w; this.stiff = stiff; this.out = 0; this.pts = null; this.tilt = 0; this.sway = 0; this.slip = 0; this.leave = 0; this.in = 0; this.up = 0; this.held = false; this.lay(pts); }
  lay(pts) { this.home = new Line(pts, 2); this.lead = line([[pts[0][0], -200], [pts[0][0], 5]]); this.build(); }
  get last() { return (this.pts || this.home.pts)[(this.pts || this.home.pts).length - 1]; }
  carry(px, py) { // moves the end
    const p = this.pts = this.pts || this.home.pts.map(q => q.slice()), l = p[p.length - 1], n = Math.ceil(Math.hypot(px - l[0], py - l[1]) / 2.5); if (!n) return;
    for (let i = 1, [a, b] = l; i <= n; i++) p.push([mix(a, px, i / n), mix(b, py, i / n)]);
    for (let k = 0; k < 5; k++) for (let i = Math.max(1, p.length - this.stiff); i < p.length - 1; i++) for (const q of [0, 1]) p[i][q] = p[i][q] * .4 + (p[i - 1][q] + p[i + 1][q]) * .3;
    this.build();
  }
  reel(step) { // one step back to the home shape. true: done
    const p = this.pts, h = this.home.pts; if (!p) return true; if (p.length > h.length) p.splice(Math.max(h.length, p.length - step)); let off = 0;
    for (let i = Math.max(1, h.length - this.stiff); i < p.length && i < h.length; i++) for (const q of [0, 1]) { p[i][q] = mix(p[i][q], h[i][q], .22); off = Math.max(off, Math.abs(p[i][q] - h[i][q])); }
    if (p.length <= h.length && off < .2) this.pts = null; this.build(); return !this.pts;
  }
  relax(line, k) { // moves the line toward another by k. Returns the distance left at the end
    const l = this.line, M = Math.max(160, Math.round(line.len / 3)); this.pts = Array.from({ length: M + 1 }, (_, i) => { const p = l.at(i / M), q = line.at(i / M); return [mix(p[0], q[0], k), mix(p[1], q[1], k)]; }); this.build(); const a = this.last, b = line.pts[line.n]; return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  build() {
    this.line = this.pts ? Line.of(this.pts, 2) : this.home; const l = this.line; this.cross = [];
    const s = Math.max(1, Math.round(4 / (l.len / l.n))), p = l.pts, near = (this.w * 1.15) ** 2; let run = null;
    for (let i = 0; i < p.length; i += s) { let hit = false; for (let j = 0; j < i - 7 * s && !hit; j += s) hit = (p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2 < near; if (hit) { run = run || [i, i]; run[1] = i; } else if (run) { this.cross.push(run); run = null; } }
    if (run) this.cross.push(run);
  }
  get end() { return this.line.at(this.out); }
  draw(x, now = 0) {
    const f = this.out; if (f <= 0) return; const l = this.line; x.save(); x.lineCap = 'butt'; x.lineJoin = 'round';
    if (this.slip > 0) { under(x, this.lead, this.w); this.skin(x, this.lead, .001, 1); } // the part behind the crease
    this.rope(x, 0, f);
    const [ex, ey] = this.end; this.turn(); if (this.in < 1) { x.save(); if (this.in) { x.beginPath(); x.rect(-1e4, -1e4, 2e4, 1e4 + this.gate); x.clip(); } x.translate(ex, ey); x.rotate(Strand.angle); this.tip(x, now); x.restore(); } x.restore(); // hidden below the hole
  }
  rope(x, a, b) { // from a to b, crossing itself where it loops
    const l = this.line; under(x, l, this.w, a, b); this.skin(x, l, a, b);
    for (const [i, j] of this.cross) { const p = Math.max(a, i / l.n - 7 / l.len), q = Math.min(b, j / l.n + 7 / l.len); if (p < q) { x.save(); under(x, l, this.w * .8, p, q, 1.5); x.restore(); x.lineCap = 'butt'; this.skin(x, l, p, q); } }
  }
  turn() { Strand.angle = this.end[2] + this.tilt + this.sway; }
  get hook() { const [ex, ey, a] = this.end, t = a + this.tilt + this.sway, [u, v] = this.eye, c = Math.cos(t), s = Math.sin(t), p = [ex + u * c - v * s, ey + u * s + v * c]; if (!this.up) return p; const [qx, qy] = this.line.at(this.stay); return [mix(p[0], qx, this.up), mix(p[1], qy, this.up)]; }
  get stay() { const l = this.line; let i = l.n; while (i > 0 && l.pts[i][1] + this.slip > this.high) i--; return i / l.n; } // tag position while the end is in the next card
  get over() { const w = this.tag.w, [hx] = this.hook; return clamp(clamp(this.side * w * .28 + (this.apart || 0), 6 + w / 2 - hx, W - 6 - w / 2 - hx), -w * .4, w * .4); } // tag offset to the side
  label(x, now) { // the end passes through the hole, the rest is behind the tag
    const t = this.tag; if (!t || !t.shown || this.out <= 0) return; const big = ease.back(clamp(t.shown)); this.turn(); x.save(); x.translate(...this.hook); x.rotate(t.swing); x.scale(big, big); t.draw(x, this.over, this.slip !== 0); x.restore();
    if (this.up > .5) return this.skin(x, this.line, this.stay - 7 / this.line.len, this.stay); if (Math.sin(Strand.angle) < -.1) return; x.save(); x.translate(...this.end.slice(0, 2)); x.rotate(Strand.angle); x.beginPath(); this.front(x); x.clip(); this.tip(x, now); x.restore();
  }
  grab(px, py) { // distance from a pointer. 0: on the tag
    if (this.tag && this.tag.shown > .5) { const [hx, hy] = this.hook; if (Math.abs(px - hx - this.over) < this.tag.w / 2 && py > hy - 10 && py < hy + 34) return 0; }
    const [ex, ey, a] = this.end, u = a + this.tilt, r = this.reach; let best = 1e9; for (let i = 0; i <= 5; i++) best = Math.min(best, Math.hypot(px - ex - Math.cos(u) * r * i / 5, py - ey - Math.sin(u) * r * i / 5)); return best;
  }
}

class Thread extends Strand { // thread and needle
  constructor(...a) { super('thread', 3.1, ...a, 12); this.reach = 90; this.eye = [66, 0]; this.color = '#d8301f'; }
  front(x) { x.rect(-60, -30, 126, 60); }
  skin(x, l, a, b) {
    x.strokeStyle = '#b3221a'; x.lineWidth = 3.1; l.trace(x, a, b); x.stroke(); x.strokeStyle = INKS.red; x.lineWidth = 2.3; x.save(); x.translate(-.25, -.3); l.trace(x, a, b); x.stroke(); x.restore();
    x.strokeStyle = 'rgba(120,14,14,.6)'; x.lineWidth = .55; slashes(x, l, 2.3, 1.35, 1.1, a, b); x.stroke(); x.strokeStyle = 'rgba(255,190,170,.6)'; x.lineWidth = .45; slashes(x, l, 2.3, .8, .7, a, b, .5); x.stroke();
  }
  tip(x) {
    const { L, body, w } = Ends.needle(x), tail = line([[1, .2], [-5, 5], [-18, 6], [-29, 13], [-40, 11]], 1.5);
    under(x, tail, 2.6); this.skin(x, tail, 0, 1); x.strokeStyle = INKS.red; x.lineWidth = .5; for (const d of [-.5, 0, .55]) { x.beginPath(); x.moveTo(-39.4, 11); x.lineTo(-45, 9.6 + d * 5); x.stroke(); }
    x.save(); x.fillStyle = 'rgba(35,25,45,.10)'; for (const [dx, dy] of [[1.6, 2.6], [2.2, 3.4], [2.8, 4.2]]) { const a = Strand.angle; x.save(); x.translate(dx * Math.cos(a) + dy * Math.sin(a), dy * Math.cos(a) - dx * Math.sin(a)); body(); x.fill('evenodd'); x.restore(); } x.restore();
    const g = x.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#7d828c'); g.addColorStop(.28, '#fdfdff'); g.addColorStop(.5, '#c3c8d1'); g.addColorStop(.74, '#6d727c'); g.addColorStop(1, '#a9aeb8');
    body(); x.fillStyle = g; x.fill('evenodd'); x.strokeStyle = 'rgba(40,42,54,.55)'; x.lineWidth = .35; x.stroke();
    x.strokeStyle = INKS.red; x.lineWidth = 2.1; x.lineCap = 'round'; x.beginPath(); x.moveTo(2.2, .1); x.lineTo(-3.4, -.3); x.lineTo(-9, 0); x.stroke();
  }
}

class Cable extends Strand { // cable and plug
  constructor(...a) { super('cable', 9, ...a, 34); this.reach = 84; this.eye = [64, 0]; this.color = INKS.blue; }
  front(x) { x.rect(-20, -30, 84, 60); }
  skin(x, l, a, b) {
    x.strokeStyle = '#0a2358'; x.lineWidth = 9; l.trace(x, a, b); x.stroke(); x.strokeStyle = '#1b4da6'; x.lineWidth = 7.8; x.stroke();
    x.lineWidth = 1.1; x.strokeStyle = 'rgba(9,30,80,.85)'; slashes(x, l, 3.3, 3.9, 2.4, a, b); x.stroke(); slashes(x, l, 3.3, 3.9, -2.4, a, b); x.stroke();
    x.lineWidth = .75; x.strokeStyle = 'rgba(214,228,255,.85)'; slashes(x, l, 9.9, 3.7, 2.4, a, b, .16); x.stroke(); slashes(x, l, 9.9, 3.7, -2.4, a, b, .5); x.stroke();
    x.strokeStyle = 'rgba(4,14,44,.3)'; x.lineWidth = 2.6; l.shift(2.9).trace(x, a, b); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.5; l.shift(-2).trace(x, a, b); x.stroke();
  }
  tip(x) {
    const bar = (x0, x1, h0, h1, stops, r = 1) => { const g = x.createLinearGradient(0, -Math.max(h0, h1), 0, Math.max(h0, h1)); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.beginPath(); x.moveTo(x0, -h0 + r); x.quadraticCurveTo(x0, -h0, x0 + r, -h0); x.lineTo(x1 - r, -h1); x.quadraticCurveTo(x1, -h1, x1, -h1 + r); x.lineTo(x1, h1 - r); x.quadraticCurveTo(x1, h1, x1 - r, h1); x.lineTo(x0 + r, h0); x.quadraticCurveTo(x0, h0, x0, h0 - r); x.closePath(); x.fill(); };
    const metal = [[0, '#6f747e'], [.2, '#e9ecf2'], [.34, '#ffffff'], [.55, '#aab0ba'], [.8, '#5d626c'], [1, '#8d929c']], gold = [[0, '#a86a08'], [.18, '#f2ad25'], [.32, '#ffe08a'], [.55, INKS.gold], [.82, '#b9760a'], [1, '#8a5505']], rubber = [[0, '#0c0b10'], [.25, '#4a4853'], [.5, '#24222b'], [1, '#08070b']];
    const a = Strand.angle; x.fillStyle = 'rgba(35,25,45,.1)'; for (const k of [.7, 1, 1.35]) { const dx = 2.4 * k, dy = 4.2 * k; x.save(); x.translate(dx * Math.cos(a) + dy * Math.sin(a), dy * Math.cos(a) - dx * Math.sin(a)); x.beginPath(); x.rect(-4, -6, 16, 12); x.rect(10, -8.6, 36, 17.2); x.rect(46, -4, 38, 8); x.fill(); x.restore(); }
    for (let i = 0; i < 4; i++) bar(-5 + i * 4.2, -1.4 + i * 4.2, 5.6 + i * .35, 5.7 + i * .35, rubber, .8);
    bar(11, 41, 8.4, 8.4, gold, 1.6); x.strokeStyle = 'rgba(110,66,0,.5)'; x.lineWidth = .5; x.beginPath(); for (let i = -7; i <= 7; i += 1.55) { x.moveTo(15, i); x.lineTo(31, i); } x.stroke(); x.strokeStyle = 'rgba(90,50,0,.6)'; x.lineWidth = .7; x.beginPath(); x.moveTo(13.6, -8); x.lineTo(13.6, 8); x.moveTo(32.6, -8); x.lineTo(32.6, 8); x.stroke();
    bar(41, 47, 6.6, 6, metal, 1); bar(47, 66, 3.9, 3.9, metal, .4); bar(66, 68, 3.7, 3.7, rubber, .3); bar(68, 72, 3.9, 3.9, metal, .4); bar(72, 74, 3.7, 3.7, rubber, .3);
    const g = x.createLinearGradient(0, -4, 0, 4); metal.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.beginPath(); x.moveTo(74, -3.9); x.lineTo(76.4, -3.9); x.quadraticCurveTo(78, -2.2, 79.6, -3.4); x.quadraticCurveTo(82, -4.2, 86, 0); x.quadraticCurveTo(82, 4.2, 79.6, 3.4); x.quadraticCurveTo(78, 2.2, 76.4, 3.9); x.lineTo(74, 3.9); x.closePath(); x.fill();
  }
}

class Vine extends Strand { // vine and tendril
  constructor(...a) { super('vine', 5.4, ...a, 22); this.reach = 26; this.curl = 1; this.eye = [15, 14]; this.color = '#23804a'; }
  front(x) { x.rect(-20, -30, 60, 38); }
  leaf(x, s, side) { // root at 0,0, along +x
    if (s <= .02) return; x.save(); x.scale(s, s * side); const L = 38, top = () => { x.beginPath(); x.moveTo(5, 0); x.bezierCurveTo(11, -14, 27, -14, L, 1.5); x.quadraticCurveTo(20, -1.6, 5, 0); x.closePath(); }, low = () => { x.beginPath(); x.moveTo(5, 0); x.bezierCurveTo(12, 11, 27, 12, L, 1.5); x.quadraticCurveTo(20, -1.6, 5, 0); x.closePath(); };
    const a = this.la * side; x.fillStyle = 'rgba(35,25,45,.1)'; for (const k of [.8, 1.2, 1.7]) { const dx = 2 * k, dy = 3.6 * k * side; x.save(); x.translate(dx * Math.cos(a) + dy * Math.sin(a), dy * Math.cos(a) - dx * Math.sin(a)); top(); x.fill(); low(); x.fill(); x.restore(); }
    let g = x.createLinearGradient(8, -9, 34, 2); g.addColorStop(0, '#55c27c'); g.addColorStop(1, '#2f9a5a'); top(); x.fillStyle = g; x.fill(); g = x.createLinearGradient(8, 0, 34, 8); g.addColorStop(0, '#1f7a45'); g.addColorStop(1, '#2c8f55'); low(); x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(220,255,225,.55)'; x.lineWidth = .7; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(20, -1.6, L - 1, 1.4); x.stroke(); x.lineWidth = .35; x.beginPath(); for (let i = 0; i < 5; i++) { const u = 10 + i * 5; x.moveTo(u, -.6); x.quadraticCurveTo(u + 4, -4, u + 6, -8 + Math.abs(i - 2) * 1.2); x.moveTo(u, -.6); x.quadraticCurveTo(u + 4, 3, u + 6, 7 - Math.abs(i - 2) * 1.2); } x.stroke(); x.strokeStyle = '#2c8f55'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-1, 0); x.lineTo(6, 0); x.stroke(); x.restore();
  }
  skin(x, l, a, b) {
    const part = (c, w, o) => { x.strokeStyle = c; x.lineWidth = w; (o ? l.shift(o) : l).trace(x, a, b); x.stroke(); };
    part('#1a6a3b', 5.4); part('#2f9a5a', 4.2, -.35); part('rgba(190,245,200,.55)', 1, -1.3);
    if (a > 0) return; const end = b * l.len;
    for (let d = 34, i = 0; d < end; d += 43 + hash(i, 1, 2) * 16, i++) { const side = i % 2 ? 1 : -1, t = d / l.len, [px, py, an] = l.at(t), s = ease.out(clamp((end - d) / 60)) * (.62 + hash(i, 5, 7) * .42); x.save(); x.translate(px, py); this.la = an + side * (.75 + hash(i, 2, 3) * .35); x.rotate(this.la); this.leaf(x, s, side); x.restore(); x.fillStyle = '#1f7a45'; x.beginPath(); x.arc(px, py, 3.1, 0, TAU); x.fill(); }
  }
  tip(x) {
    const p = [], c = this.curl, turns = 1.2 + c * 1.25; let px = 0, py = 0, an = 0; const n = 80, L = 96; for (let i = 0; i <= n; i++) { p.push([px, py]); an += turns * TAU / n * (.28 + 1.44 * (i / n) ** 1.3); px += Math.cos(an) * L / n; py += Math.sin(an) * L / n; }
    const l = Line.of(p, 1.5); under(x, l, 2.4); x.lineCap = 'round';
    for (const [col, w, o] of [['#1a6a3b', 1, 0], ['#3fae6b', .68, -.3]]) { x.strokeStyle = col; const m = 26; for (let i = 0; i < m; i++) { x.lineWidth = mix(5.2, 1.3, (i / m) ** .7) * w; x.save(); x.translate(o, o); l.trace(x, i / m, (i + 1) / m); x.stroke(); x.restore(); } }
  }
}
Strand.angle = 0;

const ENDS = ['needle', 'plug', 'vine'], make = { needle: p => new Thread(p), plug: p => new Cable(p), vine: p => new Vine(p) };
const LANES = ENDS.map(end => DRAWINGS[DRAWINGS.length - 1].out[end]), SPOTS = [101, 208, 306]; // x of the three places: at a fold, and at the ends on the open sheet
const beside = (at, end) => { const same = ENDS.filter(e => at[e] === at[end]); return same.indexOf(end) - (same.length - 1) / 2; }; // lines in one place lie side by side
const lane = (at, end) => LANES[at[end]] + beside(at, end) * 16;
const course = (x0, y0, x1, y1, loops) => [[x0, y0], ...(loops ? points(loops) : [.25, .5, .75].map(t => [mix(x0, x1, smooth(0, 1, t)), t])).map(([x, t]) => [x, mix(y0, y1, t)]), [x1, y1]];
const shapes = {
  vine: [[296, 56], [310, 98], [336, 134], [326, 176], [306, 206]],
  plug: [[218, 66], [206, 116], [184, 158], [196, 210], [212, 256], [208, 298]],
  needle: [[66, 58], [84, 106], [128, 122], [136, 88], [104, 82], [78, 122], [74, 172], [82, 222], [90, 262], [101, 300]],
};
function lie(end, was, at, loops) { // a line on the open sheet, from one place to another. In its own place it has its own shape
  const x0 = lane(was, end), x1 = SPOTS[at[end]] + beside(at, end) * 36, top = [4, 10, 18].map(y => [x0, y]), shape = shapes[end], y1 = shape[shape.length - 1][1], y = y1 - (end === 'plug' && at.plug === at.needle ? 50 : 0);
  return top.concat(was[end] === at[end] && !loops ? shape.map(([a, b]) => [a + x1 - SPOTS[ENDS.indexOf(end)], b * y / y1]) : [...course(x0, 34, x1, y - 44, loops), [x1, y - 20], [x1, y]]);
}
const HOME = { needle: 0, plug: 1, vine: 2 }, STRANDS = {}; for (const end in shapes) STRANDS[end] = make[end](lie(end, HOME, HOME));
