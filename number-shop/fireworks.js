const PALETTES = [
  ['#ff3b6b', '#ff85a1', '#ffe066'],
  ['#ff9f1c', '#ffd166', '#ff595e'],
  ['#2ec4b6', '#64dfdf', '#fff07c'],
  ['#3a86ff', '#8ecae6', '#ffbe0b'],
  ['#9b5de5', '#f15bb5', '#fee440'],
  ['#00bbf9', '#00f5d4', '#ff6b6b'],
];

const SHAPES = ['chrysanthemum', 'starburst', 'flower', 'ring'];

function drawFivePointStar(ctx, x, y, outerRadius, innerRadius, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export class FireworksCanvas {
  constructor(canvas, host = window) {
    this.canvas = canvas;
    this.host = host;
    this.ctx = canvas.getContext('2d');
    this.rockets = [];
    this.particles = [];
    this.flashes = [];
    this.timers = new Set();
    this.rafId = 0;
    this.lastTime = 0;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this._boundResize = () => this.resize();
    this._boundTick = now => this._tick(now);
    this.resize();
    this.host.addEventListener('resize', this._boundResize);
  }

  get reducedMotion() {
    return Boolean(this.host.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, Math.round(rect.width || this.host.innerWidth || 800));
    this.height = Math.max(1, Math.round(rect.height || this.host.innerHeight || 600));
    this.dpr = Math.min(2, this.host.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  _startLoop() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    this.rafId = this.host.requestAnimationFrame(this._boundTick);
  }

  clear() {
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
    this.rockets = [];
    this.particles = [];
    this.flashes = [];
    if (this.rafId) {
      this.host.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.ctx?.clearRect(0, 0, this.width, this.height);
  }

  celebrate({ originX, originY, grand = false } = {}) {
    this.resize();
    const w = this.width;
    const h = this.height;
    const cx = originX ?? w * 0.5;
    const cy = originY ?? h * 0.3;

    if (this.reducedMotion) {
      this._burst(cx, cy, PALETTES[0], 'starburst', 0.65);
      this._burst(w * 0.25, h * 0.25, PALETTES[2], 'flower', 0.55);
      this._burst(w * 0.75, h * 0.25, PALETTES[4], 'flower', 0.55);
      this._startLoop();
      return;
    }

    // Immediate twin bursts framing the smiling customer without obscuring their face
    this._burst(w * 0.22, Math.max(64, h * 0.21), PALETTES[0], 'starburst', 1.05);
    this._burst(w * 0.78, Math.max(64, h * 0.21), PALETTES[2], 'flower', 1.05);

    const topTimer = setTimeout(() => {
      this.timers.delete(topTimer);
      this._burst(cx, Math.max(58, h * 0.13), PALETTES[4], 'ring', 0.95);
    }, 120);
    this.timers.add(topTimer);

    const volleyCount = grand ? 7 : 4;
    const spots = [
      [0.33, 0.17],
      [0.67, 0.17],
      [0.16, 0.32],
      [0.84, 0.32],
      [0.5, 0.2],
      [0.26, 0.15],
      [0.74, 0.15],
    ];

    for (let i = 0; i < volleyCount; i++) {
      const [rx, ry] = spots[i % spots.length];
      const jitterX = (Math.random() - 0.5) * w * 0.07;
      const jitterY = (Math.random() - 0.5) * h * 0.05;
      const targetX = Math.max(70, Math.min(w - 70, w * rx + jitterX));
      const targetY = Math.max(58, Math.min(h * 0.42, h * ry + jitterY));
      const palette = PALETTES[(i + 1) % PALETTES.length];
      const shape = SHAPES[i % SHAPES.length];
      const delay = 140 + i * (grand ? 165 : 210);

      const timer = setTimeout(() => {
        this.timers.delete(timer);
        this._launchRocket(targetX, targetY, palette, shape, grand ? 1.15 : 1);
      }, delay);
      this.timers.add(timer);
    }

    this._startLoop();
  }

  _launchRocket(targetX, targetY, palette, shape, scale = 1) {
    const startX = targetX + (Math.random() - 0.5) * 90;
    const startY = this.height * 0.78;
    const travel = 0.34 + Math.random() * 0.14;
    this.rockets.push({
      x: startX,
      y: startY,
      startX,
      startY,
      targetX,
      targetY,
      age: 0,
      duration: travel,
      color: palette[0],
      palette,
      shape,
      scale,
      trail: [],
    });
    this._startLoop();
  }

  _burst(x, y, palette, shape, scale = 1) {
    this.flashes.push({
      x,
      y,
      radius: 14 * scale,
      maxRadius: 92 * scale,
      color: palette[0],
      alpha: 0.72,
      age: 0,
      duration: 0.34,
    });

    const baseSpeed = Math.min(this.width, this.height) * 0.28 * scale;
    const count = shape === 'ring' ? 28 : shape === 'flower' ? 36 : 42;

    for (let i = 0; i < count; i++) {
      const frac = i / count;
      const angle = frac * Math.PI * 2 + (Math.random() - 0.5) * (shape === 'flower' ? 0.04 : 0.14);
      let speed = baseSpeed * (0.45 + Math.random() * 0.65);

      if (shape === 'ring') {
        speed = baseSpeed * (0.85 + Math.random() * 0.12);
      } else if (shape === 'flower') {
        const petal = 0.58 + 0.48 * Math.abs(Math.cos(angle * 3));
        speed = baseSpeed * petal;
      } else if (shape === 'starburst') {
        const spike = i % 2 === 0 ? 1.05 : 0.56;
        speed = baseSpeed * spike * (0.85 + Math.random() * 0.25);
      }

      const color = palette[i % palette.length];
      const isStar = shape === 'starburst' || i % 4 === 0;
      const life = this.reducedMotion ? 0.9 : 0.88 + Math.random() * 0.52;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed * (this.reducedMotion ? 0.15 : 1),
        vy: Math.sin(angle) * speed * (this.reducedMotion ? 0.15 : 1),
        color,
        size: isStar ? 7 + Math.random() * 4.5 : 3.8 + Math.random() * 3.2,
        isStar,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 7,
        age: 0,
        life,
        twinkleOffset: Math.random() * Math.PI * 2,
        trail: [],
      });
    }

    // Inner bright glitter sparks
    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = baseSpeed * (0.15 + Math.random() * 0.35);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: '#fff9db',
        size: 3 + Math.random() * 2.5,
        isStar: false,
        rotation: 0,
        spin: 0,
        age: 0,
        life: 0.55 + Math.random() * 0.35,
        twinkleOffset: Math.random() * Math.PI * 2,
        trail: [],
      });
    }
  }

  _tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    // Update & render expanding flash halos
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.age += dt;
      if (f.age >= f.duration) {
        this.flashes.splice(i, 1);
        continue;
      }
      const p = f.age / f.duration;
      const radius = f.radius + (f.maxRadius - f.radius) * (1 - Math.pow(1 - p, 2));
      const alpha = f.alpha * (1 - p);
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, f.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Update & render rising rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.age += dt;
      const t = Math.min(1, r.age / r.duration);
      const eased = 1 - Math.pow(1 - t, 2.2);
      r.x = r.startX + (r.targetX - r.startX) * eased;
      r.y = r.startY + (r.targetY - r.startY) * eased;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();

      if (r.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let k = 1; k < r.trail.length; k++) {
          const ratio = k / r.trail.length;
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = ratio * 0.78;
          ctx.lineWidth = 2 + ratio * 3.5;
          ctx.beginPath();
          ctx.moveTo(r.trail[k - 1].x, r.trail[k - 1].y);
          ctx.lineTo(r.trail[k].x, r.trail[k].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (t >= 1) {
        this.rockets.splice(i, 1);
        this._burst(r.targetX, r.targetY, r.palette, r.shape, r.scale);
      }
    }

    // Update & render burst particles
    const drag = Math.pow(0.26, dt);
    const gravity = this.reducedMotion ? 12 : 165;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.particles.splice(i, 1);
        continue;
      }

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.shift();

      p.vx *= drag;
      p.vy = p.vy * drag + gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;

      const progress = p.age / p.life;
      const fade = progress < 0.7 ? 1 : (1 - progress) / 0.3;
      const twinkle = 0.72 + 0.28 * Math.sin(p.age * 24 + p.twinkleOffset);
      const alpha = Math.max(0, Math.min(1, fade * twinkle));

      // Draw crisp glowing comet tail
      if (!this.reducedMotion && p.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.lineCap = 'round';
        ctx.globalAlpha = alpha * 0.5;
        ctx.lineWidth = Math.max(1.5, p.size * 0.45 * (1 - progress * 0.4));
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let k = 1; k < p.trail.length; k++) {
          ctx.lineTo(p.trail[k].x, p.trail[k].y);
        }
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      const radius = p.size * (1 - progress * 0.28);
      if (p.isStar) {
        // Subtle white halo for contrast on bright background
        ctx.fillStyle = '#ffffff';
        drawFivePointStar(ctx, p.x, p.y, radius * 1.24, radius * 0.56, p.rotation);
        ctx.fillStyle = p.color;
        drawFivePointStar(ctx, p.x, p.y, radius, radius * 0.45, p.rotation);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (this.rockets.length || this.particles.length || this.flashes.length || this.timers.size) {
      this.rafId = this.host.requestAnimationFrame(this._boundTick);
    } else {
      this.rafId = 0;
    }
  }

  destroy() {
    this.clear();
    this.host.removeEventListener('resize', this._boundResize);
  }
}
