// Christmas background: three designs drawn on one canvas behind the page.
// Preview with ?xmas=1 (Quiet Snowfall), ?xmas=2 (Fairy Lights) or ?xmas=3 (Silent Night).
(() => {
  const param = new URLSearchParams(location.search).get('xmas');
  const design = Number(param);
  if (![1, 2, 3].includes(design)) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-bg';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, DPR = 1;
  const isDark = () => document.documentElement.classList.contains('dark');
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scene.init();
  }

  /* ---------- 1. Quiet Snowfall ---------- */
  function snowScene(density = 1, maxR = 3.2) {
    let flakes = [];
    let wind = 0;
    return {
      init() {
        const n = Math.round(Math.min(220, (W * H) / 9000) * density);
        flakes = Array.from({ length: n }, () => {
          const z = Math.random();               // 0 far .. 1 near
          return { x: rand(0, W), y: rand(0, H), z,
                   r: 0.6 + z * maxR, vy: 0.25 + z * 0.9,
                   sway: rand(0, TAU), swaySpeed: rand(0.004, 0.012), a: 0.25 + z * 0.6 };
        });
      },
      draw(t, scrollY) {
        wind = Math.sin(t * 0.00012) * 0.6;
        const dark = isDark();
        for (const f of flakes) {
          f.sway += f.swaySpeed;
          f.y += f.vy;
          f.x += Math.sin(f.sway) * 0.35 + wind * f.z;
          if (f.y > H + 6) { f.y = -6; f.x = rand(0, W); }
          if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
          const py = (f.y - scrollY * f.z * 0.12) % (H + 12);
          const y = py < -6 ? py + H + 12 : py;
          ctx.beginPath();
          ctx.arc(f.x, y, f.r, 0, TAU);
          ctx.fillStyle = dark ? `rgba(255,255,255,${f.a})` : `rgba(110,124,150,${f.a * 0.75})`;
          ctx.fill();
        }
      },
    };
  }

  /* ---------- 2. Fairy Lights ---------- */
  function lightsScene() {
    const COLORS = ['#ff4d4f', '#2fbf71', '#f5c242', '#4da3ff', '#ff8a3d'];
    let bulbs = [], orbs = [];
    const sag = () => (W < 700 ? 24 : Math.min(70, H * 0.09));
    // a wire made of swags hanging between pins along the top
    function wirePoint(u, t) {
      const swags = W < 700 ? 2 : 3;
      const seg = 1 / swags;
      const k = (u % seg) / seg;                 // 0..1 within one swag
      const sway = Math.sin(t * 0.0009 + Math.floor(u / seg)) * 3;
      return { x: u * W, y: 6 + Math.sin(k * Math.PI) * (sag() + sway) };
    }
    return {
      init() {
        const n = Math.max(14, Math.round(W / 42));
        bulbs = Array.from({ length: n }, (_, i) => ({
          u: (i + 0.5) / n, c: COLORS[i % COLORS.length],
          ph: rand(0, TAU), sp: rand(0.0015, 0.0035),
        }));
        orbs = Array.from({ length: Math.round(Math.min(26, W / 50)) }, () => ({
          x: rand(0, W), y: rand(0, H), r: rand(10, 34), vy: rand(0.08, 0.25),
          c: COLORS[Math.floor(Math.random() * COLORS.length)], ph: rand(0, TAU),
        }));
      },
      draw(t) {
        const dark = isDark();
        // soft bokeh drifting up
        for (const o of orbs) {
          o.y -= o.vy; o.ph += 0.01;
          if (o.y < -40) { o.y = H + 40; o.x = rand(0, W); }
          const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
          const a = (dark ? 0.10 : 0.07) * (0.7 + 0.3 * Math.sin(o.ph));
          g.addColorStop(0, hexA(o.c, a)); g.addColorStop(1, hexA(o.c, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, TAU); ctx.fill();
        }
        // wire
        ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const p = wirePoint(i / 200, t);
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = dark ? 'rgba(90,110,80,.9)' : 'rgba(60,72,52,.6)';
        ctx.lineWidth = 1.4; ctx.stroke();
        // bulbs
        for (const b of bulbs) {
          const p = wirePoint(b.u, t);
          const on = 0.55 + 0.45 * Math.sin(t * b.sp + b.ph);
          const glow = ctx.createRadialGradient(p.x, p.y + 9, 0, p.x, p.y + 9, 26);
          glow.addColorStop(0, hexA(b.c, (dark ? 0.55 : 0.35) * on));
          glow.addColorStop(1, hexA(b.c, 0));
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y + 9, 26, 0, TAU); ctx.fill();
          ctx.fillStyle = dark ? '#3a3f33' : '#55604a';
          ctx.fillRect(p.x - 2.5, p.y, 5, 4);            // cap
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 10, 4.2, 6.5, 0, 0, TAU);
          ctx.fillStyle = hexA(b.c, 0.55 + 0.45 * on);
          ctx.fill();
          ctx.beginPath();                                // highlight
          ctx.ellipse(p.x - 1.3, p.y + 8, 1.1, 2.2, 0, 0, TAU);
          ctx.fillStyle = `rgba(255,255,255,${0.35 * on})`; ctx.fill();
        }
      },
    };
  }

  /* ---------- 3. Silent Night ---------- */
  function nightScene() {
    let stars = [], shoot = null, nextShoot = 0;
    const aur = document.createElement('canvas'), actx = aur.getContext('2d');
    const snow = snowScene(0.35, 1.8);
    return {
      init() {
        snow.init();
        stars = Array.from({ length: Math.round(Math.min(180, (W * H) / 7000)) }, () => ({
          x: rand(0, W), y: rand(0, H * 0.75), r: rand(0.3, 1.4), ph: rand(0, TAU), sp: rand(0.001, 0.004),
        }));
      },
      draw(t, scrollY) {
        const dark = isDark();
        // aurora: soft ribbons drawn small, then scaled up so the edges blur
        const S = 8, aw = Math.ceil(W / S), ah = Math.ceil(H * 0.5 / S);
        if (aur.width !== aw || aur.height !== ah) { aur.width = aw; aur.height = ah; }
        actx.clearRect(0, 0, aw, ah);
        actx.globalCompositeOperation = 'lighter';
        if ('filter' in actx) actx.filter = 'blur(3px)';
        const bands = [
          { c: dark ? '46,204,140' : '80,180,140', y: 0.17, amp: 0.05, sp: 0.00018, a: dark ? 0.30 : 0.20, w: 0.07 },
          { c: dark ? '40,160,200' : '90,160,210', y: 0.26, amp: 0.06, sp: 0.00013, a: dark ? 0.20 : 0.14, w: 0.05 },
          { c: dark ? '220,70,90' : '220,120,120', y: 0.10, amp: 0.04, sp: 0.00022, a: dark ? 0.14 : 0.12, w: 0.04 },
        ];
        for (const b of bands) {
          actx.beginPath();
          for (let x = 0; x <= aw + 2; x += 2) {
            const X = x * S;
            const y = H * (b.y + b.amp * Math.sin(X * 0.004 + t * b.sp) + b.amp * 0.6 * Math.sin(X * 0.009 - t * b.sp * 1.7)) / S;
            x ? actx.lineTo(x, y) : actx.moveTo(x, y);
          }
          actx.strokeStyle = `rgba(${b.c},${b.a})`;
          actx.lineWidth = (H * b.w) / S; actx.lineCap = 'round';
          actx.stroke();
        }
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(aur, 0, 0, aw * S, ah * S);
        // twinkling stars
        for (const s of stars) {
          const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.ph));
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU);
          ctx.fillStyle = dark ? `rgba(255,250,235,${a * 0.85})` : `rgba(200,150,60,${a * 0.45})`;
          ctx.fill();
        }
        // crescent moon in the empty space top right (wide screens only)
        if (W >= 900) {
          const mx = W - Math.max(90, W * 0.1), my = Math.max(80, H * 0.13), mr = 24;
          const halo = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
          halo.addColorStop(0, dark ? 'rgba(255,240,200,.16)' : 'rgba(232,182,76,.16)');
          halo.addColorStop(1, 'rgba(255,240,200,0)');
          ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 4, 0, TAU); ctx.fill();
          ctx.save();
          ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.clip();
          ctx.beginPath(); ctx.rect(mx - mr, my - mr, mr * 2, mr * 2);
          ctx.arc(mx + mr * 0.45, my - mr * 0.25, mr * 0.9, 0, TAU);
          ctx.fillStyle = dark ? '#f6ecd0' : '#e8b64c'; ctx.fill('evenodd');
          ctx.restore();
        }
        // shooting star now and then
        if (!shoot && t > nextShoot) {
          shoot = { x: rand(W * 0.2, W * 0.9), y: rand(0, H * 0.3), vx: -rand(7, 10), vy: rand(2.5, 4), life: 1 };
          nextShoot = t + rand(5000, 11000);
        }
        if (shoot) {
          const s = shoot;
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
          const c = dark ? '255,250,235' : '200,150,60';
          g.addColorStop(0, `rgba(${c},${s.life})`); g.addColorStop(1, `rgba(${c},0)`);
          ctx.strokeStyle = g; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12); ctx.stroke();
          s.x += s.vx; s.y += s.vy; s.life -= 0.012;
          if (s.life <= 0 || s.x < -50) shoot = null;
        }
        snow.draw(t, scrollY);
      },
    };
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  const scene = design === 1 ? snowScene(0.8) : design === 2 ? lightsScene() : nightScene();
  resize();
  window.addEventListener('resize', resize);

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    scene.draw(t, window.scrollY);
    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
