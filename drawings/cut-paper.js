// Drawing 3: cut paper.
{
const Scissors = {
  cut(l, bite = 6, seed = 1) { const n = Math.max(3, Math.round(l.len / bite)), p = []; for (let i = 0; i < n; i++) { const [a, b] = l.at((i + wobble(i, seed) * .22) / n); p.push([a, b]); } return p; },
  strip(l, w, f = 1, bite = 7, seed = 1) { // a strip along a line, up to f
    const n = Math.max(1, Math.round(l.len * f / bite)), p = [], q = [], wide = typeof w === 'function' ? w : () => w;
    for (let i = 0; i <= n; i++) { const t = i / n * f, v = wide(t) / 2; p.push(l.side(t, v + wobble(i, seed) * .3)); q.unshift(l.side(t, -v + wobble(i, seed + 9) * .3)); } return p.concat(q);
  },
  // A piece of colored paper: shadow, color, lit edge. lift: height above the sheet.
  lay(x, pts, color, lift = 0) {
    const path = () => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); };
    x.save(); x.shadowColor = `rgba(38,8,30,${mix(.42, .22, lift)})`; x.shadowBlur = K * mix(2.6, 16, lift); x.shadowOffsetX = K * mix(1.1, 7, lift); x.shadowOffsetY = K * mix(1.9, 16, lift); path(); x.fillStyle = color; x.fill(); x.restore();
    x.save(); path(); x.clip(); x.fillStyle = patterned(x, Tile.grain); x.globalAlpha = .8; x.fill(); x.globalAlpha = 1; x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = 1.1; x.translate(.35, .5); path(); x.stroke(); x.restore();
  },
  drop(x, pts, color, f, turn = 0) {
    if (f >= 1) return Scissors.lay(x, pts, color); const e = ease.out(f), cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    x.globalAlpha = clamp(f * 4); x.translate(cx, cy); x.rotate(turn * (1 - e)); const s = mix(1.28, 1, e); x.scale(s, s); x.translate(-cx, -cy - 14 * (1 - e)); Scissors.lay(x, pts, color, 1 - e);
  },
};

drawing({
  out: { needle: 118, plug: 172, vine: 240 },
  lands: .085,
  tail(x, end, at) { end === 'needle' ? Scissors.lay(x, Scissors.strip(straight([[at, -4], [at, 13]], 2), 8, 1, 7, 3), INKS.red) : Scissors.lay(x, Scissors.strip(straight([[at, -4], [at + .5, 15]], 2), 7, 1, 7, 3), '#8a4a33'); },
  draw({ from, to, piece }) {
    const { cut, strip, lay, drop } = Scissors, skin = '#8a4a33', white = '#fbf9f4', dark = INKS.ink, rose = '#ea7c9d';
    const box = (x0, y0, x1, y1, s) => { const p = [], side = (a, b, c, d, n, q) => { for (let i = 0; i < n; i++) p.push([mix(a, c, i / n) + wobble(i, q) * .9, mix(b, d, i / n) + wobble(i, q + 5) * .9]); }; side(x0, y0, x1, y0, 13, s); side(x1, y0, x1, y1, 9, s + 1); side(x1, y1, x0, y1, 13, s + 2); side(x0, y1, x0, y0, 9, s + 3); return p; };

    piece(0, .1, (x, f) => drop(x, box(6, 7, 394, 273, 2), INKS.pink, f, .05));
    const apex = [228, -60]; [[-1.22, -.98], [-.7, -.46], [-.2, .06], [.32, .57], [.83, 1.05]].forEach(([a, b], i) => piece(.05 + i * .015, .14 + i * .015, (x, f) => {
      const p = [], edge = (ang, up) => { const pts = []; for (let j = 0; j <= 8; j++) { const d = mix(75, 520, j / 8); pts.push([apex[0] + Math.sin(ang) * d + wobble(j, i) * .6, apex[1] + Math.cos(ang) * d]); } return up ? pts.reverse() : pts; };
      p.push(...edge(a), ...edge(b, true)); const q = p.map(([u, v]) => [clamp(u, 6.5, 393.5), clamp(v, 9, 271.5)]); lay(x, q.map(([u, v]) => [u, mix(9, v, ease.out(f))]), rose); }));
    piece(.12, .24, (x, f) => drop(x, cut(oval(228, 142, 95), 15, 3), INKS.gold, f, .5));

    const heads = [[34, 262, 15, INKS.blue, 0], [66, 254, 13, INKS.gold, 1], [332, 257, 14, white, 2], [366, 250, 16, INKS.blue, 3]];
    heads.forEach(([hx, hy, hr, c, kind], i) => piece(.2 + i * .02, .32 + i * .02, (x, f) => {
      x.translate(0, 46 * (1 - ease.back(clamp(f * 1.05)))); x.beginPath(); x.rect(0, 0, W, 272); x.clip();
      lay(x, cut(loop([[hx - hr * 1.55, 274], [hx - hr * 1.2, hy + hr * 1.2], [hx, hy + hr * .75], [hx + hr * 1.2, hy + hr * 1.2], [hx + hr * 1.55, 274]]), 7, i), c);
      lay(x, cut(oval(hx, hy, hr, hr * 1.08), 6, i + 3), c);
      if (kind === 1) lay(x, [[hx - 12, hy - 9], [hx - 1, hy - 38], [hx + 12, hy - 10]], white);
      if (kind === 2) for (const [d, a] of [[-6, -.16], [6, .3]]) { const ear = q => cut(loop([[hx + d - 4.6 * q, hy - 9], [hx + d + a * 20 - 5.4 * q, hy - 26], [hx + d + a * 36, hy - 26 - 14 * q], [hx + d + a * 20 + 5.4 * q, hy - 26], [hx + d + 4.6 * q, hy - 9]]), 5, 4); lay(x, ear(1), c); lay(x, ear(.45), INKS.pink); }
      if (kind === 0) lay(x, [[hx - 20, hy - 9], [hx - 11, hy - 11], [hx - 10, hy - 24], [hx + 10, hy - 25], [hx + 11, hy - 11], [hx + 20, hy - 10], [hx + 19, hy - 6], [hx - 19, hy - 5]], dark);
      if (kind === 3) lay(x, cut(loop([[hx - 15, hy - 6], [hx - 10, hy - 20], [hx + 6, hy - 22], [hx + 16, hy - 8], [hx + 24, hy - 5], [hx + 4, hy - 9]]), 5, 2), INKS.gold);
      const look = kind < 2 ? 1.6 : -1.6; for (const s of [-.4, .4]) { if (c === INKS.blue) { x.fillStyle = white; x.beginPath(); x.ellipse(hx + s * hr + look, hy - 1, 3.1, 3.9, 0, 0, TAU); x.fill(); } x.fillStyle = dark; x.beginPath(); x.arc(hx + s * hr + look * 1.6, hy - 2.6, 1.6, 0, TAU); x.fill(); }
    }));

    const ribbon = line([[from.needle, 6], [from.needle + .3, 18], [64, 52], [116, 86], [196, 128], [282, 128], [338, 112], [362, 138], [340, 178], [276, 208], [206, 232], [148, 236], [122, 250], [to.needle, 272], [to.needle, 288]], 1.5);
    const flutter = t => 8 + Math.sin(t * 21) * 1.1;
    piece(.16, .56, (x, f) => lay(x, strip(ribbon, flutter, Math.max(.02, f * .62), 7, 4), INKS.red));

    for (const k of ['plug', 'vine']) piece(.22, .34, (x, f) => lay(x, strip(straight([[from[k], 5], [from[k] + (k === 'plug' ? 2 : -2), 60]], 2), 5, Math.max(.04, f), 9, 6), white));
    for (const s of [-1, 1]) {
      piece(.32, .4, (x, f) => { const l = line([[228 + s * 31, 53], [228 + s * 46, 76], [228 + s * 52, 104]]); lay(x, strip(l, t => mix(13, 7.5, t), Math.max(.05, f), 7, 3), skin); });
      piece(.38, .43, (x, f) => drop(x, cut(loop([[228 + s * 48, 97], [228 + s * 57, 99], [228 + s * 62, 118], [228 + s * 55, 133], [228 + s * 50, 116]]), 5, 2), white, f, s));
    }
    piece(.33, .42, (x, f) => drop(x, box(160, 56, 296, 63, 4).map(([a, b]) => [a, 59.5 + (b - 59.5) * 1]), dark, f, .3));
    for (const s of [-1, 1]) piece(.42, .5, (x, f) => lay(x, strip(line([[228 + s * 32, 50], [228 + s * 24, 82], [228 + s * 10, 124]]), t => mix(15, 21, t), Math.max(.05, f), 7, 5), skin));
    for (const [k, s, mid] of [['plug', -1, [180, 226]], ['vine', 1, [266, 222]]]) piece(.56, .86, (x, f) => lay(x, strip(line([[228 + s * 19, 172], [228 + s * 33, 190], mid, [to[k], 264], [to[k], 288]], 1.5), t => mix(12.5, 7, smooth(0, .8, t)), Math.max(.03, ease.both(f)), 7, 6), skin));
    const suit = [[210, 112], [228, 106], [246, 112], [249, 134], [254, 164], [248, 180], [228, 184], [208, 180], [202, 164], [207, 134]];
    piece(.48, .57, (x, f) => drop(x, cut(loop(suit), 8, 7), INKS.blue, f, .4));
    [124, 142, 160].forEach((y, i) => piece(.55 + i * .015, .6 + i * .015, (x, f) => { const w = [18, 21.5, 25][i]; drop(x, [[228 - w, y], [228 - w / 2, y + 3.4], [228 + w / 2, y + 3], [228 + w, y - .5], [228 + w + .6, y + 7], [228 + w / 2, y + 10], [228 - w / 2, y + 10.4], [228 - w - .6, y + 7]], white, f, .3); }));
    piece(.6, .68, (x, f) => drop(x, cut(loop([[214, 200], [217, 216], [222, 236], [228, 222], [233, 240], [238, 218], [243, 202], [228, 196]]), 5, 3), dark, f, .6));
    piece(.6, .68, (x, f) => { drop(x, cut(oval(228, 196, 15, 17), 6, 8), skin, f, .4); if (f < 1) return; x.strokeStyle = dark; x.lineWidth = 1.5; x.beginPath(); x.arc(228, 193.5, 6.5, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); x.fillStyle = white; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(228 + s * 5.8, 200, 2.7, 3.3, 0, 0, TAU); x.fill(); } x.fillStyle = dark; for (const s of [-1, 1]) { x.beginPath(); x.arc(228 + s * 5.8, 201.4, 1.4, 0, TAU); x.fill(); } });
    piece(.66, 1, (x, f) => { const a = .6, l = Line.of(ribbon.pts.slice(Math.floor(ribbon.n * a)), 1.5); lay(x, strip(l, t => flutter(a + t * (1 - a)), Math.max(.02, f), 7, 4), INKS.red); });
    piece(.7, .84, (x, f) => { x.translate(0, -70 * (1 - f) ** 2); x.translate(300, 222); x.rotate(.5 + 2.4 * (1 - f)); x.translate(-300, -222); const l = 1 - f; lay(x, [[284, 218], [290, 219], [291, 203], [309, 202], [311, 218], [317, 217], [317, 222], [284, 223]], dark, l * .6); lay(x, [[290.6, 213], [310.4, 212], [310.8, 217], [290.2, 218]], white, 0); });
    const star = (cx, cy, R, a) => { const p = []; for (let i = 0; i < 10; i++) { const q = i % 2 ? R * .44 : R; p.push([cx + q * Math.sin(a + i * Math.PI / 5), cy - q * Math.cos(a + i * Math.PI / 5)]); } return p; };
    [[106, 40, 10, .2], [352, 46, 13, .5], [84, 176, 12, .9], [374, 196, 8, .1], [28, 112, 9, .4], [322, 84, 6, .3], [140, 28, 5, .7]].forEach(([a, b, R, q], i) => piece(.74 + i * .03, .84 + i * .02, (x, f) => drop(x, star(a, b, R, q), i % 3 === 1 ? INKS.gold : white, f, 2)));
  },
});
}
