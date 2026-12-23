// Everything that moves behind the page: the transmutation circle, the particle
// landscape, and small shapes that open, thin out and vanish in the empty space.
const root = document.documentElement;
const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const hero = document.querySelector(".hero");
const footer = document.querySelector("footer");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const TAU = Math.PI * 2;
let W = 0, H = 0, small = false, paused = false;

const clamp = (v) => Math.max(0, Math.min(1, v));
const out = (v) => 1 - (1 - clamp(v)) ** 4;                 // fast arrival, soft stop
const pick = (list) => list[(Math.random() * list.length) | 0];

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight; small = W < 760;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function stroke(width, color = "#000") { ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(); }
function arc(x, y, r, from = 0, to = TAU) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), from, to); }

/* ---------- transmutation circle ---------- */
// All lengths are fractions of the outer radius; signs are drawn in small local boxes.
const c = (x, y, r, a = 0, b = TAU) => { ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a)); ctx.arc(x, y, r, a, b); };
const l = (...p) => { ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); };
const HEX = .805, polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const corner = (i) => polar(HEX, -TAU / 4 + (i * TAU) / 6);                                    // 0 is the top, clockwise
// x, y, box size, line width, drawing
const SIGNS = [
  [0, -.403, .13, .17, () => { c(0, -.12, .34); c(0, -.12, .6, Math.PI * 1.17, Math.PI * 1.83); l(-.66, -.42, -.44, -.28); l(.66, -.42, .44, -.28); for (const m of [-1, 1]) { l(m * .2, .2, m * .44, .54); l(m * .62, .42, m * .28, .64); } }],
  [.349, .2015, .13, .15, () => { c(-.1, -.05, .3); l(-.03, -.54, -.68, -.42, -.5, .2); ctx.moveTo(.2, .02); ctx.quadraticCurveTo(.36, -.2, .77, -.16); l(.73, -.32, .8, -.02); ctx.moveTo(.16, .12); ctx.quadraticCurveTo(.06, .4, .21, .68); l(.06, .76, .36, .62); }],
  [-.349, .2015, .13, .17, () => { c(-.17, .08, .51, -.03, TAU - .93); ctx.lineTo(.05, -.76); ctx.lineTo(-.25, -.76); l(.34, .06, .7, .33, .54, .55); l(-.52, .36, 0, .02); l(-.4, 0, 0, .02, -.16, .36); }],
  [0, -.866, .05, .24, () => { l(0, -1.1, 0, .66); l(-1.5, 0, 1.4, 0); l(.73, -.56, -.45, -.56); ctx.arc(-.45, .05, .61, -TAU / 4, TAU / 4, true); ctx.lineTo(.73, .66); }],
  [.772, -.438, .05, .28, () => { c(0, 0, .88, .1, TAU - 1.15); c(.12, 0, .16); }],
  [.78, .423, .05, .24, () => { c(.17, -.37, .64, .5, TAU - .75); l(.45, -1, .95, -.6); l(.5, .1, .9, -.2); l(-.02, .26, -.44, 1.1); l(-.8, .3, .4, .85); l(-.85, .85, -.1, 1.25); }],
  [0, .873, .05, .24, () => { for (let i = 0; i < 4; i++) { const [x, y] = polar(i % 2 ? .62 : .85, (i * TAU) / 8); l(-x, -y, x, y); } }],
  [-.757, .448, .05, .24, () => { c(-.41, -.07, .68); c(-.41, -.07, .1); l(.2, .25, 1.1, .7); l(.62, .9, 1.17, .73, 1.05, .15); }],
  [-.769, -.428, .05, .24, () => { c(-.44, -.29, .54); l(.05, -.05, .8, .37); l(.55, -.25, .2, .55); l(.98, .12, .56, .7); }],
];
const RIM = "full metal engineer   ·   full metal developer   ·   read the error twice   ·   ship the small thing   ·   to obtain a build, a test must be paid   ·   ";
const CORE = "software  ·  metal  ·  machine  ·  software  ·  metal  ·  machine  ·  ";
const BANDS = ["what compiles is not yet correct", "name the thing before you make it", "delete more than you write"];
// Letters along an arc. `shown` 0..1 writes them in.
function write(text, x, y, r, from, span, height, shown) {
  ctx.font = `italic 700 ${height}px "Snell Roundhand", "Segoe Script", "Dancing Script", cursive`;
  ctx.textAlign = "center"; ctx.fillStyle = "#000";
  const n = Math.floor(text.length * shown), wide = [...text].map((g) => ctx.measureText(g).width), scale = span / wide.reduce((a, b) => a + b, 0);
  let at = from;
  for (let i = 0; i < n; i++) {
    const a = at + (wide[i] * scale) / 2; at += wide[i] * scale;
    if (text[i] === " ") continue;
    ctx.save(); ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.rotate(a + TAU / 4); ctx.fillText(text[i], 0, 0); ctx.restore();
  }
}
const CYCLE = 24;
function circle(x, y, R, time) {
  const t = calm.matches ? 10 : time % CYCLE;
  const s = R * (1 - out((t - CYCLE + .9) / .6));                                              // collapse
  if (s <= 0) return;
  if (t < .75) {                                                                               // dot, disc, open ring
    const r = R * (.05 + .45 * out((t - .2) / .3));
    arc(x, y, r); ctx.fillStyle = "#000"; ctx.fill();
    arc(x, y, r * out((t - .45) / .3) * .96); ctx.fillStyle = "#fff"; ctx.fill();
    return;
  }
  const thin = Math.max(.75, s * .005), bold = Math.max(1, s * .011), top = -TAU / 4;
  const step = (at, long = .5) => out((t - at) / long);
  const sweep = (r, at, w) => { const k = step(at, .7); if (k) { arc(x, y, s * r, top, top + TAU * k); stroke(w); } };
  const trace = (points, at, long, w) => {                                                     // one unbroken line through the points
    const k = clamp((t - at) / long) * (points.length - 1);
    if (!k) return;
    ctx.beginPath(); ctx.moveTo(x + points[0][0] * s, y + points[0][1] * s);
    for (let i = 0; i < k; i++) { const [a, b] = [points[i], points[i + 1]], f = Math.min(1, k - i); ctx.lineTo(x + (a[0] + (b[0] - a[0]) * f) * s, y + (a[1] + (b[1] - a[1]) * f) * s); }
    ctx.lineJoin = "round"; stroke(w); ctx.lineJoin = "miter";
  };
  sweep(1, .75, bold); sweep(.963, .85, bold); sweep(HEX, .95, bold); sweep(.664, 1.5, thin);
  for (let i = 0; i < 3; i++) trace([corner(i), corner(i + 3)], 1.8 + i * .12, .35, thin);
  if (t > 2.2) { ctx.setLineDash([s * .05, s * .025, s * .015, s * .03]); arc(x, y, s * .363, time * .12, time * .12 + TAU); stroke(thin); ctx.setLineDash([]); }
  // the three bands that cut the corners of the triangle
  [5, 1, 3].forEach((i, n) => {
    const k = step(2.5 + n * .15), [cx, cy] = corner(i), a = top + (i * TAU) / 6 + TAU / 2, w = (TAU / 6) * k, px = x + cx * s, py = y + cy * s;
    if (!k) return;
    ctx.beginPath(); ctx.arc(px, py, s * .397, a - w, a + w); ctx.arc(px, py, s * .295, a + w, a - w, true); ctx.closePath(); ctx.fillStyle = "#fff"; ctx.fill();
    arc(px, py, s * .397, a - w, a + w); stroke(bold); arc(px, py, s * .295, a - w, a + w); stroke(thin);
    write(BANDS[n], px, py, s * .325, a - TAU / 6 + .06, TAU / 3 - .12, s * .046, clamp((t - 3.6 - n * .3) / 1));
  });
  trace([0, 1, 2, 3, 4, 5, 0].map(corner), 1.3, .8, thin);
  const core = step(2.1);
  if (core) { ctx.beginPath(); ctx.arc(x, y, s * .237 * core, 0, TAU); ctx.arc(x, y, s * .19 * core, TAU, 0, true); ctx.fillStyle = "#fff"; ctx.fill(); arc(x, y, s * .237 * core); stroke(thin * 1.4); arc(x, y, s * .19 * core); stroke(thin * 1.4); }
  trace([5, 1, 3, 5].map(corner), 3, .7, bold);
  // words travel round the rim and, the other way, round the core
  write(RIM, x, y, s * .842, top + time * .03, TAU, s * .056, clamp((t - 3.4) / 2.2));
  write(CORE, x, y, s * .203, top - time * .08, TAU, s * .034, clamp((t - 3.4) / 1.2));
  SIGNS.forEach(([sx, sy, size, w, sign], i) => {
    if (t < 3.7 + i * .13) return;                                                             // hard cuts, one by one
    const px = x + sx * s, py = y + sy * s, b = size * s;
    arc(px, py, i < 3 ? b : b * 1.7); ctx.fillStyle = "#fff";
    if (i < 3) { ctx.fill(); stroke(thin * 1.2); } else { ctx.save(); ctx.beginPath(); ctx.arc(x, y, s * .955, 0, TAU); ctx.arc(x, y, s * (HEX + .008), TAU, 0, true); ctx.clip(); arc(px, py, b * 1.7); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(px, py); ctx.scale(b, b); ctx.beginPath(); sign(); ctx.restore(); stroke(Math.max(1, b * w));
  });
}

/* ---------- particle landscape ---------- */
function land(base, height, time) {
  if (base - height > H || base < 0) return;
  const rows = small ? 26 : 38, cols = small ? 90 : 230;
  ctx.fillStyle = "#000";
  for (let r = 0; r < rows; r++) {
    const z = r / (rows - 1), near = z * z;
    const y0 = base - height * .78 + near * height * .95, spread = 1 + near * 1.3;
    for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1) - .5, n = Math.sin(i * 127.1 + r * 311.7) * 43758.5453, j = n - Math.floor(n);
      const wx = u * 9 * (small ? .5 : 1), wz = r * .19 - time * .35;
      const h = Math.sin(wx * 1.3 + wz + time * .5) * .5 + Math.sin(wx * .7 - wz * 1.4) * .6 + Math.sin(wx * 2.9 + wz * 2.1 - time * .7) * .22;
      if (j > .34 + h * .55) continue;                                                         // crests are denser
      const x = W / 2 + (u + (j - .5) * .012) * W * spread;
      if (x < -4 || x > W + 4) continue;
      ctx.fillRect(x, y0 - h * height * (.07 + near * .13) + j * 5, .9 + near * 2.6, 1.8 + near * 6.5);
    }
  }
}

/* ---------- short-lived shapes ---------- */
const box = (s) => { ctx.beginPath(); ctx.rect(-s, -s, s * 2, s * 2); };
const SHAPES = {
  square(s, t) { const k = out(t / .35); box(s * k); if (t < .18) { ctx.fillStyle = "#000"; ctx.fill(); } else stroke(Math.max(.75, s * .22 * (1 - t * 2.2)), t > .55 ? "#aaa" : "#000"); if (t > .3 && t < .8) { box(s * .45 * out((t - .3) / .2)); stroke(1); } },
  diamond(s, t) { ctx.rotate(out((t - .25) / .4) * TAU / 8); box(s * out(t / .25)); ctx.fillStyle = "#eee"; if (t > .2 && t < .55) ctx.fill(); stroke(.75, "#777"); ctx.beginPath(); l(-s, -s, s, s); l(s, -s, -s, s); stroke(.75, "#999"); if (t > .4) { box(s * .6); stroke(1); } },
  ring(s, t) { const k = out(t / .3); arc(0, 0, s * k); if (t < .3) { ctx.fillStyle = "#000"; ctx.fill(); arc(0, 0, s * .28); ctx.fillStyle = "#fff"; ctx.fill(); } else { stroke(Math.max(.75, s * .3 * (.75 - t)), "#000"); for (const a of [0, 1, 2]) { arc(0, 0, s * .6, t * 6 + a * TAU / 3, t * 6 + a * TAU / 3 + 1.3); stroke(s * .1); } } },
  grid(s, t) { ctx.fillStyle = "#999"; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if ((i * 7 + j * 13 + 99) % 17 < t * 60) ctx.fillRect(i * s * .3, j * s * .3, 1, 1); ctx.beginPath(); for (const a of [-.9, .9]) for (const b of [-.9, .9]) { l(a * s - 5, b * s, a * s + 5, b * s); l(a * s, b * s - 5, a * s, b * s + 5); } stroke(1); },
  hatch(s, t) { const n = 22 * clamp(t / .4); ctx.beginPath(); for (let i = 0; i < n; i++) { l(-s + i * s * .09, -s * .8, -s + i * s * .09, 0); l(-s + i * s * .09, 0, -s * 1.7 + i * s * .09, s * .7); } stroke(.75, "#bbb"); },
  bracket(s, t) { ctx.rotate(t < .45 ? 0 : out((t - .45) / .3) * TAU / 4); const w = s * (1.6 - .6 * out(t / .3)); ctx.beginPath(); for (const m of [-1, 1]) l(m * (w - s * .3), -s * .6, m * w, -s * .6, m * w, s * .6, m * (w - s * .3), s * .6); stroke(2); arc(0, 0, s * .1); ctx.fillStyle = "#000"; ctx.fill(); },
  marks(s, t) { ctx.beginPath(); for (let i = 0; i < 5 * clamp(t / .35); i++) { const x = (i - 2) * s * .8, d = s * .1, y = Math.abs(i - 2) * s * .5; l(x - d, y - d, x + d, y + d); l(x + d, y - d, x - d, y + d); } stroke(1, "#555"); },
};
let shapes = [], nextShape = 0;
const solid = () => [...document.querySelectorAll(".bar, .strip, .small, .big, .iron, .plate, h3, .projects p, .deco")].map((e) => e.getBoundingClientRect()).filter((r) => r.bottom > -50 && r.top < H + 50);
function spawn(time) {
  if (shapes.length >= (small ? 2 : 4)) return;                                                // a few at a time, so the page stays white
  const taken = solid(), ring = place(), top = hero.getBoundingClientRect(), foot = footer.getBoundingClientRect();
  taken.push({ left: 0, right: W, top: top.bottom - top.height * .28, bottom: top.bottom + 40 }, { left: 0, right: W, top: foot.top, bottom: foot.bottom }); // keep the landscapes clear
  const free = (x, y, m) => x + m < W && !taken.some((r) => x + m > r.left && x - m < r.right && y + m > r.top && y - m < r.bottom) && Math.hypot(x - ring.x, y - ring.y) > ring.R * 1.07 + m;
  for (let tries = 0; tries < 14; tries++) {
    const s = pick([14, 18, 26, 26, 38, small ? 30 : 58]), x = s * 2 + Math.random() * (W - s * 4), y = 60 + Math.random() * (H - 120), m = s * 1.8;
    if (!free(x, y, m)) continue;
    if (shapes.some((o) => Math.hypot(o.x - x, o.y - scrollY - y) < (o.s + s) * 1.8)) continue;
    const kind = pick(Object.keys(SHAPES)), row = Math.random() < .35 ? 2 : 1;                 // sometimes a repeat, a beat later
    for (let i = 0; i < row; i++) if (free(x + i * s * 2.6, y, m)) shapes.push({ x: x + i * s * 2.6, y: y + scrollY, s, kind, born: time + i * .18, life: 1.6 + Math.random() * 1.6 });
    return;
  }
}

/* ---------- loop ---------- */
function place() {                                                                             // where the circle sits right now
  const top = hero.getBoundingClientRect();
  return { x: W * (small ? .56 : .7), y: top.top + top.height * (small ? .34 : .43), R: small ? Math.min(W * .43, H * .255) : Math.min(W * .257, H * .415) };
}
function draw(time) {
  ctx.clearRect(0, 0, W, H);
  const top = hero?.getBoundingClientRect(), foot = footer.getBoundingClientRect();
  if (top) land(top.bottom + 4, top.height * .3, time);
  land(foot.bottom + 4, small ? 220 : 300, time + 40);
  if (top && top.bottom > 0) {
    const { x, y, R } = place();
    circle(x, y, R, Math.max(0, time - .6));
  }
  shapes = shapes.filter((o) => time - o.born < o.life);
  for (const o of shapes) {
    const t = (time - o.born) / o.life, y = o.y - scrollY;
    if (t < 0 || y < -120 || y > H + 120) continue;
    ctx.save(); ctx.translate(o.x, y); SHAPES[o.kind](o.s, t); ctx.restore();
  }
}
let clock = 0, last = 0, frame = 0;
function loop(now) {
  frame = 0;
  clock += Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (hero && clock > nextShape && clock > 2.6) { spawn(clock); nextShape = clock + .5 + Math.random() * .8; }
  draw(clock);
  run();
}
function run() { if (!frame && !paused && !calm.matches) frame = requestAnimationFrame(loop); }

/* ---------- projects assemble on arrival ---------- */
if (!calm.matches) {
  for (const p of document.querySelectorAll(".projects p")) {
    const words = p.textContent.trim().split(/\s+/);
    p.replaceChildren(...words.flatMap((w, i) => { const s = document.createElement("span"); s.textContent = w; s.style.setProperty("--i", i); return [s, " "]; }));
  }
  root.classList.add("moving");
  const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -18% 0px" });
  document.querySelectorAll(".projects li").forEach((e) => seen.observe(e));
}

const button = document.getElementById("motion");
button.hidden = calm.matches;
button.addEventListener("click", () => {
  paused = !paused;
  root.classList.toggle("paused", paused);
  if (paused) document.querySelectorAll(".projects li").forEach((e) => e.classList.add("in"));
  root.classList.toggle("moving", !paused);
  button.setAttribute("aria-label", paused ? "Play motion" : "Pause motion");
  last = performance.now(); run();
});
/* ---------- menu on small screens ---------- */
const burger = document.getElementById("burger"), behind = document.querySelectorAll(".hero, main, footer");
function menu(open) {
  root.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Menu");
  behind.forEach((e) => { e.inert = open; });
}
burger.addEventListener("click", () => menu(!root.classList.contains("open")));
document.getElementById("menu").addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("open")) { menu(false); burger.focus(); } });
matchMedia("(min-width: 761px)").addEventListener("change", () => menu(false));

const still = () => { if (paused || calm.matches) draw(calm.matches ? 10 : clock); };
addEventListener("resize", () => { resize(); still(); });
addEventListener("scroll", still, { passive: true });
resize(); still(); run();
