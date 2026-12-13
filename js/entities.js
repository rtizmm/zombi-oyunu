// Zombies, Pickups, Turrets, Grenades, Projectiles & Particles

window.ZOMBIE_TYPES = {
  walker: {
    name: 'Zombi',
    hp: 62,
    speed: 82,
    radius: 15,
    damage: 13,
    barricadeDmg: 14,
    attackCd: 0.9,
    scrap: 12,
    score: 100,
    skin: '#6b8e5e',
    clothes: '#3a4654',
    eye: '#facc15',
  },
  runner: {
    name: 'Koşucu',
    hp: 40,
    speed: 148,
    radius: 13,
    damage: 10,
    barricadeDmg: 11,
    attackCd: 0.65,
    scrap: 16,
    score: 140,
    skin: '#7c8c6c',
    clothes: '#5c262c',
    eye: '#ef4444',
  },
  brute: {
    name: 'Zırhlı Dev',
    hp: 255,
    speed: 58,
    radius: 22,
    damage: 26,
    barricadeDmg: 32,
    attackCd: 1.15,
    scrap: 42,
    score: 360,
    skin: '#4f6d4a',
    clothes: '#1f2937',
    eye: '#f97316',
  },
  exploder: {
    name: 'Patlayıcı',
    hp: 58,
    speed: 98,
    radius: 16,
    damage: 18,
    barricadeDmg: 22,
    attackCd: 0.85,
    scrap: 24,
    score: 210,
    skin: '#65a30d',
    clothes: '#273818',
    eye: '#bef264',
    explodes: true,
  }
};

let NEXT_ZOMBIE_UID = 1;

class Zombie {
  constructor(type, x, y, waveScale = 1, uid = null) {
    const cfg = window.ZOMBIE_TYPES[type] || window.ZOMBIE_TYPES.walker;
    this.uid = uid != null ? uid : NEXT_ZOMBIE_UID++;
    this.type = type;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = cfg.radius;
    this.maxHp = Math.round(cfg.hp * waveScale);
    this.hp = this.maxHp;
    this.speed = cfg.speed * (0.94 + Math.random() * 0.14) * Math.min(1.38, 1 + (waveScale - 1) * 0.25);
    this.damage = Math.round(cfg.damage * (1 + (waveScale - 1) * 0.2));
    this.barricadeDmg = cfg.barricadeDmg;
    this.attackCd = cfg.attackCd;
    this.attackTimer = 0.2 + Math.random() * 0.3;
    this.scrap = cfg.scrap;
    this.score = cfg.score;
    this.skin = cfg.skin;
    this.clothes = cfg.clothes;
    this.eye = cfg.eye;
    this.explodes = !!cfg.explodes;

    this.angle = 0;
    this.hitFlash = 0;
    this.lungeAnim = 0;
    this.wobbleSeed = Math.random() * 100;
    this.dead = false;
  }

  takeDamage(dmg, knockX = 0, knockY = 0) {
    this.hp -= dmg;
    this.hitFlash = 0.09;
    const resist = this.type === 'brute' ? 0.32 : 1;
    this.vx += knockX * resist;
    this.vy += knockY * resist;
    if (this.hp <= 0) {
      this.dead = true;
    }
  }

  draw(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const sway = Math.sin(time * 8 + this.wobbleSeed) * 2.5;
    const lunge = this.lungeAnim > 0 ? Math.sin(this.lungeAnim * Math.PI) * 6 : 0;
    const r = this.radius;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-2, 4, r * 1.05, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Reaching zombie arms
    ctx.strokeStyle = this.hitFlash > 0 ? '#ffffff' : this.skin;
    ctx.lineWidth = r * 0.38;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.72);
    ctx.lineTo(r * 1.15 + lunge, -r * 0.42 + sway * 0.5);
    ctx.moveTo(r * 0.1, r * 0.72);
    ctx.lineTo(r * 1.15 + lunge, r * 0.42 - sway * 0.5);
    ctx.stroke();

    // Shoulders / torso
    ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : this.clothes;
    ctx.beginPath();
    ctx.ellipse(-2, 0, r * 0.78, r * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();

    // Exploder glowing toxic sacs
    if (this.explodes && this.hitFlash <= 0) {
      const pulse = 0.65 + Math.sin(time * 10 + this.wobbleSeed) * 0.35;
      ctx.fillStyle = `rgba(163, 230, 53, ${pulse})`;
      ctx.beginPath();
      ctx.arc(-4, -r * 0.45, r * 0.36, 0, Math.PI * 2);
      ctx.arc(-5, r * 0.42, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brute shoulder armor plates
    if (this.type === 'brute' && this.hitFlash <= 0) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(-r * 0.5, -r * 1.05, r * 0.75, r * 0.42);
      ctx.fillRect(-r * 0.5, r * 0.63, r * 0.75, r * 0.42);
    }

    // Head
    ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : this.skin;
    ctx.beginPath();
    ctx.arc(r * 0.18, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();

    // Glowing zombie eyes
    if (this.hitFlash <= 0) {
      ctx.fillStyle = this.eye;
      ctx.beginPath();
      ctx.arc(r * 0.52, -r * 0.22, Math.max(1.7, r * 0.12), 0, Math.PI * 2);
      ctx.arc(r * 0.52, r * 0.22, Math.max(1.7, r * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Mini HP bar for damaged zombies (especially Brutes)
    if (this.hp < this.maxHp && this.hp > 0) {
      const bw = r * 2.1;
      const bh = 4;
      const bx = this.x - bw / 2;
      const by = this.y - r - 10;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = this.type === 'brute' ? '#f97316' : '#ef4444';
      ctx.fillRect(bx, by, bw * Math.max(0, this.hp / this.maxHp), bh);
    }
  }
}

class AutoTurret {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.angle = 0;
    this.range = 340;
    this.fireCd = 0;
    this.ammo = 65;
    this.maxAmmo = 65;
    this.muzzleFlash = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Tripod base
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating gun head
    ctx.rotate(this.angle);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-8, -7, 18, 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(8, -3, 15, 6);

    // Subtle red laser pointer
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(23, 0);
    ctx.lineTo(130, 0);
    ctx.stroke();

    if (this.muzzleFlash > 0) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(25, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Ammo bar underneath
    const ratio = this.ammo / this.maxAmmo;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(this.x - 16, this.y + 18, 32, 4);
    ctx.fillStyle = ratio > 0.3 ? '#38bdf8' : '#ef4444';
    ctx.fillRect(this.x - 16, this.y + 18, 32 * ratio, 4);
  }
}

class Grenade {
  constructor(x, y, tx, ty) {
    this.x = x;
    this.y = y;
    const dx = tx - x;
    const dy = ty - y;
    const dist = Math.min(340, Math.hypot(dx, dy));
    const a = Math.atan2(dy, dx);
    const speed = dist * 2.1;
    this.vx = Math.cos(a) * speed;
    this.vy = Math.sin(a) * speed;
    this.fuse = 1.05;
    this.z = 12;
    this.vz = 140;
    this.radius = 6;
  }

  update(dt, map) {
    this.fuse -= dt;
    const nx = this.x + this.vx * dt;
    const ny = this.y + this.vy * dt;
    if (map.bulletHitsWall(nx, this.y)) {
      this.vx *= -0.55;
    } else {
      this.x = nx;
    }
    if (map.bulletHitsWall(this.x, ny)) {
      this.vy *= -0.55;
    } else {
      this.y = ny;
    }

    this.vx *= Math.pow(0.24, dt);
    this.vy *= Math.pow(0.24, dt);

    this.vz -= 480 * dt;
    this.z += this.vz * dt;
    if (this.z < 0) {
      this.z = 0;
      this.vz = Math.abs(this.vz) * 0.4;
    }
  }

  draw(ctx, time) {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 3, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Danger radius preview ring
    const blink = Math.sin(time * 24) > 0;
    ctx.strokeStyle = blink ? 'rgba(239, 68, 68, 0.55)' : 'rgba(245, 158, 11, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 130 * (1 - this.fuse / 1.15), 0, Math.PI * 2);
    ctx.stroke();

    // Grenade body
    ctx.fillStyle = '#365314';
    ctx.beginPath();
    ctx.arc(this.x, this.y - this.z * 0.4, 6, 0, Math.PI * 2);
    ctx.fill();

    // Blinking red fuse LED
    if (blink) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(this.x, this.y - this.z * 0.4 - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

class Pickup {
  constructor(x, y, kind) {
    this.x = x;
    this.y = y;
    this.kind = kind; // 'medkit', 'ammo', 'scrap', 'doubleDmg', 'frenzy'
    this.life = 18;
    this.radius = 13;
  }

  draw(ctx, time) {
    const bob = Math.sin(time * 5 + this.x) * 3;
    const alpha = this.life < 3.5 ? (Math.sin(time * 18) > 0 ? 1 : 0.3) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(this.x, this.y + bob);

    const colors = {
      medkit: ['#10b981', '+'],
      ammo: ['#f59e0b', '▮'],
      scrap: ['#eab308', '⚙'],
      doubleDmg: ['#ef4444', '2X'],
      frenzy: ['#38bdf8', '⚡'],
    };
    const [col, sym] = colors[this.kind] || ['#fff', '?'];

    // Glow
    ctx.fillStyle = col;
    ctx.globalAlpha = alpha * 0.25;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sym, 0, 0.5);
    ctx.restore();
  }
}

window.Zombie = Zombie;
window.AutoTurret = AutoTurret;
window.Grenade = Grenade;
window.Pickup = Pickup;
