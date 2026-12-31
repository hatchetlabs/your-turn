// Drawing 1: ink.
{
const Ink = {
  // Diluted ink: thin, slightly different layers.
  wash(x, pts, color, alpha, seed, spread = 9, layers = 16) {
    const r = random(seed);
    const deform = (p, v) => { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); q.push(a, [(a[0] + b[0]) / 2 + r.bell() * v * L * .05, (a[1] + b[1]) / 2 + r.bell() * v * L * .05]); } return q; };
    let base = pts; for (let i = 0; i < 3; i++) base = deform(base, spread * .6);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), l = Math.min(...xs), w = Math.max(...xs) - l, t = Math.min(...ys), h = Math.max(...ys) - t, big = Math.max(w, h);
    for (let k = 0; k < layers; k++) {
      let p = base; for (let i = 0; i < 3; i++) p = deform(p, spread);
      const cx = l + w * r.in(.15, .85), cy = t + h * (.35 + .65 * r()), g = x.createRadialGradient(cx, cy, 0, cx, cy, big * r.in(.35, .8)), v = alpha / layers;
      g.addColorStop(0, tint(color, 0, v * 2.6)); g.addColorStop(1, tint(color, .25, v * .55)); x.fillStyle = g;
      x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill();
    }
    x.strokeStyle = tint(color, -.2, alpha * .55); x.lineWidth = .6; x.beginPath(); base.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.stroke();
  },
  thread(x, l, a, b) {
    x.strokeStyle = INKS.red; const n = Math.ceil((b - a) * l.len / 2); if (!n) return;
    for (let i = 0; i < n; i++) { const t = mix(a, b, i / n), u = mix(a, b, (i + 1) / n), p = l.at(t), q = l.at(u); x.lineWidth = 3 + wobble(t * l.len * .06, 21) * .9; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
  },
  leg: t => 4.4,
};

drawing({
  out: { needle: 110, plug: 236, vine: 268 },
  tail(x, end, at) { end === 'needle' ? Ink.thread(x, line([[at, -4], [at, 5], [at + .5, 13]], 1), 0, 1) : brush(x, line([[at, -4], [at, 6], [at + .4, 15]], 1), t => 4.4, 0, 1, { dry: .4, seed: 77 }); },
  draw({ to: c, op, random: r }) {
    const stroke = (t0, t1, pts, w, o) => { const l = line(pts, 1.6); op(t0, t1, (x, a, b) => brush(x, l, typeof w === 'function' ? w : () => w, a, b, o)); };
    const swell = (a, b, c) => t => t < .4 ? mix(a, b, smooth(0, .4, t)) : mix(b, c, smooth(.4, 1, t));

    op(0, .06, (x, a, b) => a || Ink.wash(x, oval(318, 66, 37).pts.filter((_, i) => i % 9 === 0), '#5d6270', .3, 5, 5));
    op(.08, .14, (x, a) => a || Ink.wash(x, [[186, 262], [206, 257], [232, 255], [262, 254], [294, 255], [320, 258], [336, 262], [312, 266], [280, 268], [246, 269], [212, 267]], '#5d6270', .3, 8, 7));
    op(.12, .2, (x, a) => a || Ink.wash(x, [[166, 150], [190, 136], [236, 128], [290, 148], [334, 192], [290, 206], [236, 210], [190, 194], [168, 172]], '#474c5a', .42, 11, 10));

    stroke(.16, .26, [[176, 142], [214, 126], [262, 134], [306, 160], [346, 200]], swell(5, 15, 2), { seed: 31, dry: .5 });
    stroke(.22, .32, [[186, 152], [226, 142], [272, 156], [330, 204]], swell(6, 19, 3), { seed: 32, dry: .72 });
    stroke(.27, .36, [[190, 166], [230, 160], [270, 176], [316, 208]], swell(5, 16, 2), { seed: 33, dry: .86 });
    stroke(.3, .38, [[182, 178], [214, 184], [252, 190], [292, 206]], swell(4, 11, 1), { seed: 34, dry: .66 });
    stroke(.33, .39, [[300, 184], [334, 196], [366, 216]], swell(5, 6, 1), { seed: 35, dry: .75 });
    stroke(.34, .4, [[296, 194], [326, 208], [350, 226]], swell(4, 5, 1), { seed: 36, dry: .7 });
    stroke(.3, .38, [[168, 150], [164, 168], [178, 188], [206, 202], [240, 206]], swell(3, 6, 2), { seed: 37, dry: .4 });
    stroke(.36, .5, [[150, 47], [168, 50], [181, 68], [176, 92], [159, 114], [153, 136], [166, 156], [190, 166]], t => t < .12 ? mix(5, 9, t / .12) : t < .55 ? mix(9, 7.4, (t - .12) / .43) : mix(7.4, 14, smooth(.55, .9, t)) * (1 - .75 * smooth(.88, 1, t)), { seed: 41, dry: .3 });
    stroke(.46, .5, [[166, 52], [150, 43], [134, 50]], swell(6, 12, 5), { seed: 42, dry: .05, load: 1.3 });
    stroke(.5, .55, [[140, 50], [112, 56], [76, 66]], t => mix(7.5, 1.1, t ** .8), { seed: 43, dry: .1, load: 1.3 });
    stroke(.52, .55, [[136, 54], [110, 61], [86, 66]], t => mix(3, .8, t), { seed: 44, dry: .1, load: 1.3 });
    stroke(.54, .59, [[156, 44], [184, 38], [214, 50], [236, 47]], t => mix(3.4, .7, t), { seed: 45, dry: .3 });
    stroke(.56, .6, [[158, 47], [184, 46], [206, 60]], t => mix(2.4, .6, t), { seed: 46, dry: .3 });
    [[160, 152, 146, 196], [166, 158, 158, 206], [174, 166, 172, 210]].forEach(([a, b, c2, d], i) => stroke(.56 + i * .015, .6 + i * .015, [[a, b], [mix(a, c2, .4) - 5, mix(b, d, .5)], [c2, d]], t => mix(2.4, .5, t), { seed: 50 + i, dry: .4 }));
    op(.55, .56, (x, a) => { if (a) return; x.fillStyle = INKS.paper; x.beginPath(); x.ellipse(147, 47, 3, 2.5, .1, 0, TAU); x.fill(); x.fillStyle = INKS.ink; x.beginPath(); x.arc(146.4, 47, 1.35, 0, TAU); x.fill(); });

    [[372, 258, 372, 170, 388, 104], [362, 256, 366, 206, 356, 158], [382, 258, 386, 214, 378, 176], [24, 258, 22, 196, 34, 138], [36, 260, 36, 222, 28, 190]].forEach(([a, b, c1, d, e, f], i) => stroke(.4 + i * .04, .48 + i * .04, [[a, b], [c1, d], [e, f]], t => mix(4.2, .9, t) * smooth(-.06, .1, t), { seed: 60 + i, dry: .62 }));
    op(.5, .6, (x, a, b) => { x.fillStyle = INKS.ink; for (let i = a * 22 | 0; i < (b * 22 | 0); i++) { const d = r.bell() * 46, e = r.bell() * 30; x.beginPath(); x.ellipse(322 + d, 226 + e * .7, r.in(.3, 1.7), r.in(.3, 1.4), r() * 3, 0, TAU); x.fill(); } });

    stroke(.6, .78, [[244, 190], [232, 216], [228, 236], [234, 256], [c.plug, 270], [c.plug, 284]], t => 4.4 + 2.4 * Math.exp(-(((t - .47) / .05) ** 2)) + (1 - smooth(0, .2, t)) * 3.4 * smooth(-.05, .04, t), { seed: 71, dry: .12, load: 1.2 });
    stroke(.64, .82, [[260, 190], [270, 216], [277, 236], [271, 256], [c.vine, 270], [c.vine, 284]], t => 4.4 + 2.4 * Math.exp(-(((t - .47) / .05) ** 2)) + (1 - smooth(0, .2, t)) * 3.4 * smooth(-.05, .04, t), { seed: 72, dry: .12, load: 1.2 });
    [[196, 262, 224], [243, 264, 262], [280, 262, 322], [208, 270, 230], [276, 270, 300]].forEach(([a, y, b], i) => stroke(.76 + i * .02, .8 + i * .02, [[a, y], [(a + b) / 2, y + 1.6], [b, y]], t => 2.2 * Math.sin(Math.PI * clamp(t, .1, .9)), { seed: 80 + i, dry: .5 }));

    const thread = line([[88, 52], [93, 63], [90, 84], [98, 108], [122, 122], [139, 110], [128, 94], [108, 104], [94, 136], [72, 164], [66, 192], [84, 214], [104, 236], [c.needle, 262], [c.needle, 284]], 1.5);
    op(.62, 1, (x, a, b) => Ink.thread(x, thread, a, b));
  },
});
}
