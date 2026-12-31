// The link holds the chain, after the #:
//   #you/first-thing&sam/tide-clock=n3&ana/pocket-synth=np
// One part per project, oldest first. https:// and github.com are implied.
// After =: the lines put in the next card. n: needle, p: plug, v: vine.
// A number is the hole, 1 to 3. Without it, the hole below the line. After the number: the loops of the line, two characters per point.
// The projects on those lines are the sources of the new one. It hangs on the first free line: of those put in, then of all, then the line used longest ago.
// A line that is not put in stays in its place.
const MARKS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmoqrstuwxyz', LAST = MARKS.length - 1; // without n, p and v
const points = loops => (loops.match(/../g) || []).map(([a, b]) => [mix(6, W - 6, MARKS.indexOf(a) / LAST), MARKS.indexOf(b) / LAST]); // [x, 0 at the card to 1 at the hole]
const marks = pts => pts.map(([x, t]) => MARKS[Math.round(clamp((x - 6) / (W - 12)) * LAST)] + MARKS[Math.round(clamp(t) * LAST)]).join('');

// Accepts any https address, or owner/name for GitHub. Anything else is null. Shown only as text.
function thing(text) {
  let s = text.trim().replace(/^git@([\w.-]+):/, 'https://$1/').replace(/^http:/i, 'https:'), u;
  if (/^[\w-]+\/[\w.-]+([/?#]|$)/.test(s)) s = 'https://github.com/' + s; else if (/^[\w-]+(\.[\w-]+)+(:\d+)?([/?#]|$)/.test(s)) s = 'https://' + s;
  try { u = new URL(s); } catch { return null; } if (u.protocol !== 'https:' || u.username || u.password || !/\.[a-z][\w-]*$/.test(u.hostname) || u.href.length > 2000) return null;
  const site = u.hostname.replace(/^www\./, ''), hub = site === 'github.com', host = hub ? site : u.host, parts = u.pathname.replace(/(\.git)?\/*$/, '').split('/').filter(Boolean), [a, b, c, d] = parts;
  if (hub) { if (!/^[\w-]+$/.test(a || '') || b && !/^[\w.-]+$/.test(b)) return null; if (c === 'tree' && /^(main|master)$/.test(d) && !parts[4]) parts.length = 2; } // /tree/main is the repository itself
  const extra = hub ? '' : u.search + u.hash.replace(/^#?:~:.*/, ''), path = parts.join('/') || extra ? '/' + parts.join('/') + (extra && /.\/$/.test(u.pathname) ? '/' : '') : '', key = (hub && b ? path.slice(1) : host + path) + extra;
  // tag text: the last part of the path that reads as a name, otherwise the host
  const plain = s => { try { return decodeURIComponent(s).replace(/[\p{C}\p{Z}]+/gu, ' '); } catch { return s; } }, id = s => /^(\d+|[\da-f-]{16,})$/i.test(s) || s.length > 7 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /\d/.test(s);
  const name = parts.slice(parts.findLastIndex(s => id(plain(s))) + 1).findLast(s => !/^(edit|view|preview|embed|watch|index\.html?)$/i.test(s)), under = hub ? (parts[2] && name ? [a + '/' + b, a] : [b ? a : site]) : name ? [parts.length > 2 || parts[1] && name === b ? site + '/' + plain(a) : site, site] : [parts.length === 2 && !id(plain(a)) ? plain(a) : ''];
  return { url: `https://${host}${path}${extra}`, key, who: under, what: name ? plain(name) : hub ? b : site, hub };
}

class Chain { // at: the place of each line, 0 to 2. on: its project. used: lines with a project, the one used longest ago first
  constructor(link = '') { this.turns = []; this.on = {}; this.used = []; this.at = HOME; for (const part of link.replace(/^#/, '').split('&')) { const [name, ends = ''] = part.split('='); let t = null; try { t = thing(decodeURIComponent(name)); } catch { } if (t) this.take(t, this.read(ends)); } } // unreadable parts are skipped
  read(ends) { const put = {}; for (const [, e, hole, loops = ''] of ends.matchAll(/([npv])(?:([123])((?:[^\Wnpv_]{2}){0,24}))?/g)) { const end = ENDS.find(k => k[0] === e); put[end] = { hole: hole ? hole - 1 : this.at[end], loops }; } return put; }
  spell(put) { return ENDS.filter(e => put[e]).map(e => e[0] + (put[e].loops || put[e].hole !== this.at[e] ? put[e].hole + 1 + put[e].loops : '')).join(''); }
  take(t, put = {}) {
    const free = e => !this.on[e], from = ENDS.filter(e => put[e] && !free(e)), order = [...this.used.filter(e => !from.includes(e)), ...this.used.filter(e => from.includes(e))], end = ENDS.find(e => put[e] && free(e)) || ENDS.find(free) || order[0], at = { ...this.at }; for (const e in put) at[e] = put[e].hole;
    this.turns.push(this.on[end] = { ...t, end, from, fresh: free(end), ends: this.spell(put), put, was: this.at, at }); this.at = at; this.used = order.filter(e => e !== end).concat(end); return this;
  }
  get link() { return '#' + this.turns.map(t => encodeURIComponent(t.key).replace(/%(2F|3A|40|2C)/g, decodeURIComponent) + (t.ends && '=' + t.ends)).join('&'); }
}
const moved = (t, e) => t.was[e] !== t.at[e] || !!t.put[e]?.loops;

// A sheet of the chain: projects tied to their sources, and below each one the lines as they were left.
class Past {
  constructor(rows, before) { this.rows = rows; this.before = before; this.t = 0; this.found = []; const first = rows[0], last = rows[rows.length - 1]; this.was = first.t.was; this.places = last.left ? last.t.at : last.t.was; }
  begin() { } to(t) { this.t = Math.max(this.t, t); }
  picture() { // drawn on demand, the last six stay in memory
    const near = Past.near, i = near.indexOf(this); if (i >= 0) near.splice(i, 1); else { this.x = board(W, H); this.show(this.x); } near.push(this); if (near.length > 6) near.shift().x = null; return this.x.canvas;
  }
  show(x) {
    if (!Past.blank) sheet(Past.blank = board(W, H), W, H, 30); x.drawImage(Past.blank.canvas, 0, 0, W, H); if (this.before.t >= 1) this.before.over(x); const s = {}, left = this.rows.filter(r => r.left), to = (e, y) => { const l = s[e].line; let u = 0; while (u < 1 && l.at(u)[1] < y) u += .002; return u; }; this.found = [];
    for (const e of [...ENDS].reverse()) {
      const x0 = lane(this.was, e), p = left.length ? [[x0, -6]] : [-6, 60, 130, 200, 286].map((y, j) => [x0 + (j % 4 ? wobble(j * 1.7, 5 + ENDS.indexOf(e)) * 9 : 0), y]); for (const { t, y } of left) p.push(...course(lane(t.was, e), Math.max(4, y - 18), lane(t.at, e), y + 86, t.put[e]?.loops)); if (left.length) p.push([lane(this.places, e), 286]); s[e] = make[e](p); x.lineCap = 'butt';
      const l = s[e].line; let a = 0; const run = b => { if (b > a) s[e].rope(x, a, b); }, slit = u => { const [px, py] = l.at(u); x.strokeStyle = 'rgba(35,25,45,.5)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(px - s[e].w / 2 - 4, py); x.lineTo(px + s[e].w / 2 + 4, py); x.stroke(); };
      for (const { t, y, left } of this.rows) { if (left || t.end !== e || t.fresh || t.from.includes(e)) continue; const b = to(e, y + 29), c = to(e, y + 48.6); run(b); slit(b); slit(c); a = c; } run(1); // where a project was replaced, the line passes behind the sheet
    }
    for (const { t, y: top, left } of this.rows) {
      if (left) continue; const y = top + 64, on = (e, y) => { const u = to(e, y); return [s[e].line.at(u)[0], u]; }, [hx, u] = on(t.end, y), tag = new Tag(x, t, s[t.end].color), over = clamp((t.was[t.end] - 1) * tag.w * .28, 8 + tag.w / 2 - hx, W - 8 - tag.w / 2 - hx);
      for (const e of t.from) { // from each source strand to the hole of the tag
        const [sx] = on(e, y - 49), way = Math.sign(hx - sx) || (hx > W / 2 ? -1 : 1), far = hx - sx, l = line([[sx, y - 49], [sx + way * 9, y - 41], [mix(sx, hx, .5) + (far ? 0 : way * 24), y - (far ? 35 : 27)], [hx - (far ? way * 10 : -way * 12), y - (far ? 21 : 11)], [hx, y]], 1.5);
        x.lineCap = 'round'; under(x, l, 2.6); for (const [w, c] of [[3.4, tint(s[e].color, -.35)], [2.3, s[e].color]]) { x.strokeStyle = c; x.lineWidth = w; l.trace(x); x.stroke(); for (const k of [-2, 1.6]) { x.beginPath(); x.moveTo(sx - s[e].w / 2 - 1.4, y - 50 + k); x.lineTo(sx + s[e].w / 2 + 1.4, y - 48 + k); x.stroke(); } }
      }
      x.save(); x.translate(hx, y); tag.draw(x, over); x.restore(); x.lineCap = 'butt'; const l = s[t.end].line; s[t.end].skin(x, l, u - 7 / l.len, u); this.found.push([hx + over - tag.w / 2, y - 10, tag.w, 44, t]);
    }
  }
  over(x) { for (const e of ENDS) { const { color, w } = STRANDS[e]; x.fillStyle = color; x.fillRect(lane(this.places, e) - w / 2, 0, w, 6); } }
  at(px, py) { const f = this.found.find(([l, t, w, h]) => px > l && px < l + w && py > t && py < t + h); return f && f[4]; }
}
Past.near = [];
const past = (chain, last) => { // rows from the top: a project takes 88, lines that moved take 92. The last lines are on the open sheet
  const sheets = [], all = chain.turns; let rows = [], y = 0; const row = (r, high) => { if (y + high > H) { sheets.push(last = new Past(rows, last)); rows = []; y = 0; } rows.push({ ...r, y }); y += high; };
  if (all.length > 1) { all.forEach((t, i) => { row({ t }, 88); if (all[i + 1] && ENDS.some(e => moved(t, e))) row({ t, left: true }, 92); }); sheets.push(new Past(rows, last)); } return sheets;
};
