// Zombies (Walker, Runner, Brute, Exploder, Spitter, Butcher Boss), Turrets, Grenades, Molotovs, Mines, Hazards & Pickups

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
  },
  spitter: {
    name: 'Asit Tüküren',
    hp: 54,
    speed: 88,
    radius: 14,
    damage: 12,
    barricadeDmg: 12,
    attackCd: 1.0,
    scrap: 26,
    score: 220,
    skin: '#7e22ce',
    clothes: '#3b0764',
    eye: '#a3e635',
    ranged: true,
  },
  boss: {
    name: 'KASAP (BOSS)',
    hp: 1150,
    speed: 68,
    radius: 31,
    damage: 34,
    barricadeDmg: 65,
    attackCd: 1.05,
    scrap: 180,
    score: 1500,
    skin: '#4c1d24',
    clothes: '#18181b',
    eye: '#ff2a2a',
    isBoss: true,
  },
  phantom: {
    name: 'Gölge',
    hp: 52,
    speed: 126,
    radius: 14,
    damage: 15,
    barricadeDmg: 14,
    attackCd: 0.72,
    scrap: 24,
    score: 200,
    skin: '#4c1d95',
    clothes: '#1e1b4b',
    eye: '#38bdf8',
    stealth: true,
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
    this.tx = x;
    this.ty = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = cfg.radius;
    this.maxHp = Math.round(cfg.hp * waveScale);
    this.hp = this.maxHp;
    this.speed = cfg.speed * (0.94 + Math.random() * 0.14) * Math.min(1.38, 1 + (waveScale - 1) * 0.22);
    this.damage = Math.round(cfg.damage * (1 + (waveScale - 1) * 0.18));
    this.barricadeDmg = cfg.barricadeDmg;
    this.attackCd = cfg.attackCd;
    this.attackTimer = 0.2 + Math.random() * 0.3;
    this.scrap = cfg.scrap;
    this.score = cfg.score;
    this.skin = cfg.skin;
    this.clothes = cfg.clothes;
    this.eye = cfg.eye;
    this.explodes = !!cfg.explodes;
    this.ranged = !!cfg.ranged;
    this.isBoss = !!cfg.isBoss;
    this.stealth = !!cfg.stealth;
    this.revealed = 0;

    // Status effects (Fire Burn & Tesla Shock Slow)
    this.burnTimer = 0;
    this.burnTick = 0;
    this.burnOwnerId = null;
    this.shockTimer = 0;

    // Special AI timers (Spitter spit, Boss charge/slam)
    this.spitCd = 2.0 + Math.random() * 1.4;
    this.bossSpecialCd = 4.5;
    this.chargeWindup = 0;
    this.chargeTimer = 0;
    this.chargeAngle = 0;

    this.angle = 0;
    this.hitFlash = 0;
    this.lungeAnim = 0;
    this.wobbleSeed = Math.random() * 100;
    this.dead = false;
  }

  takeDamage(dmg, knockX = 0, knockY = 0) {
    this.hp -= dmg;
    this.hitFlash = 0.09;
    const resist = this.isBoss ? 0.1 : (this.type === 'brute' ? 0.32 : 1);
    this.vx += knockX * resist;
    this.vy += knockY * resist;
    if (this.hp <= 0) {
      this.dead = true;
    }
  }

  draw(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.stealth) {
      const vis = (this.revealed > 0 || this.hitFlash > 0) ? 0.92 : (0.24 + Math.sin(time * 6 + this.wobbleSeed) * 0.1);
      ctx.globalAlpha = vis;
    }

    // Boss charge telegraph lane
    if (this.isBoss && this.chargeWindup > 0) {
      ctx.save();
      ctx.rotate(this.chargeAngle);
      const warnGrad = ctx.createLinearGradient(0, 0, 270, 0);
      warnGrad.addColorStop(0, `rgba(239, 68, 68, ${0.5 + Math.sin(time * 24) * 0.25})`);
      warnGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = warnGrad;
      ctx.fillRect(0, -16, 270, 32);
      ctx.restore();
    }

    ctx.rotate(this.angle);

    const gait = Math.sin(time * (this.type === 'runner' ? 14 : 7.5) + this.wobbleSeed);
    const sway = gait * 2.6;
    const lunge = this.lungeAnim > 0 ? Math.sin(this.lungeAnim * Math.PI) * 7 : 0;
    const r = this.radius;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(-2, 4, r * 1.12, r * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boss pulsing crimson rune circle
    if (this.isBoss) {
      const pulse = 0.42 + Math.sin(time * 7) * 0.22;
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(249, 115, 22, ${pulse * 0.7})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, r + 14, time * 2, time * 2 + Math.PI * 1.4); ctx.stroke();
    }

    // Animated shuffling boots/feet
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(gait * 4.5, -r * 0.42, r * 0.34, r * 0.22, 0, 0, Math.PI * 2);
    ctx.ellipse(-gait * 4.5, r * 0.42, r * 0.34, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Reaching clawed arms with forearm sleeves + skin hands
    ctx.strokeStyle = this.hitFlash > 0 ? '#ffffff' : this.clothes;
    ctx.lineWidth = r * 0.42;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.05, -r * 0.74);
    ctx.lineTo(r * 0.65 + lunge * 0.5, -r * 0.58 + sway * 0.3);
    ctx.moveTo(r * 0.05, r * 0.74);
    ctx.lineTo(r * 0.65 + lunge * 0.5, r * 0.58 - sway * 0.3);
    ctx.stroke();

    ctx.strokeStyle = this.hitFlash > 0 ? '#ffffff' : this.skin;
    ctx.lineWidth = r * 0.32;
    ctx.beginPath();
    ctx.moveTo(r * 0.55 + lunge * 0.5, -r * 0.58 + sway * 0.3);
    ctx.lineTo(r * 1.18 + lunge, -r * 0.4 + sway * 0.55);
    ctx.moveTo(r * 0.55 + lunge * 0.5, r * 0.58 - sway * 0.3);
    ctx.lineTo(r * 1.18 + lunge, r * 0.4 - sway * 0.55);
    ctx.stroke();

    // Boss giant steel butcher cleaver with blood edge & gleam
    if (this.isBoss && this.hitFlash <= 0) {
      ctx.fillStyle = '#3f2314';
      ctx.fillRect(r * 0.72 + lunge, r * 0.28, 10, 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(r * 0.92 + lunge, r * 0.16, r * 0.95, 13);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(r * 0.92 + lunge, r * 0.16, r * 0.95, 5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(r * 1.15 + lunge, r * 0.42, r * 0.7, 3.5);
    }

    // Shaded Torso / Shoulders
    ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : this.clothes;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-2, 0, r * 0.82, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Torn shirt bloodstains on chest/back
    if (this.hitFlash <= 0 && !this.isBoss && this.type !== 'brute') {
      ctx.fillStyle = 'rgba(136, 19, 25, 0.58)';
      ctx.beginPath();
      ctx.arc(-3, -r * 0.25, r * 0.32, 0, Math.PI * 2);
      ctx.arc(-5, r * 0.3, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Exploder glowing translucent bio-pustules
    if (this.explodes && this.hitFlash <= 0) {
      const pulse = 0.65 + Math.sin(time * 10 + this.wobbleSeed) * 0.35;
      ctx.fillStyle = `rgba(163, 230, 53, ${pulse})`;
      ctx.beginPath();
      ctx.arc(-4, -r * 0.48, r * 0.38, 0, Math.PI * 2);
      ctx.arc(-6, r * 0.44, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecfccb';
      ctx.beginPath();
      ctx.arc(-3, -r * 0.52, r * 0.14, 0, Math.PI * 2);
      ctx.arc(-5, r * 0.4, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spitter mutated glowing spine & throat sac
    if (this.ranged && this.hitFlash <= 0) {
      const swell = 1 + Math.sin(time * 8 + this.wobbleSeed) * 0.15;
      ctx.fillStyle = '#a3e635';
      ctx.beginPath(); ctx.arc(-6, 0, r * 0.38 * swell, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ecfccb';
      ctx.beginPath(); ctx.arc(-6, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    }

    // Brute / Boss riveted steel armor pauldrons & spikes
    if ((this.type === 'brute' || this.isBoss) && this.hitFlash <= 0) {
      ctx.fillStyle = this.isBoss ? '#7f1d1d' : '#475569';
      ctx.strokeStyle = this.isBoss ? '#fca5a5' : '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-r * 0.52, -r * 1.08, r * 0.84, r * 0.44);
      ctx.strokeRect(-r * 0.52, -r * 1.08, r * 0.84, r * 0.44);
      ctx.fillRect(-r * 0.52, r * 0.64, r * 0.84, r * 0.44);
      ctx.strokeRect(-r * 0.52, r * 0.64, r * 0.84, r * 0.44);
      // Shoulder rivets / spikes
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 0.86, 2.4, 0, Math.PI * 2);
      ctx.arc(-r * 0.1, r * 0.86, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shaded Head with radial volume highlight
    if (this.hitFlash > 0) {
      ctx.fillStyle = '#ffffff';
    } else {
      const hg = ctx.createRadialGradient(r * 0.3, -r * 0.15, 1, r * 0.18, 0, r * 0.66);
      hg.addColorStop(0, this.skin);
      hg.addColorStop(1, '#1e281d');
      ctx.fillStyle = hg;
    }
    ctx.beginPath();
    ctx.arc(r * 0.18, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Brute cracked riot helmet / Boss iron skull crown
    if ((this.type === 'brute' || this.isBoss) && this.hitFlash <= 0) {
      ctx.fillStyle = this.isBoss ? '#27272a' : '#334155';
      ctx.beginPath();
      ctx.arc(r * 0.1, 0, r * 0.64, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fill();
    }

    // Glowing predator eyes with mini halo
    if (this.hitFlash <= 0) {
      if (this.stealth) ctx.globalAlpha = Math.max(ctx.globalAlpha, 0.72);
      ctx.fillStyle = this.eye;
      ctx.beginPath();
      ctx.arc(r * 0.52, -r * 0.22, Math.max(2, r * 0.13), 0, Math.PI * 2);
      ctx.arc(r * 0.52, r * 0.22, Math.max(2, r * 0.13), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r * 0.54, -r * 0.22, Math.max(0.9, r * 0.05), 0, Math.PI * 2);
      ctx.arc(r * 0.54, r * 0.22, Math.max(0.9, r * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Status Effect Visuals (Burning flames & Electric shock arcs)
    if (this.burnTimer > 0) {
      ctx.save();
      const f1 = Math.sin(time * 22 + this.wobbleSeed) * 3;
      ctx.fillStyle = 'rgba(249, 115, 22, 0.82)';
      ctx.beginPath(); ctx.arc(this.x + f1, this.y - r * 0.45, r * 0.46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
      ctx.beginPath(); ctx.arc(this.x - f1 * 0.6, this.y - r * 0.55, r * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (this.shockTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      const a0 = (time * 9 + this.wobbleSeed) % (Math.PI * 2);
      ctx.beginPath(); ctx.arc(this.x, this.y, r + 4, a0, a0 + 2.3); ctx.stroke();
      ctx.restore();
    }

    // Sleek Mini HP bar for damaged non-boss zombies
    if (!this.isBoss && this.hp < this.maxHp && this.hp > 0) {
      const bw = r * 2.1, bh = 4;
      const bx = this.x - bw / 2, by = this.y - r - 11;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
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

    // Shadow + 3 splayed steel tripod legs
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.arc(2, 4, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.stroke();
    }

    // Armored swivel base
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Rotating turret chassis + twin barrels
    ctx.rotate(this.angle);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-9, -8, 19, 16);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.2;
    ctx.strokeRect(-9, -8, 19, 16);
    // Twin gun barrels
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(9, -4.5, 16, 3);
    ctx.fillRect(9, 1.5, 16, 3);
    // Active targeting status LED
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(-2, 0, 2.5, 0, Math.PI * 2); ctx.fill();

    // Crisp red laser beam
    const lg = ctx.createLinearGradient(25, 0, 155, 0);
    lg.addColorStop(0, 'rgba(239, 68, 68, 0.5)');
    lg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(25, 0); ctx.lineTo(155, 0); ctx.stroke();

    if (this.muzzleFlash > 0) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(28, 0, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const ratio = this.ammo / this.maxAmmo;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(this.x - 16, this.y + 19, 32, 4);
    ctx.fillStyle = ratio > 0.3 ? '#38bdf8' : '#ef4444';
    ctx.fillRect(this.x - 16, this.y + 19, 32 * ratio, 4);
  }
}

class Grenade {
  constructor(x, y, tx, ty, isMolotov = false) {
    this.x = x;
    this.y = y;
    this.isMolotov = isMolotov;
    const dx = tx - x;
    const dy = ty - y;
    const dist = Math.min(360, Math.hypot(dx, dy));
    const a = Math.atan2(dy, dx);
    const speed = dist * (isMolotov ? 2.6 : 2.1);
    this.vx = Math.cos(a) * speed;
    this.vy = Math.sin(a) * speed;
    this.fuse = isMolotov ? 0.55 : 1.05;
    this.z = 12;
    this.vz = 140;
    this.radius = 6;
  }

  update(dt, map) {
    this.fuse -= dt;
    const nx = this.x + this.vx * dt;
    const ny = this.y + this.vy * dt;
    if (map.bulletHitsWall(nx, this.y)) {
      if (this.isMolotov) { this.fuse = 0; return; }
      this.vx *= -0.55;
    } else {
      this.x = nx;
    }
    if (map.bulletHitsWall(this.x, ny)) {
      if (this.isMolotov) { this.fuse = 0; return; }
      this.vy *= -0.55;
    } else {
      this.y = ny;
    }

    this.vx *= Math.pow(this.isMolotov ? 0.5 : 0.24, dt);
    this.vy *= Math.pow(this.isMolotov ? 0.5 : 0.24, dt);

    this.vz -= 480 * dt;
    this.z += this.vz * dt;
    if (this.z < 0) {
      this.z = 0;
      this.vz = Math.abs(this.vz) * 0.4;
    }
  }

  draw(ctx, time) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 3, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.isMolotov) {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(this.x, this.y - this.z * 0.4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(this.x, this.y - this.z * 0.4 - 5, 4 + Math.sin(time * 30), 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const blink = Math.sin(time * 24) > 0;
    ctx.strokeStyle = blink ? 'rgba(239, 68, 68, 0.55)' : 'rgba(245, 158, 11, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 130 * (1 - this.fuse / 1.15), 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#365314';
    ctx.beginPath();
    ctx.arc(this.x, this.y - this.z * 0.4, 6, 0, Math.PI * 2);
    ctx.fill();

    if (blink) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(this.x, this.y - this.z * 0.4 - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

class Landmine {
  constructor(x, y, ownerId) {
    this.x = x;
    this.y = y;
    this.ownerId = ownerId;
    this.armTimer = 0.65;
    this.triggerRadius = 46;
  }

  draw(ctx, time) {
    const armed = this.armTimer <= 0;
    const blink = armed && Math.sin(time * 10) > 0.3;
    ctx.save();
    ctx.translate(this.x, this.y);

    if (armed) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, this.triggerRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = blink ? '#ef4444' : (armed ? '#7f1d1d' : '#f59e0b');
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class HazardZone {
  constructor(x, y, kind, radius, life, ownerId = null) {
    this.x = x;
    this.y = y;
    this.kind = kind; // 'fire' (hurts zombies) | 'acid' (hurts players)
    this.radius = radius;
    this.life = life;
    this.maxLife = life;
    this.ownerId = ownerId;
    this.tick = 0;
  }

  draw(ctx, time) {
    const alpha = Math.min(1, this.life / 1.2);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (this.kind === 'fire') {
      const grad = ctx.createRadialGradient(this.x, this.y, 8, this.x, this.y, this.radius);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
      grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.5)');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * (0.95 + Math.sin(time * 16 + this.x) * 0.06), 0, Math.PI * 2);
      ctx.fill();

      // Flickering flame tongues
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + time * 1.5;
        const d = this.radius * (0.25 + ((i * 37) % 50) / 100);
        const fx = this.x + Math.cos(a) * d;
        const fy = this.y + Math.sin(a) * d - Math.abs(Math.sin(time * 14 + i)) * 8;
        ctx.fillStyle = i % 2 === 0 ? '#fb923c' : '#fde047';
        ctx.beginPath();
        ctx.arc(fx, fy, 5 + Math.sin(time * 20 + i) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Toxic Spitter Acid pool
      const grad = ctx.createRadialGradient(this.x, this.y, 4, this.x, this.y, this.radius);
      grad.addColorStop(0, 'rgba(163, 230, 53, 0.62)');
      grad.addColorStop(0.7, 'rgba(101, 163, 13, 0.36)');
      grad.addColorStop(1, 'rgba(63, 98, 18, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(190, 242, 100, 0.55)';
      ctx.lineWidth = 1.5;
      const bR = 4 + ((time * 14 + this.x) % 10);
      ctx.beginPath();
      ctx.arc(this.x + Math.sin(this.x) * 14, this.y + Math.cos(this.y) * 12, bR, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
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

class SupplyCrate {
  constructor(id, x, y) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.dropZ = 220;
    this.life = 45;
    this.radius = 18;
    this.opened = false;
  }

  draw(ctx, time) {
    if (this.opened) return;
    ctx.save();

    // Ground shadow shrinks/darkens as crate lands
    const shadowScale = Math.max(0.45, 1 - this.dropZ / 320);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 4, 20 * shadowScale, 13 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Landing target reticle while falling
    if (this.dropZ > 0) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 24 - (this.dropZ / 220) * 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    const drawY = this.y - this.dropZ * 0.65;

    // Parachute canopy while descending
    if (this.dropZ > 0) {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(this.x - 14, drawY - 12); ctx.lineTo(this.x - 22, drawY - 46);
      ctx.moveTo(this.x + 14, drawY - 12); ctx.lineTo(this.x + 22, drawY - 46);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(this.x, drawY - 46, 24, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(this.x, drawY - 46, 12, Math.PI, 0);
      ctx.fill();
    } else {
      // Landed pulsing amber beacon ring
      const pulse = 0.45 + Math.sin(time * 5.5) * 0.25;
      ctx.strokeStyle = `rgba(251, 191, 36, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 24 + Math.sin(time * 5.5) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Military Supply Crate Body
    ctx.fillStyle = '#4d3b1f';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.fillRect(this.x - 16, drawY - 14, 32, 28);
    ctx.strokeRect(this.x - 16, drawY - 14, 32, 28);

    // Cross reinforcement straps + gold latch
    ctx.fillStyle = '#78350f';
    ctx.fillRect(this.x - 16, drawY - 3, 32, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(this.x - 4, drawY - 5, 8, 10);

    if (this.dropZ <= 0) {
      ctx.font = '800 10.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.strokeText('📦 [E] İKMAL', this.x, this.y - 22);
      ctx.fillStyle = '#fde68a';
      ctx.fillText('📦 [E] İKMAL', this.x, this.y - 22);
    }

    ctx.restore();
  }
}

window.Zombie = Zombie;
window.AutoTurret = AutoTurret;
window.Grenade = Grenade;
window.Landmine = Landmine;
window.HazardZone = HazardZone;
window.SupplyCrate = SupplyCrate;
window.Pickup = Pickup;
