// ============================================
// SPACE CANVAS — Pixel Art Planetary System
// ============================================

const canvas = document.getElementById('spaceCanvas');
const ctx    = canvas.getContext('2d');

let W, H, stars = [], shootingStars = [], time = 0;

// ---- RESIZE ----
function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', () => { resize(); initStars(); });
resize();

// ---- STARS ----
function initStars() {
  stars = [];
  const count = Math.floor((W * H) / 2000);
  for (let i = 0; i < count; i++) {
    stars.push({
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() < 0.05 ? 2 : 1,
      alpha: 0.3 + Math.random() * 0.7,
      twinkleSpeed: 0.005 + Math.random() * 0.015,
      twinkleOffset: Math.random() * Math.PI * 2,
    });
  }
}
initStars();

function drawStars(t) {
  stars.forEach(s => {
    const a = s.alpha * (0.6 + 0.4 * Math.sin(t * s.twinkleSpeed + s.twinkleOffset));
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.fillRect(s.x, s.y, s.r, s.r); // pixel squares, not circles
  });
}

// ---- SHOOTING STARS ----
function spawnShootingStar() {
  if (Math.random() > 0.004) return;
  shootingStars.push({
    x: Math.random() * W,
    y: Math.random() * H * 0.5,
    len: 60 + Math.random() * 100,
    speed: 8 + Math.random() * 12,
    life: 1,
    angle: Math.PI / 5,
  });
}

function drawShootingStars() {
  shootingStars = shootingStars.filter(s => s.life > 0);
  shootingStars.forEach(s => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    const grad = ctx.createLinearGradient(-s.len, 0, 0, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, `rgba(255,230,100,${s.life})`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s.len, 0);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.restore();
    s.x += Math.cos(s.angle) * s.speed;
    s.y += Math.sin(s.angle) * s.speed;
    s.life -= 0.025;
  });
}

// ---- PIXEL DRAW HELPERS ----
const PX = 6; // pixel size

function pixelRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  // snap to pixel grid
  const gx = Math.round(x / PX) * PX;
  const gy = Math.round(y / PX) * PX;
  ctx.fillRect(gx, gy, Math.ceil(w / PX) * PX, Math.ceil(h / PX) * PX);
}

function drawPixelCircle(cx, cy, radius, color, alpha = 1) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  const r2 = radius * radius;
  for (let dy = -radius; dy <= radius; dy += PX) {
    for (let dx = -radius; dx <= radius; dx += PX) {
      if (dx * dx + dy * dy <= r2) {
        ctx.fillRect(
          Math.round((cx + dx) / PX) * PX,
          Math.round((cy + dy) / PX) * PX,
          PX, PX
        );
      }
    }
  }
  ctx.globalAlpha = 1;
}

// ---- ORBIT PATH ----
function drawOrbit(cx, cy, rx, ry) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// ---- PLANETS ----
const planets = [
  // Saturn — big, yellow, with rings
  {
    name: 'saturn',
    orbitX: 0.55, orbitY: 0.42,
    rxFactor: 0.28, ryFactor: 0.14,
    speed: 0.00018,
    phase: 0,
    radius: 36,
    draw(cx, cy) {
      // rings (ellipse, behind planet)
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = '#c8a000';
      ctx.lineWidth = PX * 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, this.radius * 2.2, this.radius * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      // inner ring
      ctx.strokeStyle = '#ffe600';
      ctx.lineWidth = PX * 0.8;
      ctx.beginPath();
      ctx.ellipse(cx, cy, this.radius * 1.65, this.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // planet body
      drawPixelCircle(cx, cy, this.radius, '#d4a017');
      drawPixelCircle(cx, cy - this.radius * 0.25, this.radius * 0.55, '#ffe600', 0.5);
      // band
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = `rgba(180,130,0,0.3)`;
        ctx.fillRect(cx - this.radius, cy + i * PX * 2, this.radius * 2, PX);
      }
    }
  },
  // Moon — yellow, craters
  {
    name: 'moon',
    orbitX: 0.28, orbitY: 0.55,
    rxFactor: 0.18, ryFactor: 0.09,
    speed: 0.00042,
    phase: 1.2,
    radius: 20,
    draw(cx, cy) {
      drawPixelCircle(cx, cy, this.radius, '#f0d060');
      // craters
      drawPixelCircle(cx - 8, cy - 6, 5, 'rgba(0,0,0,0.25)');
      drawPixelCircle(cx + 9, cy + 5, 4, 'rgba(0,0,0,0.2)');
      drawPixelCircle(cx + 3, cy - 10, 3, 'rgba(0,0,0,0.2)');
      // terminator shadow
      drawPixelCircle(cx + this.radius * 0.3, cy, this.radius * 0.85, 'rgba(20,20,50,0.35)');
    }
  },
  // Purple nebula planet
  {
    name: 'nebula',
    orbitX: 0.72, orbitY: 0.65,
    rxFactor: 0.22, ryFactor: 0.10,
    speed: 0.00027,
    phase: 2.5,
    radius: 24,
    draw(cx, cy) {
      drawPixelCircle(cx, cy, this.radius, '#6633cc');
      drawPixelCircle(cx - 6, cy - 6, this.radius * 0.6, '#9966ff', 0.5);
      drawPixelCircle(cx + 8, cy + 4, this.radius * 0.4, '#cc88ff', 0.3);
    }
  },
  // Small pink planet
  {
    name: 'pink',
    orbitX: 0.35, orbitY: 0.75,
    rxFactor: 0.15, ryFactor: 0.07,
    speed: 0.00060,
    phase: 4.0,
    radius: 14,
    draw(cx, cy) {
      drawPixelCircle(cx, cy, this.radius, '#cc2277');
      drawPixelCircle(cx - 3, cy - 4, 6, '#ff55aa', 0.5);
    }
  },
  // Tiny cyan planet
  {
    name: 'cyan',
    orbitX: 0.80, orbitY: 0.30,
    rxFactor: 0.12, ryFactor: 0.06,
    speed: 0.00080,
    phase: 0.8,
    radius: 10,
    draw(cx, cy) {
      drawPixelCircle(cx, cy, this.radius, '#0088bb');
      drawPixelCircle(cx - 2, cy - 3, 4, '#00d4ff', 0.6);
    }
  },
];

// ---- NEBULA BACKGROUND BLOBS ----
const nebulaBlobsData = [
  { x: 0.15, y: 0.3,  r: 180, c: 'rgba(100,0,180,0.04)' },
  { x: 0.80, y: 0.2,  r: 220, c: 'rgba(0,80,180,0.04)'  },
  { x: 0.50, y: 0.75, r: 200, c: 'rgba(180,0,100,0.04)' },
  { x: 0.90, y: 0.80, r: 160, c: 'rgba(80,0,160,0.04)'  },
  { x: 0.08, y: 0.80, r: 150, c: 'rgba(0,120,160,0.04)' },
];

function drawNebulaBlobs() {
  nebulaBlobsData.forEach(b => {
    const grd = ctx.createRadialGradient(b.x*W, b.y*H, 0, b.x*W, b.y*H, b.r);
    grd.addColorStop(0, b.c.replace('0.04', '0.12'));
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(b.x * W, b.y * H, b.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

// ---- PIXEL ASTEROIDS ----
const asteroids = Array.from({length: 5}, (_, i) => ({
  x: Math.random() * W,
  y: Math.random() * H,
  vx: (Math.random() - 0.5) * 0.3,
  vy: (Math.random() - 0.5) * 0.15,
  size: 4 + Math.floor(Math.random() * 3) * 2,
  rot: Math.random() * Math.PI,
}));

function drawAsteroids() {
  asteroids.forEach(a => {
    ctx.fillStyle = 'rgba(140,120,100,0.7)';
    // pixel asteroid (small angular shape)
    ctx.save();
    ctx.translate(a.x, a.y);
    const s = a.size;
    ctx.fillRect(-s, -s/2, s*2, s);
    ctx.fillRect(-s/2, -s, s, s*2);
    ctx.restore();
    // drift
    a.x = (a.x + a.vx + W) % W;
    a.y = (a.y + a.vy + H) % H;
  });
}

// ---- PIXEL ROCKET ----
let rocket = {
  x: W * 0.15, y: H * 0.7,
  angle: -Math.PI / 6,
  speed: 0.4,
};

function drawRocket(t) {
  // gentle sine path
  rocket.x += Math.cos(rocket.angle) * rocket.speed;
  rocket.y += Math.sin(rocket.angle) * rocket.speed * 0.5 + Math.sin(t * 0.0008) * 0.3;
  if (rocket.x > W + 60) { rocket.x = -60; rocket.y = Math.random() * H * 0.8; }

  ctx.save();
  ctx.translate(rocket.x, rocket.y);
  ctx.rotate(rocket.angle);
  // body
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(-6, -12, 12, 24);
  // nose
  ctx.fillStyle = '#ff2d87';
  ctx.fillRect(-4, -20, 8, 10);
  // fins
  ctx.fillStyle = '#b388ff';
  ctx.fillRect(-10, 8, 6, 10);
  ctx.fillRect(4, 8, 6, 10);
  // flame
  const flicker = Math.sin(t * 0.05) > 0;
  ctx.fillStyle = flicker ? '#ffe600' : '#ff8800';
  ctx.fillRect(-4, 12, 8, 10);
  ctx.fillStyle = 'rgba(255,200,0,0.4)';
  ctx.fillRect(-6, 22, 12, 6);
  ctx.restore();
}

// ---- SPIRAL GALAXY ----
function drawGalaxy(cx, cy, arms, pointsPerArm, maxR, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let arm = 0; arm < arms; arm++) {
    const armAngle = (arm / arms) * Math.PI * 2;
    for (let p = 0; p < pointsPerArm; p++) {
      const t2 = p / pointsPerArm;
      const r  = t2 * maxR;
      const a  = armAngle + t2 * Math.PI * 2.5;
      const px = cx + r * Math.cos(a);
      const py = cy + r * Math.sin(a);
      const scatter = (Math.random() - 0.5) * r * 0.3;
      const brightness = 1 - t2 * 0.7;
      if (arm % 2 === 0) {
        ctx.fillStyle = `rgba(180,140,255,${brightness * 0.6})`;
      } else {
        ctx.fillStyle = `rgba(255,230,180,${brightness * 0.5})`;
      }
      ctx.fillRect(px + scatter, py + scatter, 2, 2);
    }
  }
  // core
  const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.15);
  coreGrad.addColorStop(0, `rgba(255,240,200,${alpha * 3})`);
  coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- MAIN LOOP ----
let galaxyDrawn = false;
let galaxyCanvas = null;

function preDrawGalaxy() {
  // Draw galaxy once to offscreen canvas for performance
  galaxyCanvas = document.createElement('canvas');
  galaxyCanvas.width  = 300;
  galaxyCanvas.height = 300;
  const gc = galaxyCanvas.getContext('2d');
  gc.fillStyle = 'rgba(0,0,0,0)';
  for (let arm = 0; arm < 4; arm++) {
    const armAngle = (arm / 4) * Math.PI * 2;
    for (let p = 0; p < 120; p++) {
      const t2 = p / 120;
      const r  = t2 * 120;
      const a  = armAngle + t2 * Math.PI * 2.5;
      const px = 150 + r * Math.cos(a);
      const py = 150 + r * Math.sin(a) * 0.5;
      const scatter = (Math.random() - 0.5) * r * 0.3;
      const brightness = 1 - t2 * 0.7;
      gc.fillStyle = arm % 2 === 0
        ? `rgba(180,140,255,${brightness * 0.7})`
        : `rgba(255,230,180,${brightness * 0.6})`;
      gc.fillRect(px + scatter, py + scatter, 2, 2);
    }
  }
  // core
  const cg = gc.createRadialGradient(150, 150, 0, 150, 150, 20);
  cg.addColorStop(0, 'rgba(255,240,200,0.9)');
  cg.addColorStop(1, 'rgba(0,0,0,0)');
  gc.fillStyle = cg;
  gc.beginPath();
  gc.arc(150, 150, 20, 0, Math.PI * 2);
  gc.fill();
}

preDrawGalaxy();

function loop(t) {
  time = t;
  ctx.clearRect(0, 0, W, H);

  // Background
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, W, H);

  // Nebula blobs
  drawNebulaBlobs();

  // Galaxy (upper right corner)
  if (galaxyCanvas) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.translate(W * 0.82, H * 0.12);
    ctx.rotate(t * 0.00003);
    ctx.drawImage(galaxyCanvas, -150, -75, 300, 150);
    ctx.restore();
  }

  // Stars
  drawStars(t);
  spawnShootingStar();
  drawShootingStars();

  // Orbits + Planets
  planets.forEach(p => {
    const ocx = W * p.orbitX;
    const ocy = H * p.orbitY;
    const rx  = W * p.rxFactor;
    const ry  = H * p.ryFactor;
    drawOrbit(ocx, ocy, rx, ry);

    const angle = t * p.speed + p.phase;
    const px = ocx + Math.cos(angle) * rx;
    const py = ocy + Math.sin(angle) * ry;
    p.draw(px, py);
  });

  // Asteroids
  drawAsteroids();

  // Rocket
  drawRocket(t);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
