// Drawing 4: crayon.
{
const Wax = {
  // Color covers only the high points of the paper, so passes build up.
  rub(x, l, color, w = 4, a = 0, b = 1, press = .5) {
    x.lineCap = 'round'; for (const [bite, wide, off] of [[.56 - press * .2, 1.15, .3], [.5 - press * .3, .72, -.35]]) { x.strokeStyle = patterned(x, Tile.wax(color, Math.round(bite * 20) / 20), K); x.lineWidth = w * wide; x.save(); x.translate(off * w * .2, off * w * .12); l.trace(x, a, b); x.stroke(); x.restore(); }
  },
  shaky(pts, seed, by = 1.1, closed) { const l = new Line(pts, 3, closed); return Line.of(l.pts.map(([a, b], i) => [a + wobble(i * .33, seed) * by, b + wobble(i * .33, seed + 40) * by]), 2); },
  // zigzag fill, split where the shape has a hole
  scribble(inside, box, gap, tilt, seed) {
    const c = Math.cos(tilt), s = Math.sin(tilt), [x0, y0, x1, y1] = box, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 6, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, open = [], done = []; let flip = false, count = 0;
    for (let v = -R; v < R; v += gap) {
      const spans = []; let on = null; for (let u = -R; u <= R; u += 2.5) { const yes = inside(mx + u * c - v * s, my + u * s + v * c); if (yes && on === null) on = u; if (on !== null && (!yes || u + 2.5 > R)) { if (u - on > 5) spans.push([on, u]); on = null; } }
      if (spans.length !== count) { done.push(...open.splice(0)); count = spans.length; }
      const e = wobble(v * .7, seed) * 4 + 1; flip = !flip;
      spans.forEach(([lo, hi], i) => { const ends = [lo - (i ? 1 : e), hi + (i < count - 1 ? 1 : e * .8)]; if (flip) ends.reverse(); (open[i] = open[i] || []).push(...ends.map((u, j) => [mx + u * c - (v + j * gap * .5) * s, my + u * s + (v + j * gap * .5) * c])); });
    } done.push(...open); return done.filter(p => p.length > 1).map((p, i) => Wax.shaky(p, seed + i, .8));
  },
};

drawing({
  out: { needle: 86, plug: 196, vine: 312 },
  lands: .085,
  tail(x, end, at) { const [c, w] = { needle: [INKS.red, 5.4], plug: [INKS.blue, 8.6], vine: ['#36a35f', 7.6] }[end]; Wax.rub(x, straight([[at, -4], [at, 11]], 1), c, w, 0, 1, 1); },
  draw({ from, to, op }) {
    const body = '#36a35f', { rub, shaky, scribble } = Wax;
    const put = (t0, t1, l, c, w, press) => { // one line, or several in sequence
      const all = [].concat(l), sum = all.reduce((n, q) => n + q.len, 0); let at = t0;
      for (const q of all) { const end = at + (t1 - t0) * q.len / sum; op(at, end, (x, a, b) => rub(x, q, c, w, a, b, press)); at = end; }
    };

    put(.02, .1, scribble((x, y) => Math.hypot(x - 398, y - 2) < 46, [345, 0, 398, 50], 4.6, .7, 3), INKS.gold, 5.2, .7);
    put(.08, .11, shaky([[348, 3], [354, 26], [370, 42], [396, 50]], 4), INKS.gold, 4.4, .9);
    for (let i = 0; i < 6; i++) { const a = 1.72 + i * .27; put(.1 + i * .006, .115 + i * .006, shaky([[398 + 58 * Math.cos(a), 2 + 58 * Math.sin(a)], [398 + (76 + i % 2 * 8) * Math.cos(a), 2 + (76 + i % 2 * 8) * Math.sin(a)]], 5 + i, .6), INKS.gold, 4, .8); }

    const outline = [[92, 110], [74, 150], [70, 198], [92, 236], [140, 250], [200, 253], [262, 251], [312, 238], [334, 200], [328, 150], [306, 108], [262, 86], [200, 80], [134, 86]];
    const skinLine = loop(outline, 4), poly = skinLine.pts, inside = (px, py) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if (b > py !== e > py && px < (d - a) * (py - b) / (e - b) + a) c = !c; } return c; };
    const mouth = { x: 200, y: 120, rx: 86, ry: 26 }, belly = { x: 200, y: 200, rx: 74, ry: 41 };
    const inMouth = (x, y) => y > mouth.y - 14 && ((x - mouth.x) / mouth.rx) ** 2 + ((y - mouth.y + 14) / (mouth.ry + 12)) ** 2 < 1, inBelly = (x, y) => ((x - belly.x) / belly.rx) ** 2 + ((y - belly.y) / belly.ry) ** 2 < 1;
    put(.06, .16, shaky(outline, 11, 1.6, true), body, 5.2, .95);
    put(.12, .4, scribble((x, y) => inside(x, y) && !inMouth(x, y) && !inBelly(x, y) && Math.abs(x - 200) < 200, [70, 80, 336, 254], 5.4, -.62, 12), body, 5.6, .62);
    put(.36, .42, shaky(outline.map(([a, b]) => [a + 1.5, b + 1]), 14, 2, true), '#1f7a45', 3.4, .8);
    [[128, 86, 116, 62], [142, 82, 138, 56], [256, 82, 264, 56], [272, 86, 288, 64], [212, 78, 210, 54]].forEach(([a, b, c, d], i) => put(.4 + i * .008, .42 + i * .008, shaky([[a, b], [(a + c) / 2 + 3, (b + d) / 2], [c, d]], 20 + i, .8), '#1f7a45', 4, .8));
    const eyes = [{ x: 62, y: 62, r: 24 }, { x: 330, y: 74, r: 18 }];
    put(.38, .42, shaky([[104, 104], [86, 94], [74, 84]], 25), body, 6.5, .9); put(.38, .42, shaky([[304, 108], [316, 100], [323, 92]], 26), body, 6.5, .9);
    eyes.forEach((e, i) => { op(.42, .42, x => { x.fillStyle = INKS.paper; x.beginPath(); x.ellipse(e.x, e.y, e.r, e.r * .97, 0, 0, TAU); x.fill(); }); put(.42, .46, shaky(oval(e.x, e.y, e.r, e.r * .97, 6).pts.slice(0, -1).filter((_, j) => j % 2 === 0), 27 + i, 1.2, true), INKS.ink, 3.4, .9); });

    const jaw = [[114, 106], [160, 103], [200, 104], [244, 102], [286, 106], [274, 128], [240, 143], [200, 147], [158, 143], [126, 128]];
    put(.44, .5, scribble((x, y) => inMouth(x, y), [112, 104, 288, 148], 4.4, .5, 31), '#5a1330', 5, .85); put(.46, .5, scribble((x, y) => inMouth(x, y), [112, 104, 288, 148], 6, -.6, 32), '#5a1330', 4.6, .6);
    put(.48, .52, shaky(jaw, 33, 1.1, true), INKS.ink, 3.6, .9);
    const tooth = (t, a, b, up) => { const p = [[a - 8, b], [a, b + (up ? 14 : -13)], [a + 8, b]]; op(t, t, x => { x.fillStyle = INKS.paper; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.fill(); }); put(t, t + .015, shaky(p, a, .6), INKS.ink, 2.6, .9); };
    [128, 146, 206, 263, 278].forEach((a, i) => tooth(.52 + i * .006, a, 106 + (i % 2), true)); [146, 208, 262].forEach((a, i) => tooth(.55 + i * .006, a, [137, 146, 135][i], false));
    put(.5, .55, shaky(oval(belly.x, belly.y, belly.rx, belly.ry, 14).pts.slice(0, -1).filter((_, j) => j % 1 === 0), 35, 1.6, true), INKS.ink, 3.4, .9);

    const coil = (x0, x1, y, high, turns, lean) => { const p = []; for (let i = 0; i <= turns * 8; i++) { const f = i / (turns * 8), a = i / 8 * TAU + lean, w = Math.sin(Math.PI * clamp(f, .06, .94)) ** .5; p.push([mix(x0, x1, f) + Math.cos(a) * 15, y + Math.sin(a) * high * w + wobble(i * .4, turns * 7) * 3]); } return p; };
    const noodles = [
      { k: 'plug', c: INKS.gold, pts: [[from.plug, 9], [from.plug + 1, 60], [168, 112], [164, 150], ...coil(150, 246, 192, 20, 4, 3.4), [226, 222], [204, 232], [to.plug - 4, 249]] },
      { k: 'vine', c: INKS.gold, pts: [[from.vine, 9], [from.vine - 1, 58], [238, 112], [240, 152], ...coil(244, 160, 208, 21, 3, -.6), [206, 226], [262, 224], [292, 244]] },
      { k: 'needle', c: INKS.red, pts: [[from.needle, 8], [from.needle + 1, 40], [130, 74], [150, 112], [190, 146], ...coil(222, 172, 200, 24, 2, -1.2), [146, 220], [104, 238]] },
    ];
    noodles.forEach((n, i) => { const l = shaky(n.pts, 41 + i, .9); put(.5 + i * .02, .82 + i * .02, l, n.c, 5.4, .98); });
    for (const [cx, cy] of [[98, 150], [306, 148]]) put(.6, .64, scribble((x, y) => Math.hypot(x - cx, y - cy) < 11, [cx - 12, cy - 12, cx + 12, cy + 12], 3.6, .5, cx), INKS.pink, 4.6, .95);
    const man = [[[30, 196], [30, 226]], [[30, 226], [21, 250]], [[30, 226], [40, 250]], [[30, 206], [14, 192]], [[30, 206], [52, 196]]];
    put(.62, .65, shaky(oval(30, 184, 11, 11, 6).pts.slice(0, -1).filter((_, j) => j % 2 === 0), 51, .8, true), INKS.ink, 2.8, .9); man.forEach((p, i) => put(.65 + i * .008, .665 + i * .008, shaky(p, 52 + i, .7), INKS.ink, 2.8, .9));
    put(.69, .7, shaky([[25, 187], [30, 191], [36, 186]], 58, .3), INKS.ink, 2.2, .9); op(.69, .7, (x, a) => { if (a) return; x.fillStyle = INKS.ink; for (const s of [-3.5, 3.5]) { x.beginPath(); x.arc(30 + s, 181.5, 1.3, 0, TAU); x.fill(); } });
    put(.7, .73, scribble((x, y) => y > 203 && y < 226 && Math.abs(x - 30) < (y - 198) * .5, [16, 202, 46, 228], 3.4, .1, 59), INKS.blue, 3.6, .9);
    put(.72, .74, shaky([[374, 256], [372, 238], [375, 222]], 61, .7), body, 3.4, .9); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; put(.74, .75, shaky([[375, 216], [375 + 9 * Math.cos(a), 216 + 9 * Math.sin(a)]], 62 + i, .4), INKS.pink, 6, .95); } put(.75, .76, shaky([[374, 216], [376, 217]], 68, .2), INKS.gold, 6.5, 1);

    put(.8, .98, shaky([[to.plug - 6, 249], [to.plug - 2, 258], [to.plug, 268], [to.plug, 290]], 71, .5), INKS.blue, 8.6, 1);
    put(.8, .98, shaky([[296, 243], [306, 254], [to.vine, 268], [to.vine, 290]], 72, .5), body, 7.6, 1);
    put(.8, .98, shaky([[104, 240], [88, 238], [70, 246], [74, 258], [to.needle, 270], [to.needle, 290]], 73, .5), INKS.red, 5.4, 1);

    return (x, t, now, look = [0, .6]) => {
      if (t < .46) return; const blink = look.blink || 0;
      eyes.forEach((e, i) => { const q = e.r * .46, px = e.x + look[0] * q, py = e.y + look[1] * q; if (blink > .5) { rub(x, line([[e.x - e.r * .8, e.y + 2], [e.x, e.y + e.r * .3], [e.x + e.r * .8, e.y + 2]]), INKS.ink, 3.4, 0, 1, .9); return; }
        x.fillStyle = patterned(x, Tile.wax(INKS.ink, .2)); for (let j = 0; j < 2; j++) { x.beginPath(); x.ellipse(px, py, e.r * .42, e.r * .45, 0, 0, TAU); x.fill(); } x.fillStyle = INKS.paper; x.beginPath(); x.arc(px - e.r * .13, py - e.r * .15, e.r * .11, 0, TAU); x.fill(); });
    };
  },
});
}
