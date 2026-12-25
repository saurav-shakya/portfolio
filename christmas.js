// Christmas background: three designs drawn on one canvas behind the page.
// Santa's Night (design 2) shows automatically Dec 25-27 in the visitor's local time.
// Preview any design with ?xmas=1 (Winter Wonderland), ?xmas=2 (Santa's Night) or ?xmas=3 (Deck the Halls).
(() => {
  const now = new Date();
  const season = now.getMonth() === 11 && now.getDate() >= 25 && now.getDate() <= 27;
  const param = new URLSearchParams(location.search).get('xmas');
  const design = param !== null ? Number(param) : season ? 2 : 0;
  if (![1, 2, 3].includes(design)) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-bg';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  // festive greeting under the location line
  const heroText = document.querySelector('.hero-text');
  if (heroText) {
    const p = document.createElement('p');
    p.className = 'xmas-greet';
    p.textContent = '🎄 Merry Christmas';
    heroText.appendChild(p);
  }

  let W = 0, H = 0, DPR = 1;
  const isDark = () => document.documentElement.classList.contains('dark');
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const TAU = Math.PI * 2;
  const LIGHTS = ['#ff3b3b', '#ffd23f', '#3ddc84', '#4da3ff', '#ff7ad9', '#ff9f1c'];
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const mobile = () => W < 700;

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* ---------- shared pieces ---------- */
  function glowDot(x, y, r, color, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hexA(color, a)); g.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }

  // warm red / green glow in the corners
  function festiveGlow() {
    const a = isDark() ? 0.16 : 0.09;
    glowDot(0, H, Math.max(W, H) * 0.6, '#d42a2a', a);
    glowDot(W, 0, Math.max(W, H) * 0.55, '#1f9d55', a);
  }

  function drawCrystal(x, y, r, rot, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.13); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.78);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.78);
      ctx.rotate(TAU / 6);
    }
    ctx.stroke(); ctx.restore();
  }

  function snowfall(count = 1, crystals = 30) {
    let flakes = [];
    return {
      init() {
        const n = Math.round(Math.min(200, (W * H) / 8000) * count);
        flakes = Array.from({ length: n }, (_, i) => {
          const z = Math.random();
          const crystal = i < crystals * (mobile() ? 0.5 : 1);
          return { x: rand(0, W), y: rand(-H, H), z, crystal,
                   r: crystal ? rand(5, 11) : 0.8 + z * 2.6, vy: crystal ? rand(0.5, 1.1) : 0.4 + z * 1.2,
                   rot: rand(0, TAU), vr: rand(-0.01, 0.01), sway: rand(0, TAU), ss: rand(0.006, 0.015) };
        });
      },
      draw(t) {
        const dark = isDark();
        const wind = Math.sin(t * 0.00015) * 0.5;
        for (const f of flakes) {
          f.y += f.vy; f.sway += f.ss; f.rot += f.vr;
          f.x += Math.sin(f.sway) * 0.5 + wind;
          if (f.y > H + 12) { f.y = -12; f.x = rand(0, W); }
          if (f.x > W + 12) f.x = -12; else if (f.x < -12) f.x = W + 12;
          if (f.crystal) {
            drawCrystal(f.x, f.y, f.r, f.rot, dark ? 'rgba(255,255,255,.85)' : 'rgba(120,150,190,.7)');
          } else {
            ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU);
            ctx.fillStyle = dark ? `rgba(255,255,255,${0.35 + f.z * 0.55})` : `rgba(130,150,185,${0.3 + f.z * 0.45})`;
            ctx.fill();
          }
        }
      },
    };
  }

  function drawStar(x, y, r, color, rot = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r, a = rot + (i * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }

  /* ---------- 1. Winter Wonderland ---------- */
  function wonderland() {
    const snow = snowfall(1, 30);
    let trees = [];
    function makeTree(x, h) {
      const tiers = 4, lights = [], balls = [];
      for (let k = 0; k < tiers; k++) {
        const ty = h * (0.18 + k * 0.2), tw = h * (0.18 + k * 0.1);
        for (let j = 0; j < 4 + k * 2; j++) {
          const u = rand(-0.85, 0.85);
          const item = { dx: u * tw, dy: -(h - ty - h * 0.15) + Math.abs(u) * -h * 0.04 + rand(-4, 4) };
          (Math.random() < 0.7 ? lights : balls).push({ ...item, c: pick(LIGHTS), ph: rand(0, TAU), sp: rand(0.002, 0.005) });
        }
      }
      return { x, h, lights, balls };
    }
    return {
      init() {
        snow.init();
        trees = [];
        const side = (W - 672) / 2;
        if (side > 140) {
          const L = [[0.3, 0.34], [0.65, 0.24], [0.88, 0.17]];
          for (const [fx, fh] of L) {
            const x = side * fx, room = Math.min(x + 30, side - 12 - x);
            const h = Math.min(H * fh + 40, room / 0.43);
            trees.push(makeTree(x, h), makeTree(W - x, h));
          }
        } else {
          trees.push(makeTree(26, 120), makeTree(W - 26, 100));
        }
        trees.sort((a, b) => b.h - a.h);
      },
      draw(t) {
        const dark = isDark();
        festiveGlow();
        const base = H - (mobile() ? 30 : 46);
        for (const tr of trees) {
          const { x, h } = tr;
          ctx.globalAlpha = mobile() ? 0.6 : 1;
          ctx.fillStyle = dark ? '#4a2f1d' : '#6b4429';
          ctx.fillRect(x - h * 0.05, base - h * 0.12, h * 0.1, h * 0.12);
          for (let k = 0; k < 4; k++) {
            const top = base - h + k * h * 0.17, bot = base - h * 0.12 - (3 - k) * h * 0.1;
            const half = h * (0.16 + k * 0.09);
            const g = ctx.createLinearGradient(x - half, 0, x + half, 0);
            g.addColorStop(0, dark ? '#0f4d2c' : '#1d6b3d'); g.addColorStop(0.5, dark ? '#1f7a45' : '#2e8f52'); g.addColorStop(1, dark ? '#0c3f24' : '#185c34');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(x, top);
            ctx.quadraticCurveTo(x + half * 0.5, bot - h * 0.06, x + half, bot);
            ctx.quadraticCurveTo(x, bot + h * 0.04, x - half, bot);
            ctx.quadraticCurveTo(x - half * 0.5, bot - h * 0.06, x, top);
            ctx.fill();
            // snow on each tier
            ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(2, h * 0.018); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x - half * 0.92, bot - 1); ctx.quadraticCurveTo(x, bot + h * 0.035, x + half * 0.92, bot - 1); ctx.stroke();
          }
          for (const b of tr.balls) {
            ctx.beginPath(); ctx.arc(x + b.dx, base + b.dy, Math.max(2.5, h * 0.022), 0, TAU);
            ctx.fillStyle = b.c; ctx.fill();
          }
          for (const l of tr.lights) {
            const on = 0.4 + 0.6 * Math.max(0, Math.sin(t * l.sp + l.ph));
            glowDot(x + l.dx, base + l.dy, h * 0.06, l.c, 0.6 * on);
            ctx.beginPath(); ctx.arc(x + l.dx, base + l.dy, Math.max(1.5, h * 0.012), 0, TAU);
            ctx.fillStyle = hexA(l.c, 0.5 + 0.5 * on); ctx.fill();
          }
          const pulse = 0.75 + 0.25 * Math.sin(t * 0.003 + x);
          glowDot(x, base - h - 2, h * 0.22, '#ffd23f', 0.55 * pulse);
          drawStar(x, base - h - 2, Math.max(6, h * 0.07), '#ffd23f');
          ctx.globalAlpha = 1;
        }
        snow.draw(t);
      },
    };
  }

  /* ---------- 2. Santa's Night ---------- */
  function santaNight() {
    const snow = snowfall(0.6, 14);
    let stars = [], sleigh = null, next = 1200, trail = [];
    return {
      init() {
        snow.init();
        stars = Array.from({ length: Math.round(Math.min(200, (W * H) / 6000)) }, () => ({
          x: rand(0, W), y: rand(0, H * 0.8), r: rand(0.4, 1.5), ph: rand(0, TAU), sp: rand(0.001, 0.004), big: Math.random() < 0.06,
        }));
      },
      draw(t) {
        const dark = isDark();
        // night sky wash
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, dark ? 'rgba(18,40,80,.75)' : 'rgba(120,160,215,.30)');
        sky.addColorStop(0.65, dark ? 'rgba(18,40,80,0)' : 'rgba(120,160,215,0)');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        glowDot(0, H, Math.max(W, H) * 0.55, '#d42a2a', dark ? 0.14 : 0.08);
        for (const s of stars) {
          const a = 0.3 + 0.7 * Math.abs(Math.sin(t * s.sp + s.ph));
          const c = dark ? `rgba(255,248,225,${a})` : `rgba(190,140,40,${a * 0.6})`;
          if (s.big) { drawStar(s.x, s.y, 3.5 + a * 1.5, c, t * 0.0005); }
          else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
        }
        // full moon
        const mr = mobile() ? 0 : Math.min(70, H * 0.09);
        const mx = W - Math.max(150, W * 0.13), my = 105;
        if (mr) {
          glowDot(mx, my, mr * 4, '#fff1c9', dark ? 0.28 : 0.35);
          const mg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
          mg.addColorStop(0, '#fffaf0'); mg.addColorStop(1, '#f1ddb0');
          ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(200,170,120,.35)';
          for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.2, 0.22], [0.1, -0.4, 0.1], [-0.2, 0.4, 0.12]]) {
            ctx.beginPath(); ctx.arc(mx + cx * mr, my + cy * mr, cr * mr, 0, TAU); ctx.fill();
          }
        }
        // Santa's sleigh flies right to left, across the moon on wide screens
        if (!sleigh && t > next) sleigh = { start: t, dur: mobile() ? 7000 : 10000 };
        if (sleigh) {
          const k = (t - sleigh.start) / sleigh.dur;
          if (k >= 1) { sleigh = null; next = t + 6000; }
          else {
            const size = mobile() ? 22 : 34;
            const x = W + 260 - k * (W + 560);
            // passes in front of the moon, then climbs away above the heading
            const y = mr ? my - 10 - (k - 0.23) * 150 + Math.sin(k * Math.PI * 4) * 6
                         : 16 + Math.sin(k * Math.PI * 4) * 4;
            trail.push({ x: x + size * 5.2, y: y + size * 0.4, life: 1 });
            drawSleigh(x, y, size, t);
          }
        }
        for (const p of trail) {
          p.life -= 0.02; p.y += 0.3;
          if (p.life > 0) { ctx.globalAlpha = p.life; drawStar(p.x + rand(-6, 6), p.y + rand(-6, 6), 2.2, '#ffd23f', p.life * 4); ctx.globalAlpha = 1; }
        }
        trail = trail.filter(p => p.life > 0);
        snow.draw(t);
      },
    };
    function drawSleigh(x, y, s, t) {
      ctx.save();
      ctx.font = `${s}px ${EMOJI}`; ctx.textBaseline = 'middle';
      // three reindeer in front, bobbing
      const deer = [0, 1, 2].map(i => ({ dx: i * s * 1.15, dy: Math.sin(t * 0.012 + i) * s * 0.12 }));
      ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + deer[0].dx + s * 0.3, y + deer[0].dy + s * 0.1);
      for (const d of deer) ctx.lineTo(x + d.dx + s * 0.3, y + d.dy + s * 0.1);
      ctx.lineTo(x + s * 3.9, y + s * 0.35); ctx.stroke();
      for (const d of deer) ctx.fillText('🦌', x + d.dx, y + d.dy);
      // sleigh: Santa and his sack in a red sleigh
      const sx = x + s * 3.8;
      ctx.font = `${s * 0.85}px ${EMOJI}`; ctx.fillText('🎁', sx + s * 1.05, y - s * 0.05);
      ctx.font = `${s}px ${EMOJI}`; ctx.fillText('🎅', sx + s * 0.25, y - s * 0.15);
      ctx.fillStyle = '#d42a2a';
      ctx.beginPath(); ctx.moveTo(sx, y + s * 0.15); ctx.lineTo(sx + s * 2.1, y + s * 0.05);
      ctx.quadraticCurveTo(sx + s * 2.2, y + s * 0.75, sx + s * 1.6, y + s * 0.8);
      ctx.lineTo(sx + s * 0.3, y + s * 0.8); ctx.quadraticCurveTo(sx - s * 0.05, y + s * 0.6, sx, y + s * 0.15); ctx.fill();
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = Math.max(1.5, s * 0.07);
      ctx.beginPath(); ctx.moveTo(sx + s * 2.2, y + s * 1.0); ctx.lineTo(sx + s * 0.1, y + s * 1.0);
      ctx.quadraticCurveTo(sx - s * 0.35, y + s * 1.0, sx - s * 0.3, y + s * 0.65); ctx.stroke();
      ctx.restore();
    }
  }

  /* ---------- 3. Deck the Halls ---------- */
  function deckHalls() {
    const snow = snowfall(0.6, 16);
    const garland = document.createElement('canvas'), gctx = garland.getContext('2d');
    let lights = [], ornaments = [], pins = [], lastScroll = window.scrollY;
    const COLORS = ['#d42a2a', '#e8b64c', '#1f9d55', '#c0c7d0', '#2f6fd6', '#b0186a'];
    function swag(u) {
      const n = mobile() ? 2 : 4, seg = 1 / n, k = (u % seg) / seg;
      return { x: u * W, y: 4 + Math.sin(k * Math.PI) * (mobile() ? 22 : 46) };
    }
    return {
      init() {
        snow.init();
        garland.width = W * DPR; garland.height = 120 * DPR;
        gctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        const greens = ['#0f4d2c', '#16653a', '#1f7a45', '#2b8f55', '#0b3d23'];
        for (let i = 0; i < W * 2.2; i++) {           // pine needles along the swags
          const p = swag(Math.random()), a = rand(0, TAU), len = rand(6, 13);
          gctx.strokeStyle = pick(greens); gctx.lineWidth = 1.4;
          gctx.beginPath(); gctx.moveTo(p.x + rand(-3, 3), p.y + rand(-3, 3));
          gctx.lineTo(p.x + Math.cos(a) * len, p.y + Math.sin(a) * len); gctx.stroke();
        }
        lights = Array.from({ length: Math.round(W / 26) }, (_, i) => ({
          ...swag((i + 0.5) / Math.round(W / 26)), c: LIGHTS[i % LIGHTS.length], ph: rand(0, TAU), sp: rand(0.002, 0.005),
        }));
        const n = mobile() ? 2 : 4;
        pins = Array.from({ length: n + 1 }, (_, i) => swag(i / n === 1 ? 0.9999 : i / n));
        const count = mobile() ? 7 : Math.round(W / 70);
        ornaments = Array.from({ length: count }, (_, i) => {
          const u = (i + 0.5) / count, p = swag(u);
          const inCol = Math.abs(p.x - W / 2) < 360;
          const long = mobile() ? rand(6, 16) : inCol ? rand(14, 34) : rand(40, 160);
          return { ...p, L: long, r: mobile() ? rand(6, 9) : rand(9, 15), c: pick(COLORS),
                   bell: !mobile() && !inCol && Math.random() < 0.3, a: rand(-0.2, 0.2), v: 0 };
        });
      },
      draw(t) {
        festiveGlow();
        const dy = window.scrollY - lastScroll; lastScroll = window.scrollY;
        for (const o of ornaments) {                  // swing like pendulums, kicked by scrolling
          o.v += -0.0025 * (100 / o.L) * Math.sin(o.a) + dy * 0.0006 + Math.sin(t * 0.0008 + o.x) * 0.00015;
          o.v *= 0.985; o.a += o.v;
          const ex = o.x + Math.sin(o.a) * o.L, ey = o.y + Math.cos(o.a) * o.L;
          ctx.strokeStyle = 'rgba(232,182,76,.8)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(ex, ey); ctx.stroke();
          if (o.bell) {
            ctx.font = `${o.r * 2.4}px ${EMOJI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            ctx.save(); ctx.translate(ex, ey); ctx.rotate(-o.a); ctx.fillText('🔔', 0, -2); ctx.restore();
            continue;
          }
          ctx.fillStyle = '#c9a24a'; ctx.fillRect(ex - o.r * 0.3, ey - 1, o.r * 0.6, o.r * 0.45);
          const cy = ey + o.r * 0.35 + o.r;
          const g = ctx.createRadialGradient(ex - o.r * 0.35, cy - o.r * 0.35, o.r * 0.1, ex, cy, o.r);
          g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.25, o.c); g.addColorStop(1, hexA(o.c, 0.85));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, cy, o.r, 0, TAU); ctx.fill();
        }
        ctx.drawImage(garland, 0, 0, W, 120);
        for (const l of lights) {
          const on = 0.35 + 0.65 * Math.max(0, Math.sin(t * l.sp + l.ph));
          glowDot(l.x, l.y, 16, l.c, 0.65 * on);
          ctx.beginPath(); ctx.arc(l.x, l.y, 2.6, 0, TAU); ctx.fillStyle = hexA(l.c, 0.4 + 0.6 * on); ctx.fill();
        }
        for (const p of pins) drawBow(p.x, p.y + 4, mobile() ? 8 : 12);
        snow.draw(t);
      },
    };
    function drawBow(x, y, s) {
      ctx.fillStyle = '#d42a2a';
      ctx.beginPath(); ctx.ellipse(x - s * 0.75, y, s * 0.8, s * 0.5, -0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + s * 0.75, y, s * 0.8, s * 0.5, 0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x - s * 0.7, y + s * 1.6); ctx.lineTo(x - s * 0.2, y + s * 1.4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.lineTo(x + s * 0.7, y + s * 1.6); ctx.lineTo(x + s * 0.2, y + s * 1.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a81e1e'; ctx.beginPath(); ctx.arc(x, y, s * 0.32, 0, TAU); ctx.fill();
    }
  }

  const scene = design === 1 ? wonderland() : design === 2 ? santaNight() : deckHalls();
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scene.init();
  }
  resize();
  window.addEventListener('resize', resize);

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    scene.draw(t);
    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
