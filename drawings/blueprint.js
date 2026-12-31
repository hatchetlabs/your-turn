// Drawing 2: blueprint.
{
const Plan = {
  line: '#e6eeff',
  pencil(x, l, a, b, w = 3.3) { x.strokeStyle = patterned(x, Tile.wax(INKS.red, .34)); l.trace(x, a, b); x.lineWidth = w; x.stroke(); x.globalAlpha = .55; x.strokeStyle = INKS.red; x.lineWidth = w * .62; x.stroke(); x.globalAlpha = 1; },
  gear(n, m = 4) { // gear outline: n teeth, pitch radius n*m/2
    const r = n * m / 2, p = []; for (let i = 0; i < n; i++) for (const [f, q] of [[-.31, -4.6], [-.25, -4.2], [-.2, -.4], [-.11, 3.6], [.11, 3.6], [.2, -.4], [.25, -4.2], [.31, -4.6]]) { const a = (i + f) / n * TAU; p.push([(r + q) * Math.cos(a), (r + q) * Math.sin(a)]); } return p;
  },
};

drawing({
  out: { needle: 48, plug: 172, vine: 284 },
  lands: .1,
  tail(x, end, at) { if (end === 'needle') return Plan.pencil(x, straight([[at, -2], [at, 14]], 1), 0, 1); x.lineCap = 'butt'; x.strokeStyle = INKS.blue; x.lineWidth = 3.4; x.beginPath(); x.moveTo(at, -2); x.lineTo(at, 13); x.stroke(); },
  draw({ from, to, op, random: r }) {
    const white = Plan.line;
    const edge = []; const rough = (x0, y0, x1, y1, s) => { const n = 60; for (let i = 0; i < n; i++) { const t = i / n, w = wobble(t * 9, s) * 2.2 + wobble(t * 34, s + 1) * 1.3, L = Math.hypot(x1 - x0, y1 - y0); edge.push([mix(x0, x1, t) - (y1 - y0) / L * w, mix(y0, y1, t) + (x1 - x0) / L * w]); } };
    rough(9, 6, 391, 5, 3); rough(391, 5, 390, 275, 4); rough(390, 275, 10, 274, 5); rough(10, 274, 9, 6, 6);
    const coat = x => { x.beginPath(); edge.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); };

    const ground = board(W, H); { const x = ground;
      x.fillStyle = INKS.blue; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) { const cx = r() * W, cy = r() * H, R = r.in(20, 80), g = x.createRadialGradient(cx, cy, 0, cx, cy, R), d = r() < .5; g.addColorStop(0, d ? 'rgba(6,26,78,.16)' : 'rgba(70,130,220,.13)'); g.addColorStop(1, 'rgba(20,60,140,0)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2); }
      grain(x, W, H, .7);
      x.strokeStyle = 'rgba(205,224,255,.13)'; x.lineWidth = .4; x.beginPath(); for (let i = 10; i < W; i += 10) { x.moveTo(i, 0); x.lineTo(i, H); } for (let i = 10; i < H; i += 10) { x.moveTo(0, i); x.lineTo(W, i); } x.stroke();
      x.strokeStyle = 'rgba(205,224,255,.2)'; x.beginPath(); for (let i = 50; i < W; i += 50) { x.moveTo(i, 0); x.lineTo(i, H); } for (let i = 50; i < H; i += 50) { x.moveTo(0, i); x.lineTo(W, i); } x.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const y = 20 + i * 30, back = i % 2, l = line([[2, y + wobble(i, 2) * 4], [200, y + wobble(i, 5) * 3], [398, y + wobble(i, 8) * 4]], 3);
      if (back) l.pts.reverse();
      op(i * .012, i * .012 + .03, (x, a, b) => {
        brush(x, l, () => 31, a, b, { color: '#1c4b9a', dry: .22, seed: 90 + i, alpha: .85, hairs: 1 });
        x.beginPath(); const over = a > 0 ? 7 : 0, [u, v] = back ? [W * (1 - b), W * (1 - a) + over] : [W * a - over, W * b], top = i ? y - 17 : -5, end = i < 8 ? y + 17 : H + 5; const lead = q => wobble(q * 1.7, i + 40) * 5 * (b < 1); for (let q = 0; q <= 6; q++) x.lineTo(back ? v : v + lead(q), mix(top, end, q / 6)); for (let q = 6; q >= 0; q--) x.lineTo(back ? u + lead(q) : u, mix(top, end, q / 6)); x.closePath(); x.clip(); coat(x); x.clip(); x.drawImage(ground.canvas, 0, 0, W, H);
      });
    }

    const draft = (t0, t1, pts, w = .8, dash, alpha = .95) => { const l = straight(pts, 1.5); op(t0, t1, (x, a, b) => { x.strokeStyle = white; x.globalAlpha = alpha; x.lineWidth = w; if (dash) { x.setLineDash(dash); x.lineDashOffset = a * l.len; } x.lineCap = 'butt'; l.trace(x, a, b); x.stroke(); }); };
    const arrow = (t, px, py, a) => op(t, t, x => { x.fillStyle = white; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 5 * Math.cos(a - .22), py - 5 * Math.sin(a - .22)); x.lineTo(px - 5 * Math.cos(a + .22), py - 5 * Math.sin(a + .22)); x.fill(); });
    const measure = (t, x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0); draft(t, t + .06, [[x0, y0], [x1, y1]], .5); arrow(t + .06, x0, y0, a + Math.PI); arrow(t + .06, x1, y1, a); };

    const A = { x: 252, y: 122, n: 30 }, B = { x: 186, y: 183.2, n: 15 }, C = { x: 298, y: 206.4, n: 18 }, D = { x: 93, y: 206, r: 17 }, E = { x: 62, y: 70, r: 14 };
    draft(.06, .16, [[14, 17], [386, 17]], .7); draft(.08, .18, [[383, 14], [383, 266]], .7); draft(.1, .2, [[386, 263], [14, 263]], .7); draft(.12, .22, [[17, 266], [17, 14]], .7);
    const cl = [9, 2.5, 1.5, 2.5];
    draft(.16, .26, [[A.x, 44], [A.x, 200]], .45, cl); draft(.18, .28, [[166, A.y], [372, A.y]], .45, cl); draft(.2, .28, [[B.x, 140], [B.x, 226]], .45, cl); draft(.2, .28, [[140, B.y], [228, B.y]], .45, cl);
    draft(.22, .3, [[C.x, 158], [C.x, 254]], .45, cl); draft(.22, .3, [[250, C.y], [346, C.y]], .45, cl); draft(.24, .32, [[A.x, A.y], [B.x, B.y]], .4, cl); draft(.24, .32, [[A.x, A.y], [C.x, C.y]], .4, cl);
    const arc = (cx, cy, rr, a0, a1) => { const p = []; for (let i = 0; i <= 40; i++) { const a = mix(a0, a1, i / 40); p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return p; };
    draft(.2, .34, arc(A.x, A.y, 90, 1.9, 3.3), .4, null, .5); draft(.22, .36, arc(A.x, A.y, 96, -.35, 1.5), .4, null, .5); draft(.24, .4, arc(A.x, A.y, 148, 2.3, 4.0), .35, null, .32);
    for (const k of ['plug', 'vine']) { const c = from[k], s = k === 'plug' ? -1 : 1; draft(.24, .3, [[c + s * 4, 26], [c + s * 14, 26], [c + s * 14, 44], [c + s * 4, 44], [c + s * 4, 26]], .8); for (let i = 0; i < 5; i++) draft(.3, .32, [[c + s * 4.5 + (s < 0 ? -9 : 0) + Math.max(0, i * 4 - 9), 26 + Math.min(18, i * 4 + 4) - Math.max(0, 0)], [c + s * 4.5 + (s < 0 ? -9 : 0) + Math.min(9, i * 4 + 4), 26 + Math.max(0, i * 4 - 5)]], .4); }
    draft(.24, .3, [[240, 35], [264, 35]], .7);
    draft(.28, .32, [[42, 34], [82, 34]], .9); for (let i = 0; i < 8; i++) draft(.31, .33, [[43 + i * 5, 34], [47 + i * 5, 29]], .4);
    draft(.3, .33, [[59, 34], [59, 70]], .7); draft(.3, .33, [[65, 34], [65, 70]], .7);
    draft(.34, .37, [[90, 206], [90, 231]], .7); draft(.34, .37, [[96, 206], [96, 231]], .7);
    draft(.36, .42, [[84, 231], [102, 231], [109, 254], [77, 254], [84, 231]], .9); for (let i = 0; i < 6; i++) draft(.4, .43, [[79 + i * 5, 253.5], [85 + i * 3.4, 232]], .35);
    draft(.44, .47, [[A.x, 62], [374, 62]], .35); draft(.44, .47, [[A.x, 182], [374, 182]], .35); measure(.46, 370, 62, 370, 182);
    measure(.5, B.x, 236, C.x, 236); draft(.48, .5, [[B.x, 226], [B.x, 240]], .35); draft(.48, .5, [[C.x, 248], [C.x, 230]], .35);
    measure(.5, 30, 70, 30, 206); draft(.48, .5, [[26, 70], [47, 70]], .35); draft(.48, .5, [[26, 206], [75, 206]], .35);
    const lens = { x: 151, y: 66, r: 29 }, meet = { x: A.x - 60 * .733, y: A.y + 60 * .68 };
    draft(.58, .62, [[lens.x + 14, lens.y + 25.4], [meet.x - 5, meet.y - 7]], .5);
    op(.62, .64, (x, a) => { if (a) return; x.strokeStyle = white; x.lineWidth = .6; x.beginPath(); x.arc(meet.x, meet.y, 8.5, 0, TAU); x.stroke(); });
    draft(.6, .68, [[338, 263], [338, 240], [383, 240]], .7); draft(.64, .68, [[362, 240], [362, 263]], .5); draft(.64, .68, [[362, 251], [383, 251]], .5);
    draft(.68, .72, line([[342, 246], [347, 244.6], [349, 249], [346, 253], [350, 255], [357, 257]], 1).pts, .8); draft(.7, .72, [[350, 256], [350, 261]], .5); draft(.7, .72, [[353, 256], [353.6, 261]], .5);
    draft(.7, .74, line([[365, 246], [368, 243.6], [369, 248], [372, 244], [374, 247], [380, 245]], 1).pts, .5); draft(.72, .75, [[365, 256], [379, 256]], .4); draft(.72, .75, [[365, 259.4], [374, 259.4]], .4);

    for (const [k, w, t0] of [['plug', B, .66], ['vine', C, .7]]) {
      const l = straight([[to[k], w.y], [to[k], 288]], 1.5);
      op(t0, t0 + .26, (x, a, b) => { x.strokeStyle = INKS.blue; x.lineCap = 'butt'; x.lineWidth = 3.4; l.trace(x, a, b); x.stroke(); x.save(); coat(x); x.clip(); l.trace(x, a, b); x.strokeStyle = white; x.lineWidth = 3.2; x.stroke(); x.strokeStyle = INKS.blue; x.lineWidth = 1.7; x.stroke(); x.strokeStyle = white; x.lineWidth = 1.1; x.setLineDash([2.2, 1.8]); x.lineDashOffset = a * l.len; x.stroke(); x.restore(); });
    }
    const belt = [[from.needle, 5]]; for (let y = 10; y <= D.y; y += 4) belt.push([from.needle, y]);
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; belt.push([D.x + D.r * Math.cos(a), D.y + D.r * Math.sin(a)]); }
    for (let y = D.y - 4; y > E.y; y -= 4) belt.push([76, y]);
    for (let i = 0; i <= 12; i++) { const a = -i / 12 * Math.PI; belt.push([E.x + E.r * Math.cos(a), E.y + E.r * Math.sin(a)]); }
    for (let y = E.y + 4; y < 288; y += 4) belt.push([to.needle, y]);
    const pencil = Line.of(belt.map(([a, b], i) => [a + wobble(i * .21, 3) * .55, b]), 1.5);
    op(.3, 1, (x, a, b) => Plan.pencil(x, pencil, a, b));

    const teeth = { A: Plan.gear(A.n), B: Plan.gear(B.n), C: Plan.gear(C.n) };
    const wheel = (x, g, pts, turn, shown, holes, hub) => {
      if (shown <= 0) return; const R = g.n * 2; x.save(); x.translate(g.x, g.y);
      if (shown < 1) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R + 8, -Math.PI / 2, -Math.PI / 2 + shown * TAU); x.closePath(); x.clip(); }
      x.rotate(turn); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
      x.fillStyle = 'rgba(20,63,140,.82)'; x.fill(); x.strokeStyle = white; x.lineWidth = 1.05; x.stroke();
      x.lineWidth = .6; x.beginPath(); x.arc(0, 0, R - 8.5, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, hub, 0, TAU); x.stroke();
      const i0 = hub + 4, o0 = R - 12; for (let i = 0; i < holes; i++) { const a = i / holes * TAU, d = Math.PI / holes; x.beginPath(); x.arc(0, 0, o0, a - d + 3 / o0, a + d - 3 / o0); x.arc(0, 0, i0, a + d - 3 / i0, a - d + 3 / i0, true); x.closePath(); x.stroke(); }
      x.restore();
    };
    const mesh = (g, h, turn) => { const a = Math.atan2(h.y - g.y, h.x - g.x), u = (a - turn) * g.n / TAU; return a + Math.PI - (.5 - u) * TAU / h.n; };

    return (x, t, now) => {
      const turn = t * 2.2 + now * .55, on = (a, b) => clamp((t - a) / (b - a));
      x.strokeStyle = white; x.lineCap = 'butt';
      wheel(x, B, teeth.B, mesh(A, B, turn), on(.4, .54), 0, 14); wheel(x, C, teeth.C, mesh(A, C, turn), on(.44, .58), 4, 14); wheel(x, A, teeth.A, turn, on(.3, .5), 6, 22);
      const z = on(.54, .64);
      if (z > 0) {
        x.save(); x.beginPath(); x.arc(lens.x, lens.y, lens.r * ease.out(z), 0, TAU); x.fillStyle = 'rgba(16,50,116,.9)'; x.fill(); x.save(); x.clip(); x.translate(lens.x, lens.y); x.scale(3.1, 3.1); x.translate(-meet.x, -meet.y);
        for (const [g, p, a, tilt] of [[A, teeth.A, turn, 1], [B, teeth.B, mesh(A, B, turn), -1]]) { x.save(); x.translate(g.x, g.y); x.rotate(a); x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.lineWidth = .42; x.stroke(); x.clip(); x.rotate(-a); x.beginPath(); for (let i = -90; i < 90; i += 1.5) { x.moveTo(i - 30 * tilt, -70); x.lineTo(i + 30 * tilt, 70); } x.lineWidth = .12; x.stroke(); x.restore(); }
        x.restore(); x.beginPath(); x.arc(lens.x, lens.y, lens.r * ease.out(z), 0, TAU); x.lineWidth = 1; x.stroke(); x.restore();
      }
      for (const [g, s] of [[B, on(.54, .6)], [C, on(.58, .64)]]) if (s > 0) { x.strokeStyle = white; for (const q of [14, 11.4, 8.8]) { x.lineWidth = q === 14 ? 2.6 : .8; x.beginPath(); x.arc(g.x, g.y, q, -Math.PI, -Math.PI + s * TAU); x.stroke(); } x.fillStyle = white; x.beginPath(); x.arc(g.x, g.y, 2.2, 0, TAU); x.fill(); }
      for (const [p, s, d] of [[D, on(.32, .42), 1], [E, on(.3, .4), -1]]) if (s > 0) { x.save(); x.translate(p.x, p.y); x.strokeStyle = white; x.lineWidth = .9; x.beginPath(); x.arc(0, 0, p.r - 2.2, -1.5, -1.5 + s * TAU); x.stroke(); x.rotate(turn * d * -2); x.lineWidth = .6; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; x.beginPath(); x.arc(Math.cos(a) * p.r * .5, Math.sin(a) * p.r * .5, p.r * .17, 0, s * TAU); x.stroke(); } x.beginPath(); x.arc(0, 0, 2, 0, TAU); x.fillStyle = white; x.fill(); x.restore(); }
      const s = on(.12, .3); if (s <= 0) return;
      const rod = (x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, dx = Math.cos(a) * w, dy = Math.sin(a) * w; x.fillStyle = INKS.blue; x.beginPath(); x.moveTo(x0 + dx, y0 + dy); x.lineTo(x1 + dx, y1 + dy); x.lineTo(x1 - dx, y1 - dy); x.lineTo(x0 - dx, y0 - dy); x.closePath(); x.fill(); x.strokeStyle = white; x.lineWidth = .95; x.stroke(); };
      const c = on(.3, .44);
      for (const [k, ph] of [['plug', 0], ['vine', Math.PI]]) {
        const px = A.x + 17 * Math.cos(turn * 1 + ph), py = A.y + 17 * Math.sin(turn * 1 + ph), q = from[k], y = py - Math.sqrt(46 * 46 - (px - q) ** 2), low = mix(8, y, s);
        if (c > 0) { x.save(); x.globalAlpha = c; rod(q, y, px, py, 3.2); x.fillStyle = INKS.blue; x.strokeStyle = white; x.lineWidth = 1; x.beginPath(); x.arc(px, py, 5.4, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(px, py, 2, 0, TAU); x.stroke(); x.restore(); }
        rod(q, 8, q, low, 2.2); x.fillStyle = white; x.fillRect(q - 1.1, 8, 2.2, Math.max(0, low - 12)); x.fillStyle = INKS.blue; x.beginPath(); x.arc(q, low, 4.8, 0, TAU); x.fill(); x.strokeStyle = white; x.lineWidth = 1; x.stroke(); x.beginPath(); x.arc(q, low, 1.6, 0, TAU); x.fillStyle = white; x.fill();
      }
      if (c > 0) { x.globalAlpha = c; x.fillStyle = white; x.beginPath(); x.arc(A.x, A.y, 3.2, 0, TAU); x.fill(); }
    };
  },
});
}
