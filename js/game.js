// SIĞINAK: Ölü Gecesi — Core 2D Top-Down Zombie Safehouse Defense Engine
(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // Offscreen lighting canvas (half-res for silky 60fps)
  const lightCanvas = document.createElement('canvas');
  const lightCtx = lightCanvas.getContext('2d');

  // DOM references
  const dom = {
    hud: document.getElementById('hud'),
    vignette: document.getElementById('damage-vignette'),
    hpBar: document.getElementById('hp-bar'),
    hpText: document.getElementById('hp-text'),
    dashBar: document.getElementById('dash-bar'),
    scrapCount: document.getElementById('scrap-count'),
    killCount: document.getElementById('kill-count'),
    scoreCount: document.getElementById('score-count'),
    waveNumber: document.getElementById('wave-number'),
    zombiesLeft: document.getElementById('zombies-left'),
    waveStatusText: document.getElementById('wave-status-text'),
    barricadeSummary: document.getElementById('barricade-summary'),
    activeBuffBadge: document.getElementById('active-buff-badge'),
    activeBuffText: document.getElementById('active-buff-text'),
    waveBanner: document.getElementById('wave-banner'),
    waveBannerTitle: document.getElementById('wave-banner-title'),
    waveBannerSub: document.getElementById('wave-banner-sub'),
    contextPrompt: document.getElementById('context-prompt'),
    contextPromptText: document.getElementById('context-prompt-text'),
    intermissionBar: document.getElementById('intermission-bar'),
    intermissionTimer: document.getElementById('intermission-timer'),
    weaponHotbar: document.getElementById('weapon-hotbar'),
    activeWeaponName: document.getElementById('active-weapon-name'),
    ammoMag: document.getElementById('ammo-mag'),
    ammoReserve: document.getElementById('ammo-reserve'),
    ammoReadout: document.querySelector('.ammo-readout'),
    reloadHint: document.getElementById('reload-hint'),
    grenadeCount: document.getElementById('grenade-count'),
    turretCount: document.getElementById('turret-count'),
    slotGrenade: document.getElementById('slot-grenade'),
    slotTurret: document.getElementById('slot-turret'),
    cdMelee: document.getElementById('cd-melee'),
    startScreen: document.getElementById('start-screen'),
    startHighscore: document.getElementById('start-highscore'),
    shopScreen: document.getElementById('shop-screen'),
    shopScrapCount: document.getElementById('shop-scrap-count'),
    shopWeapons: document.getElementById('shop-weapons'),
    shopSupplies: document.getElementById('shop-supplies'),
    shopUpgrades: document.getElementById('shop-upgrades'),
    pauseScreen: document.getElementById('pause-screen'),
    gameoverScreen: document.getElementById('gameover-screen'),
    goWave: document.getElementById('go-wave'),
    goKills: document.getElementById('go-kills'),
    goScore: document.getElementById('go-score'),
    goBest: document.getElementById('go-best'),
    btnStart: document.getElementById('btn-start'),
    btnRestart: document.getElementById('btn-restart'),
    btnRestartPause: document.getElementById('btn-restart-pause'),
    btnResume: document.getElementById('btn-resume'),
    btnPause: document.getElementById('btn-pause'),
    btnPauseShop: document.getElementById('btn-pause-shop'),
    btnShop: document.getElementById('btn-shop'),
    btnCloseShop: document.getElementById('btn-close-shop'),
    btnOpenShopInter: document.getElementById('btn-open-shop-inter'),
    btnSkipWave: document.getElementById('btn-skip-wave'),
    btnMute: document.getElementById('btn-mute'),
  };

  // Rain streaks (exterior ambiance)
  const rainDrops = Array.from({ length: 110 }, () => ({
    x: Math.random() * 1680,
    y: Math.random() * 1160,
    len: 12 + Math.random() * 16,
    speed: 480 + Math.random() * 240,
  }));

  // Game State
  const map = new window.SafehouseMap();
  let state = 'menu'; // 'menu', 'playing', 'shop', 'paused', 'gameover'
  let gameTime = 0;
  let lastFrame = performance.now();

  let camera = { x: 840, y: 580, shake: 0, shakeX: 0, shakeY: 0 };
  let mouse = { screenX: 0, screenY: 0, worldX: 840, worldY: 580, down: false };
  const keys = {};

  let player = null;
  let zombies = [];
  let bullets = [];
  let particles = [];
  let shells = [];
  let floatTexts = [];
  let shockwaves = [];
  let slashArcs = [];
  let grenades = [];
  let turrets = [];
  let pickups = [];
  let dynamicLights = [];

  let wave = 1;
  let score = 0;
  let kills = 0;
  let scrap = 60;
  let spawnQueue = [];
  let spawnTimer = 0;
  let intermission = false;
  let intermissionTimer = 0;
  let flowTimer = 0;
  let bannerTimer = 0;
  let hurtFlashTimer = 0;
  let repairCooldown = 0;
  let crosshairSpread = 0;

  let upgrades = {};
  let highScore = { score: 0, wave: 0 };

  function loadHighScore() {
    try {
      const saved = JSON.parse(localStorage.getItem('siginak_highscore') || 'null');
      if (saved && typeof saved.score === 'number') highScore = saved;
    } catch (_) {}
    dom.startHighscore.textContent = `En Yüksek Skor: ${highScore.score} (Dalga ${highScore.wave})`;
  }

  function saveHighScore() {
    if (score > highScore.score) {
      highScore = { score, wave };
      try {
        localStorage.setItem('siginak_highscore', JSON.stringify(highScore));
      } catch (_) {}
    }
    dom.startHighscore.textContent = `En Yüksek Skor: ${highScore.score} (Dalga ${highScore.wave})`;
  }

  function createPlayer() {
    const weaponState = {};
    for (const id of window.WEAPON_ORDER) {
      const w = window.WEAPONS_DATA[id];
      weaponState[id] = {
        unlocked: id === 'pistol',
        mag: w.magSize,
        reserve: w.reserveMax === Infinity ? Infinity : Math.round(w.reserveMax * 0.65),
      };
    }

    return {
      x: 880,
      y: 620,
      vx: 0,
      vy: 0,
      radius: 15,
      angle: 0,
      hp: 100,
      maxHp: 100,
      invuln: 0,
      // Dash
      dashTimer: 0,
      dashCd: 0,
      dashMaxCd: 2.1,
      dashDirX: 0,
      dashDirY: 0,
      dashGhosts: [],
      // Combat
      weaponId: 'pistol',
      weapons: weaponState,
      fireCd: 0,
      reloading: false,
      reloadTimer: 0,
      reloadTotal: 1,
      muzzleFlash: 0,
      meleeCd: 0,
      meleeMaxCd: 0.55,
      grenades: 2,
      turretKits: 0,
      // Buffs
      doubleDmgTimer: 0,
      frenzyTimer: 0,
      walkCycle: 0,
    };
  }

  function resetGame() {
    upgrades = { damage: 0, reload: 0, maxHp: 0, speed: 0, barricade: 0 };
    map.clearDecals();
    map.resetBarricades(0);
    player = createPlayer();
    zombies = [];
    bullets = [];
    particles = [];
    shells = [];
    floatTexts = [];
    shockwaves = [];
    slashArcs = [];
    grenades = [];
    turrets = [];
    pickups = [];
    dynamicLights = [];

    wave = 1;
    score = 0;
    kills = 0;
    scrap = 65;
    intermission = false;
    intermissionTimer = 0;
    flowTimer = 0;
    hurtFlashTimer = 0;
    repairCooldown = 0;
    camera.x = player.x;
    camera.y = player.y;
    camera.shake = 0;

    map.updateFlowField(player.x, player.y);
    buildWeaponHotbar();
    startWave(1);
    updateHUD();
  }

  function startWave(num) {
    wave = num;
    intermission = false;
    dom.intermissionBar.classList.add('hidden');

    const totalCount = 9 + num * 4 + Math.floor(num * num * 0.35);
    spawnQueue = [];
    for (let i = 0; i < totalCount; i++) {
      const r = Math.random();
      if (num >= 4 && r < Math.min(0.16, 0.06 + (num - 4) * 0.02)) {
        spawnQueue.push('brute');
      } else if (num >= 3 && r < 0.27) {
        spawnQueue.push('exploder');
      } else if (num >= 2 && r < 0.52) {
        spawnQueue.push('runner');
      } else {
        spawnQueue.push('walker');
      }
    }
    // Guarantee at least 1 Brute every wave from wave 4+
    if (num >= 4 && !spawnQueue.includes('brute')) {
      spawnQueue[Math.floor(spawnQueue.length / 2)] = 'brute';
    }

    spawnTimer = num === 1 ? 1.5 : 0.7;
    const subtitles = [
      'Pencereleri ve kapıları koru!',
      'Koşucu zombiler yaklaşıyor!',
      'Dikkat! Patlayıcı zombiler ortaya çıktı!',
      'Zırhlı Devler barikatları parçalıyor!',
      'Hayatta kal — tezgahı kullanmayı unutma!',
    ];
    showBanner(`DALGA ${num}`, subtitles[Math.min(num - 1, subtitles.length - 1)]);
    window.SFX.waveStart();
  }

  function showBanner(title, sub) {
    dom.waveBannerTitle.textContent = title;
    dom.waveBannerSub.textContent = sub;
    dom.waveBanner.classList.remove('hidden');
    bannerTimer = 2.6;
  }

  function spawnZombieFromQueue() {
    if (spawnQueue.length === 0) return;
    const type = spawnQueue.pop();
    const edge = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    if (edge === 0) { // North
      x = 180 + Math.random() * (map.width - 360);
      y = 40 + Math.random() * 50;
    } else if (edge === 1) { // South
      x = 180 + Math.random() * (map.width - 360);
      y = map.height - 40 - Math.random() * 50;
    } else if (edge === 2) { // West
      x = 40 + Math.random() * 50;
      y = 140 + Math.random() * (map.height - 280);
    } else { // East
      x = map.width - 40 - Math.random() * 50;
      y = 140 + Math.random() * (map.height - 280);
    }
    const waveScale = 1 + (wave - 1) * 0.14;
    zombies.push(new window.Zombie(type, x, y, waveScale));
  }

  // Helpers
  function addShake(amount) {
    camera.shake = Math.min(22, camera.shake + amount);
  }

  function addFloatText(x, y, text, color = '#fff', size = 14) {
    floatTexts.push({ x, y, vy: -46, text, color, size, life: 0.78, maxLife: 0.78 });
  }

  function spawnParticles(x, y, count, color, speedMin, speedMax, sizeMin, sizeMax, life = 0.45) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color,
        life: life * (0.65 + Math.random() * 0.55),
        maxLife: life,
      });
    }
  }

  function spawnDirectionalSparks(x, y, angle, spread, count, color, speed = 220) {
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const sp = speed * (0.45 + Math.random() * 0.85);
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 2 + Math.random() * 3,
        color,
        life: 0.25 + Math.random() * 0.25,
        maxLife: 0.5,
      });
    }
  }

  function spawnShell(x, y, angle, color) {
    const ejectAngle = angle + Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    const sp = 75 + Math.random() * 65;
    shells.push({
      x, y,
      vx: Math.cos(ejectAngle) * sp,
      vy: Math.sin(ejectAngle) * sp,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 18,
      color,
      life: 2.2,
    });
  }

  // Player Actions
  function switchWeapon(id) {
    if (!player || !player.weapons[id] || !player.weapons[id].unlocked) return;
    if (player.weaponId === id) return;
    player.weaponId = id;
    player.reloading = false;
    player.reloadTimer = 0;
    player.fireCd = 0.1;
    buildWeaponHotbar();
    updateHUD();
  }

  function startReload() {
    const wDef = window.WEAPONS_DATA[player.weaponId];
    const wState = player.weapons[player.weaponId];
    if (player.reloading) return;
    if (wState.mag >= wDef.magSize) return;
    if (wState.reserve <= 0) {
      window.SFX.emptyClick();
      addFloatText(player.x, player.y - 24, 'MERMİ YOK!', '#ef4444', 13);
      return;
    }
    const speedMult = 1 + upgrades.reload * 0.16;
    player.reloading = true;
    player.reloadTotal = wDef.reloadTime / speedMult;
    player.reloadTimer = player.reloadTotal;
    window.SFX.reload();
  }

  function finishReload() {
    const wDef = window.WEAPONS_DATA[player.weaponId];
    const wState = player.weapons[player.weaponId];
    const needed = wDef.magSize - wState.mag;
    if (wState.reserve === Infinity) {
      wState.mag = wDef.magSize;
    } else {
      const taken = Math.min(needed, wState.reserve);
      wState.mag += taken;
      wState.reserve -= taken;
    }
    player.reloading = false;
  }

  function fireWeapon() {
    const wDef = window.WEAPONS_DATA[player.weaponId];
    const wState = player.weapons[player.weaponId];
    if (player.reloading || player.fireCd > 0) return;

    if (wState.mag <= 0) {
      if (wState.reserve > 0) {
        startReload();
      } else {
        player.fireCd = 0.25;
        window.SFX.emptyClick();
        addFloatText(player.x, player.y - 24, 'MERMİ BİTTİ [B]', '#fca5a5', 13);
      }
      return;
    }

    wState.mag--;
    const frenzyMult = player.frenzyTimer > 0 ? 0.62 : 1;
    player.fireCd = wDef.fireRate * frenzyMult;
    player.muzzleFlash = 0.065;
    crosshairSpread = Math.min(22, crosshairSpread + wDef.shake * 1.8);
    addShake(wDef.shake);
    window.SFX.shoot(wDef.id);

    const muzzleX = player.x + Math.cos(player.angle) * (wDef.barrelLen + 4);
    const muzzleY = player.y + Math.sin(player.angle) * (wDef.barrelLen + 4);

    dynamicLights.push({
      x: muzzleX, y: muzzleY,
      radius: 140 + wDef.muzzleSize * 3,
      color: 'rgba(255, 224, 130, 0.72)',
      life: 0.06, maxLife: 0.06,
    });

    spawnShell(player.x + Math.cos(player.angle) * 8, player.y + Math.sin(player.angle) * 8, player.angle, wDef.shellColor);
    spawnDirectionalSparks(muzzleX, muzzleY, player.angle, 0.55, wDef.pellets > 1 ? 8 : 4, '#fde047', 190);

    const dmgMult = (1 + upgrades.damage * 0.18) * (player.doubleDmgTimer > 0 ? 2 : 1);

    for (let i = 0; i < wDef.pellets; i++) {
      const spread = (Math.random() - 0.5) * wDef.spread;
      const a = player.angle + spread;
      const isCrit = Math.random() < wDef.critChance;
      const dmg = Math.round(wDef.damage * dmgMult * (isCrit ? 1.75 : 1));
      bullets.push({
        x: muzzleX,
        y: muzzleY,
        prevX: muzzleX,
        prevY: muzzleY,
        vx: Math.cos(a) * wDef.bulletSpeed,
        vy: Math.sin(a) * wDef.bulletSpeed,
        damage: dmg,
        isCrit,
        pierce: wDef.pierce,
        knockback: wDef.knockback,
        hitIds: new Set(),
        life: 0.9,
        fromTurret: false,
        color: wDef.id === 'sniper' ? '#38bdf8' : '#fef08a',
        width: wDef.id === 'sniper' ? 3.5 : 2.3,
      });
    }

    if (wState.mag === 0 && wState.reserve > 0) {
      startReload();
    }
  }

  function doMelee() {
    if (player.meleeCd > 0) return;
    player.meleeCd = player.meleeMaxCd;
    window.SFX.melee();
    addShake(2.6);

    slashArcs.push({
      x: player.x,
      y: player.y,
      angle: player.angle,
      radius: 68,
      life: 0.16,
      maxLife: 0.16,
    });

    const meleeDmg = Math.round(40 * (1 + upgrades.damage * 0.18) * (player.doubleDmgTimer > 0 ? 2 : 1));
    let hitAny = false;
    for (const z of zombies) {
      if (z.dead) continue;
      const dx = z.x - player.x;
      const dy = z.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 78 + z.radius) continue;
      const angToZ = Math.atan2(dy, dx);
      let diff = angToZ - player.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 1.2) {
        hitAny = true;
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        z.takeDamage(meleeDmg, nx * 390, ny * 390);
        spawnDirectionalSparks(z.x, z.y, angToZ, 0.9, 6, '#dc2626', 180);
        addFloatText(z.x, z.y - z.radius - 6, `${meleeDmg}`, '#fde68a', 14);
        if (z.dead) handleZombieDeath(z);
      }
    }
    if (hitAny) window.SFX.hit(false);
  }

  function doDash() {
    if (player.dashCd > 0 || player.dashTimer > 0) return;
    let dx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
    let dy = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.angle);
      dy = Math.sin(player.angle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }
    player.dashDirX = dx;
    player.dashDirY = dy;
    player.dashTimer = 0.16;
    player.invuln = Math.max(player.invuln, 0.24);
    player.dashMaxCd = Math.max(1.0, 2.1 - upgrades.speed * 0.25);
    player.dashCd = player.dashMaxCd;
    window.SFX.dash();
    spawnParticles(player.x, player.y, 10, '#38bdf8', 40, 140, 2, 4, 0.3);
  }

  function throwGrenade() {
    if (player.grenades <= 0) {
      addFloatText(player.x, player.y - 24, 'BOMBA YOK!', '#fca5a5', 13);
      return;
    }
    player.grenades--;
    grenades.push(new window.Grenade(player.x, player.y, mouse.worldX, mouse.worldY));
    updateHUD();
  }

  function deployTurret() {
    if (player.turretKits <= 0) {
      addFloatText(player.x, player.y - 24, 'TARET YOK! [B]', '#fca5a5', 13);
      return;
    }
    if (turrets.length >= 3) {
      addFloatText(player.x, player.y - 24, 'MAKS 3 TARET!', '#fbbf24', 13);
      return;
    }
    const tx = player.x + Math.cos(player.angle) * 26;
    const ty = player.y + Math.sin(player.angle) * 26;
    if (map.bulletHitsWall(tx, ty)) {
      addFloatText(player.x, player.y - 24, 'BURAYA KURULAMAZ', '#fca5a5', 12);
      return;
    }
    player.turretKits--;
    turrets.push(new window.AutoTurret(tx, ty));
    window.SFX.repair();
    addFloatText(tx, ty - 22, 'TARET KURULDU!', '#38bdf8', 13);
    updateHUD();
  }

  function triggerExplosion(x, y, radius, damage, color = '#f97316', hurtPlayer = false) {
    window.SFX.explosion();
    addShake(14);
    map.addScorchDecal(x, y, radius * 0.62);
    shockwaves.push({ x, y, radius: 12, maxRadius: radius, color, life: 0.35, maxLife: 0.35 });
    dynamicLights.push({
      x, y, radius: radius * 2.2,
      color: color === '#84cc16' ? 'rgba(163, 230, 53, 0.85)' : 'rgba(255, 160, 60, 0.9)',
      life: 0.25, maxLife: 0.25,
    });
    spawnParticles(x, y, 28, color, 80, 320, 3, 7, 0.55);
    spawnParticles(x, y, 16, '#fef08a', 60, 220, 2, 5, 0.38);

    for (const z of zombies) {
      if (z.dead) continue;
      const dx = z.x - x;
      const dy = z.y - y;
      const d = Math.hypot(dx, dy);
      if (d <= radius + z.radius) {
        const falloff = 1 - (d / (radius + z.radius)) * 0.45;
        const dmg = Math.round(damage * falloff);
        const nx = dx / (d || 1);
        const ny = dy / (d || 1);
        z.takeDamage(dmg, nx * 420, ny * 420);
        addFloatText(z.x, z.y - 18, `${dmg}`, '#fb923c', 16);
        if (z.dead) handleZombieDeath(z);
      }
    }

    if (hurtPlayer && player.invuln <= 0) {
      const pd = Math.hypot(player.x - x, player.y - y);
      if (pd < radius * 0.78) {
        damagePlayer(Math.round(22 * (1 - pd / (radius * 0.9))));
      }
    }
  }

  function handleZombieDeath(z) {
    kills++;
    scrap += z.scrap;
    score += z.score;
    window.SFX.zombieDie(z.type === 'brute');
    map.addBloodDecal(z.x, z.y, z.radius * 1.25, z.explodes ? 'rgba(101, 163, 13, 0.58)' : 'rgba(130, 18, 22, 0.58)');
    spawnParticles(z.x, z.y, z.type === 'brute' ? 20 : 12, z.explodes ? '#84cc16' : '#b91c1c', 50, 200, 2.5, 5.5, 0.5);
    addFloatText(z.x, z.y - 24, `+${z.scrap} ⚙`, '#fbbf24', 12);

    if (z.explodes) {
      triggerExplosion(z.x, z.y, 115, 110, '#84cc16', true);
    }

    // Chance to drop a useful pickup
    const dropRoll = Math.random();
    if (dropRoll < (z.type === 'brute' ? 0.55 : 0.14)) {
      const kinds = ['medkit', 'ammo', 'scrap', 'doubleDmg', 'frenzy'];
      const weights = [0.28, 0.30, 0.20, 0.11, 0.11];
      let acc = 0;
      const pickRoll = Math.random();
      let chosen = 'scrap';
      for (let i = 0; i < kinds.length; i++) {
        acc += weights[i];
        if (pickRoll <= acc) { chosen = kinds[i]; break; }
      }
      pickups.push(new window.Pickup(z.x, z.y, chosen));
    }
  }

  function damagePlayer(amount) {
    if (amount <= 0 || player.invuln > 0 || state !== 'playing') return;
    player.hp = Math.max(0, player.hp - amount);
    player.invuln = 0.45;
    hurtFlashTimer = 0.25;
    addShake(7.5);
    window.SFX.playerHurt();
    spawnParticles(player.x, player.y, 10, '#ef4444', 60, 170, 2, 4.5, 0.35);
    addFloatText(player.x, player.y - 24, `-${amount}`, '#ef4444', 16);

    if (player.hp <= 0) {
      triggerGameOver();
    }
  }

  function triggerGameOver() {
    state = 'gameover';
    mouse.down = false;
    saveHighScore();
    dom.goWave.textContent = wave;
    dom.goKills.textContent = kills;
    dom.goScore.textContent = score;
    dom.goBest.textContent = highScore.score;
    dom.gameoverScreen.classList.remove('hidden');
    dom.contextPrompt.classList.add('hidden');
    dom.intermissionBar.classList.add('hidden');
  }

  // Find nearest damaged entry or workbench for contextual [E] prompt
  function getNearestInteractable() {
    let bestEntry = null;
    let bestDist = 96;
    for (const e of map.entries) {
      const d = Math.hypot(player.x - e.cx, player.y - e.cy);
      if (d < bestDist && e.planks < e.maxPlanks) {
        bestDist = d;
        bestEntry = e;
      }
    }
    if (bestEntry) return { type: 'barricade', target: bestEntry };

    const wb = map.workbench;
    const wbd = Math.hypot(player.x - (wb.x + wb.w / 2), player.y - (wb.y + wb.h / 2));
    if (wbd < 92) return { type: 'workbench', target: wb };

    return null;
  }

  function repairEntry(entry) {
    if (entry.planks >= entry.maxPlanks) return;
    entry.planks++;
    entry.currentPlankHp = entry.hpPerPlank;
    scrap += 10;
    score += 25;
    window.SFX.repair();
    spawnParticles(entry.cx, entry.cy, 8, '#d97706', 40, 140, 2, 4, 0.32);
    addFloatText(entry.cx, entry.cy - 18, '+1 KALAS (+10 ⚙)', '#fbbf24', 12);
    map.updateFlowField(player.x, player.y);
  }

  // Main Simulation Step
  function update(dt) {
    gameTime += dt;

    // Update rain streaks continuously (even on menu for atmosphere)
    for (const r of rainDrops) {
      r.x -= r.speed * 0.22 * dt;
      r.y += r.speed * dt;
      if (r.y > map.height) { r.y = -20; r.x = Math.random() * map.width; }
      if (r.x < 0) r.x += map.width;
    }

    if (state !== 'playing') return;

    // Banner countdown
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) dom.waveBanner.classList.add('hidden');
    }

    // Vignette flash
    if (hurtFlashTimer > 0) {
      hurtFlashTimer -= dt;
      dom.vignette.classList.add('hurt');
    } else {
      dom.vignette.classList.remove('hurt');
    }
    dom.vignette.classList.toggle('low-hp', player.hp <= player.maxHp * 0.3);

    // Player timers
    if (player.invuln > 0) player.invuln -= dt;
    if (player.fireCd > 0) player.fireCd -= dt;
    if (player.meleeCd > 0) player.meleeCd -= dt;
    if (player.dashCd > 0) player.dashCd -= dt;
    if (player.muzzleFlash > 0) player.muzzleFlash -= dt;
    if (player.doubleDmgTimer > 0) player.doubleDmgTimer -= dt;
    if (player.frenzyTimer > 0) player.frenzyTimer -= dt;
    if (repairCooldown > 0) repairCooldown -= dt;
    crosshairSpread = Math.max(0, crosshairSpread - 42 * dt);

    // Reload progress
    if (player.reloading) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) finishReload();
    }

    // Movement & Dash
    const moveSpeed = 235 * (1 + upgrades.speed * 0.11) * (player.frenzyTimer > 0 ? 1.18 : 1);
    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      player.x += player.dashDirX * 670 * dt;
      player.y += player.dashDirY * 670 * dt;
      player.dashGhosts.push({ x: player.x, y: player.y, angle: player.angle, life: 0.18 });
    } else {
      let mx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
      let my = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
        player.x += mx * moveSpeed * dt;
        player.y += my * moveSpeed * dt;
        player.walkCycle += dt * 11;
      }
    }

    map.resolveCircleCollision(player, true);

    // Update ghost trail
    for (let i = player.dashGhosts.length - 1; i >= 0; i--) {
      player.dashGhosts[i].life -= dt;
      if (player.dashGhosts[i].life <= 0) player.dashGhosts.splice(i, 1);
    }

    // Update world mouse & aim angle
    const viewW = canvas.width;
    const viewH = canvas.height;
    mouse.worldX = mouse.screenX - viewW / 2 + camera.x;
    mouse.worldY = mouse.screenY - viewH / 2 + camera.y;
    player.angle = Math.atan2(mouse.worldY - player.y, mouse.worldX - player.x);

    // Firing while mouse held
    if (mouse.down) {
      fireWeapon();
    }

    // Hold E to continuously repair nearby barricade
    const interact = getNearestInteractable();
    if (interact) {
      dom.contextPrompt.classList.remove('hidden');
      if (interact.type === 'barricade') {
        const e = interact.target;
        dom.contextPromptText.textContent = `${e.name} Onar (${e.planks}/${e.maxPlanks}) [+10 Hurda]`;
        if (keys['KeyE'] && repairCooldown <= 0) {
          repairEntry(e);
          repairCooldown = 0.42;
        }
      } else {
        dom.contextPromptText.textContent = 'Tezgahı Aç (Silah & Geliştirme)';
      }
    } else {
      dom.contextPrompt.classList.add('hidden');
    }

    // Update flow field periodically
    flowTimer -= dt;
    if (flowTimer <= 0) {
      map.updateFlowField(player.x, player.y);
      flowTimer = 0.35;
    }

    // Wave spawning & intermission
    if (!intermission) {
      if (spawnQueue.length > 0) {
        spawnTimer -= dt;
        const maxActive = Math.min(36, 12 + wave * 3);
        if (spawnTimer <= 0 && zombies.length < maxActive) {
          spawnZombieFromQueue();
          spawnTimer = Math.max(0.32, 1.25 - wave * 0.085);
        }
      } else if (zombies.length === 0) {
        // Wave Cleared!
        intermission = true;
        intermissionTimer = 8.5;
        const waveBonus = 30 + wave * 15;
        scrap += waveBonus;
        score += 200 * wave;
        window.SFX.waveClear();
        showBanner(`DALGA ${wave} TEMİZLENDİ!`, `+${waveBonus} Hurda Bonusu — Tezgaha uğra [B]`);
        dom.intermissionBar.classList.remove('hidden');
      }
    } else {
      intermissionTimer -= dt;
      dom.intermissionTimer.textContent = Math.max(1, Math.ceil(intermissionTimer));
      if (intermissionTimer <= 0) {
        startWave(wave + 1);
      }
    }

    // Update entry flashes
    for (const e of map.entries) {
      if (e.attackFlash > 0) e.attackFlash = Math.max(0, e.attackFlash - dt * 2.5);
    }

    // Update Turrets
    for (let i = turrets.length - 1; i >= 0; i--) {
      const t = turrets[i];
      if (t.fireCd > 0) t.fireCd -= dt;
      if (t.muzzleFlash > 0) t.muzzleFlash -= dt;

      let bestZ = null;
      let bestD = t.range;
      for (const z of zombies) {
        if (z.dead) continue;
        const d = Math.hypot(z.x - t.x, z.y - t.y);
        if (d < bestD && map.hasLineOfSight(t.x, t.y, z.x, z.y)) {
          bestD = d;
          bestZ = z;
        }
      }
      if (bestZ) {
        t.angle = Math.atan2(bestZ.y - t.y, bestZ.x - t.x);
        if (t.fireCd <= 0 && t.ammo > 0) {
          t.fireCd = 0.22;
          t.ammo--;
          t.muzzleFlash = 0.05;
          window.SFX.shoot('turret');
          const mx = t.x + Math.cos(t.angle) * 24;
          const my = t.y + Math.sin(t.angle) * 24;
          bullets.push({
            x: mx, y: my, prevX: mx, prevY: my,
            vx: Math.cos(t.angle) * 950,
            vy: Math.sin(t.angle) * 950,
            damage: Math.round(20 * (1 + upgrades.damage * 0.14)),
            isCrit: false,
            pierce: 1,
            knockback: 85,
            hitIds: new Set(),
            life: 0.55,
            fromTurret: true,
            color: '#38bdf8',
            width: 2,
          });
        }
      }
      if (t.ammo <= 0) {
        spawnParticles(t.x, t.y, 12, '#94a3b8', 30, 120, 2, 4, 0.45);
        addFloatText(t.x, t.y - 16, 'TARET BİTTİ', '#94a3b8', 11);
        turrets.splice(i, 1);
      }
    }

    // Update Grenades
    for (let i = grenades.length - 1; i >= 0; i--) {
      const g = grenades[i];
      g.update(dt, map);
      if (g.fuse <= 0) {
        triggerExplosion(g.x, g.y, 145, 210 * (1 + upgrades.damage * 0.15), '#f97316', false);
        grenades.splice(i, 1);
      }
    }

    // Update Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.prevX = b.x;
      b.prevY = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.life <= 0 || map.bulletHitsWall(b.x, b.y)) {
        if (b.life > 0) {
          spawnDirectionalSparks(b.prevX, b.prevY, Math.atan2(-b.vy, -b.vx), 1.3, 5, '#cbd5e1', 120);
        }
        bullets.splice(i, 1);
        continue;
      }

      // Check zombie collisions along segment
      let removed = false;
      for (const z of zombies) {
        if (z.dead || b.hitIds.has(z)) continue;
        // Point-to-segment distance for reliable high-speed hit detection
        const sx = b.x - b.prevX;
        const sy = b.y - b.prevY;
        const segLenSq = sx * sx + sy * sy || 1;
        const t = Math.max(0, Math.min(1, ((z.x - b.prevX) * sx + (z.y - b.prevY) * sy) / segLenSq));
        const cx = b.prevX + sx * t;
        const cy = b.prevY + sy * t;
        const distSq = (z.x - cx) ** 2 + (z.y - cy) ** 2;

        if (distSq <= (z.radius + 4) ** 2) {
          b.hitIds.add(z);
          const blen = Math.hypot(b.vx, b.vy) || 1;
          z.takeDamage(b.damage, (b.vx / blen) * b.knockback, (b.vy / blen) * b.knockback);
          window.SFX.hit(b.isCrit);
          spawnDirectionalSparks(cx, cy, Math.atan2(b.vy, b.vx), 0.7, b.isCrit ? 9 : 5, z.explodes ? '#84cc16' : '#dc2626', 180);
          addFloatText(z.x, z.y - z.radius - 6, b.isCrit ? `${b.damage}!` : `${b.damage}`, b.isCrit ? '#fde047' : '#ffffff', b.isCrit ? 16 : 13);

          if (z.dead) handleZombieDeath(z);

          b.pierce--;
          if (b.pierce <= 0) {
            bullets.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
      if (removed) continue;
    }

    // Update Zombies
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      if (z.dead) {
        zombies.splice(i, 1);
        continue;
      }

      if (z.hitFlash > 0) z.hitFlash -= dt;
      if (z.lungeAnim > 0) z.lungeAnim = Math.max(0, z.lungeAnim - dt * 4.5);
      if (z.attackTimer > 0) z.attackTimer -= dt;

      // Apply knockback decay
      z.x += z.vx * dt;
      z.y += z.vy * dt;
      z.vx *= Math.pow(0.015, dt);
      z.vy *= Math.pow(0.015, dt);

      // Check if touching/near an intact barricade to tear it down
      let attackingBarricade = null;
      for (const e of map.entries) {
        if (e.planks <= 0) continue;
        const closestX = Math.max(e.x, Math.min(z.x, e.x + e.w));
        const closestY = Math.max(e.y, Math.min(z.y, e.y + e.h));
        const d = Math.hypot(z.x - closestX, z.y - closestY);
        if (d <= z.radius + 14) {
          attackingBarricade = e;
          break;
        }
      }

      const distToPlayer = Math.hypot(player.x - z.x, player.y - z.y);

      if (attackingBarricade && distToPlayer > z.radius + player.radius + 18) {
        // Face & attack barricade
        z.angle = Math.atan2(attackingBarricade.cy - z.y, attackingBarricade.cx - z.x);
        if (z.attackTimer <= 0) {
          z.attackTimer = z.attackCd;
          z.lungeAnim = 1;
          attackingBarricade.currentPlankHp -= z.barricadeDmg;
          attackingBarricade.attackFlash = 0.85;
          window.SFX.woodCrack();
          spawnParticles(attackingBarricade.cx, attackingBarricade.cy, 7, '#a16207', 50, 160, 2, 4.5, 0.4);
          if (attackingBarricade.currentPlankHp <= 0) {
            attackingBarricade.planks--;
            attackingBarricade.currentPlankHp = attackingBarricade.hpPerPlank;
            spawnParticles(attackingBarricade.cx, attackingBarricade.cy, 14, '#78350f', 70, 200, 3, 6, 0.55);
            if (attackingBarricade.planks <= 0) {
              addFloatText(attackingBarricade.cx, attackingBarricade.cy - 18, 'BARİKAT KIRILDI!', '#ef4444', 14);
              addShake(4.5);
              map.updateFlowField(player.x, player.y);
            }
          }
        }
      } else {
        // Move via flow field (or direct pursuit when close with clear LOS)
        let dirX = 0, dirY = 0;
        if (distToPlayer < 140 && map.hasLineOfSight(z.x, z.y, player.x, player.y)) {
          dirX = (player.x - z.x) / (distToPlayer || 1);
          dirY = (player.y - z.y) / (distToPlayer || 1);
        } else {
          const flow = map.sampleFlow(z.x, z.y);
          if (flow.x !== 0 || flow.y !== 0) {
            dirX = flow.x;
            dirY = flow.y;
          } else {
            dirX = (player.x - z.x) / (distToPlayer || 1);
            dirY = (player.y - z.y) / (distToPlayer || 1);
          }
        }

        // Slow slightly while climbing through broken windows
        let climbMult = 1;
        for (const e of map.entries) {
          if (e.type === 'window' && e.planks === 0 &&
              z.x > e.x - 10 && z.x < e.x + e.w + 10 &&
              z.y > e.y - 10 && z.y < e.y + e.h + 10) {
            climbMult = 0.58;
            break;
          }
        }

        z.x += dirX * z.speed * climbMult * dt;
        z.y += dirY * z.speed * climbMult * dt;
        z.angle = Math.atan2(dirY, dirX);
      }

      // Soft separation between zombies so hordes look natural
      for (let j = i - 1; j >= 0; j--) {
        const other = zombies[j];
        if (other.dead) continue;
        const dx = z.x - other.x;
        const dy = z.y - other.y;
        const minDist = z.radius + other.radius - 2;
        const dSq = dx * dx + dy * dy;
        if (dSq > 0.01 && dSq < minDist * minDist) {
          const d = Math.sqrt(dSq);
          const push = (minDist - d) * 0.45;
          const nx = dx / d;
          const ny = dy / d;
          z.x += nx * push;
          z.y += ny * push;
          other.x -= nx * push;
          other.y -= ny * push;
        }
      }

      map.resolveCircleCollision(z, false);

      // Melee bite player
      const finalDist = Math.hypot(player.x - z.x, player.y - z.y);
      if (finalDist < player.radius + z.radius + 5 && z.attackTimer <= 0) {
        z.attackTimer = z.attackCd;
        z.lungeAnim = 1;
        damagePlayer(z.damage);
      }
    }

    // Update Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.life -= dt;
      if (p.life <= 0) {
        pickups.splice(i, 1);
        continue;
      }
      if (Math.hypot(player.x - p.x, player.y - p.y) < player.radius + p.radius + 10) {
        window.SFX.pickup();
        if (p.kind === 'medkit') {
          const heal = Math.min(player.maxHp - player.hp, 30);
          player.hp += heal;
          addFloatText(p.x, p.y - 16, `+${heal || 30} CAN`, '#34d399', 14);
        } else if (p.kind === 'ammo') {
          for (const id of window.WEAPON_ORDER) {
            const wDef = window.WEAPONS_DATA[id];
            const ws = player.weapons[id];
            if (ws.unlocked && wDef.reserveMax !== Infinity) {
              ws.reserve = Math.min(wDef.reserveMax, ws.reserve + Math.ceil(wDef.magSize * 1.5));
            }
          }
          addFloatText(p.x, p.y - 16, '+MERMİ DOLDU', '#fbbf24', 14);
        } else if (p.kind === 'scrap') {
          scrap += 45;
          addFloatText(p.x, p.y - 16, '+45 HURDA', '#fbbf24', 14);
        } else if (p.kind === 'doubleDmg') {
          player.doubleDmgTimer = 10;
          addFloatText(p.x, p.y - 16, '2X HASAR (10sn)!', '#ef4444', 15);
        } else if (p.kind === 'frenzy') {
          player.frenzyTimer = 10;
          addFloatText(p.x, p.y - 16, 'HIZLI ATEŞ (10sn)!', '#38bdf8', 15);
        }
        pickups.splice(i, 1);
      }
    }

    // Update Particles, Shells, Shockwaves, Slash Arcs, Lights, Float Texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.08, dt);
      pt.vy *= Math.pow(0.08, dt);
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.pow(0.02, dt);
      s.vy *= Math.pow(0.02, dt);
      s.rot += s.vrot * dt;
      s.vrot *= Math.pow(0.05, dt);
      s.life -= dt;
      if (s.life <= 0) shells.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      sw.radius = sw.maxRadius * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = slashArcs.length - 1; i >= 0; i--) {
      slashArcs[i].life -= dt;
      if (slashArcs[i].life <= 0) slashArcs.splice(i, 1);
    }

    for (let i = dynamicLights.length - 1; i >= 0; i--) {
      dynamicLights[i].life -= dt;
      if (dynamicLights[i].life <= 0) dynamicLights.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    // Smooth camera with subtle mouse look-ahead + trauma shake
    const lookX = (mouse.screenX - viewW / 2) * 0.12;
    const lookY = (mouse.screenY - viewH / 2) * 0.12;
    const targetCamX = Math.max(viewW * 0.35, Math.min(map.width - viewW * 0.35, player.x + lookX));
    const targetCamY = Math.max(viewH * 0.35, Math.min(map.height - viewH * 0.35, player.y + lookY));
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8.5);
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8.5);

    if (camera.shake > 0.1) {
      camera.shakeX = (Math.random() - 0.5) * camera.shake * 2;
      camera.shakeY = (Math.random() - 0.5) * camera.shake * 2;
      camera.shake *= Math.pow(0.002, dt);
    } else {
      camera.shake = 0;
      camera.shakeX = 0;
      camera.shakeY = 0;
    }

    updateHUD();
  }

  // Rendering
  function render() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const camX = (player ? camera.x : 840) + camera.shakeX;
    const camY = (player ? camera.y : 580) + camera.shakeY;

    ctx.save();
    ctx.translate(w / 2 - camX, h / 2 - camY);

    // 1. World Map (Yard, Floors, Furniture, Decals, Barricades, Walls)
    const interact = state === 'playing' && player ? getNearestInteractable() : null;
    map.draw(ctx, gameTime, interact && interact.type === 'barricade' ? interact.target.id : null);

    // 2. Spent Shell Casings
    for (const s of shells) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.life);
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }

    // 3. Pickups
    for (const p of pickups) p.draw(ctx, gameTime);

    // 4. Turrets
    for (const t of turrets) t.draw(ctx);

    // 5. Grenades
    for (const g of grenades) g.draw(ctx, gameTime);

    // 6. Zombies
    for (const z of zombies) z.draw(ctx, gameTime);

    // 7. Player + Dash Ghosts
    if (player) {
      for (const gh of player.dashGhosts) {
        ctx.save();
        ctx.globalAlpha = (gh.life / 0.18) * 0.45;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(gh.x, gh.y, player.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawPlayer(ctx);
    }

    // 8. Melee Slash Arcs
    for (const sl of slashArcs) {
      ctx.save();
      const alpha = sl.life / sl.maxLife;
      ctx.strokeStyle = `rgba(254, 240, 138, ${alpha})`;
      ctx.lineWidth = 10 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.radius, sl.angle - 1.05, sl.angle + 1.05);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Bullets (with tracer tails)
    for (const b of bullets) {
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.prevX - b.vx * 0.015, b.prevY - b.vy * 0.015);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    // 10. Shockwaves & Particles
    for (const sw of shockwaves) {
      ctx.save();
      ctx.globalAlpha = sw.life / sw.maxLife;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 6 * (sw.life / sw.maxLife);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 11. Exterior Rain Streaks (ONLY outside the house roof footprint!)
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 210, 255, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const hb = map.house;
    for (const r of rainDrops) {
      if (r.x > hb.x && r.x < hb.x + hb.w && r.y > hb.y && r.y < hb.y + hb.h) continue;
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
    }
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // 12. Atmospheric Night Lighting + Dynamic Flashlight Cone
    renderLighting(camX, camY, w, h);

    // 13. Floating Damage / Scrap Numbers (rendered bright over lighting!)
    ctx.save();
    ctx.translate(w / 2 - camX, h / 2 - camY);
    for (const ft of floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.font = `900 ${ft.size}px Segoe UI, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Entry Breach Alert Badges (pulsing exclamation at attacked/broken entries)
    if (state === 'playing') {
      for (const e of map.entries) {
        if (e.attackFlash > 0.1 || e.planks === 0) {
          const pulse = 0.65 + Math.sin(gameTime * 11) * 0.35;
          ctx.save();
          ctx.globalAlpha = e.attackFlash > 0.1 ? 0.95 : pulse * 0.72;
          ctx.fillStyle = e.planks === 0 ? '#ef4444' : '#f59e0b';
          ctx.beginPath();
          ctx.arc(e.cx, e.cy - 22, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = '900 12px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', e.cx, e.cy - 21.5);
          ctx.restore();
        }
      }
    }
    ctx.restore();

    // 14. Custom Tactical Crosshair
    if (state === 'playing') {
      drawCrosshair(ctx);
    }
  }

  function drawPlayer(ctx) {
    const wDef = window.WEAPONS_DATA[player.weaponId];
    ctx.save();
    ctx.translate(player.x, player.y);

    // Invulnerability blink
    if (player.invuln > 0 && Math.floor(gameTime * 22) % 2 === 0 && player.dashTimer <= 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.rotate(player.angle);

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-2, 4, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders / Tactical Jacket
    ctx.fillStyle = '#2563eb';
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hands & Weapon
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(10, 7, 4.5, 0, Math.PI * 2);
    ctx.arc(14, 2, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Gun body
    ctx.fillStyle = wDef.color;
    ctx.fillRect(6, -1, wDef.barrelLen, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(wDef.barrelLen + 2, 0.5, 6, 3);

    // Muzzle flash star
    if (player.muzzleFlash > 0) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(wDef.barrelLen + 10, 2, wDef.muzzleSize * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(wDef.barrelLen + 14, 2, wDef.muzzleSize * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Dark hair / beanie cap
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-2, 0, 9, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();

    ctx.restore();

    // Reload progress ring around player
    if (player.reloading) {
      const progress = 1 - player.reloadTimer / player.reloadTotal;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(player.x, player.y, 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(player.x, player.y, 24, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function renderLighting(camX, camY, w, h) {
    const scale = 0.5;
    const lw = Math.max(1, Math.floor(w * scale));
    const lh = Math.max(1, Math.floor(h * scale));
    if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
      lightCanvas.width = lw;
      lightCanvas.height = lh;
    }

    // Base night ambient (readable deep moonlight blue — never frustratingly blind!)
    lightCtx.globalCompositeOperation = 'source-over';
    lightCtx.fillStyle = '#62738c';
    lightCtx.fillRect(0, 0, lw, lh);

    lightCtx.save();
    lightCtx.scale(scale, scale);
    lightCtx.translate(w / 2 - camX, h / 2 - camY);
    lightCtx.globalCompositeOperation = 'lighter';

    // House interior warm ceiling lights
    for (const l of map.lights) {
      const flk = 1 - Math.sin(gameTime * 13 + l.x) * l.flicker;
      const r = l.radius * flk;
      const g = lightCtx.createRadialGradient(l.x, l.y, 12, l.x, l.y, r);
      g.addColorStop(0, 'rgba(255, 224, 175, 0.58)');
      g.addColorStop(0.55, 'rgba(255, 200, 140, 0.22)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = g;
      lightCtx.beginPath();
      lightCtx.arc(l.x, l.y, r, 0, Math.PI * 2);
      lightCtx.fill();
    }

    // Player aura + directional flashlight cone
    if (player) {
      // Soft self glow
      const selfG = lightCtx.createRadialGradient(player.x, player.y, 10, player.x, player.y, 140);
      selfG.addColorStop(0, 'rgba(255, 248, 225, 0.65)');
      selfG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = selfG;
      lightCtx.beginPath();
      lightCtx.arc(player.x, player.y, 140, 0, Math.PI * 2);
      lightCtx.fill();

      // Flashlight beam cone
      lightCtx.save();
      lightCtx.translate(player.x, player.y);
      lightCtx.rotate(player.angle);
      const beamLen = 410;
      const beamG = lightCtx.createRadialGradient(16, 0, 8, 16, 0, beamLen);
      beamG.addColorStop(0, 'rgba(255, 250, 220, 0.85)');
      beamG.addColorStop(0.55, 'rgba(235, 245, 255, 0.36)');
      beamG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = beamG;
      lightCtx.beginPath();
      lightCtx.moveTo(10, 0);
      lightCtx.arc(10, 0, beamLen, -0.34, 0.34);
      lightCtx.closePath();
      lightCtx.fill();
      lightCtx.restore();
    }

    // Dynamic lights (muzzle flash, explosions)
    for (const dl of dynamicLights) {
      const a = dl.life / dl.maxLife;
      const g = lightCtx.createRadialGradient(dl.x, dl.y, 4, dl.x, dl.y, dl.radius);
      g.addColorStop(0, dl.color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.save();
      lightCtx.globalAlpha = a;
      lightCtx.fillStyle = g;
      lightCtx.beginPath();
      lightCtx.arc(dl.x, dl.y, dl.radius, 0, Math.PI * 2);
      lightCtx.fill();
      lightCtx.restore();
    }

    // Exploder zombie eerie green glow
    for (const z of zombies) {
      if (!z.explodes) continue;
      const g = lightCtx.createRadialGradient(z.x, z.y, 4, z.x, z.y, 70);
      g.addColorStop(0, 'rgba(163, 230, 53, 0.45)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = g;
      lightCtx.beginPath();
      lightCtx.arc(z.x, z.y, 70, 0, Math.PI * 2);
      lightCtx.fill();
    }

    lightCtx.restore();

    // Composite lighting onto main canvas
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(lightCanvas, 0, 0, w, h);
    ctx.restore();
  }

  function drawCrosshair(ctx) {
    const x = mouse.screenX;
    const y = mouse.screenY;
    const gap = 6 + crosshairSpread * 0.5;
    const len = 8;

    ctx.save();
    ctx.strokeStyle = player.reloading ? '#fbbf24' : 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - gap - len, y); ctx.lineTo(x - gap, y);
    ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + len, y);
    ctx.moveTo(x, y - gap - len); ctx.lineTo(x, y - gap);
    ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + len);
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // HUD & Shop UI
  function buildWeaponHotbar() {
    dom.weaponHotbar.innerHTML = '';
    for (const id of window.WEAPON_ORDER) {
      const def = window.WEAPONS_DATA[id];
      const st = player.weapons[id];
      const slot = document.createElement('div');
      slot.className = `weapon-slot${player.weaponId === id ? ' active' : ''}${!st.unlocked ? ' locked' : ''}`;
      slot.dataset.id = id;
      slot.innerHTML = `
        <div class="ws-top"><span>[${def.slot}]</span><span>${st.unlocked ? '' : '🔒'}</span></div>
        <div class="ws-name">${def.shortName}</div>
        <div class="ws-ammo">${st.unlocked ? `${st.mag} / ${st.reserve === Infinity ? '∞' : st.reserve}` : `${def.cost} ⚙`}</div>
      `;
      slot.addEventListener('click', () => {
        if (state === 'playing' && st.unlocked) switchWeapon(id);
      });
      dom.weaponHotbar.appendChild(slot);
    }
  }

  function updateHUD() {
    if (!player) return;

    // HP
    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    dom.hpBar.style.width = `${hpPct}%`;
    dom.hpBar.classList.toggle('healthy', hpPct > 55);
    dom.hpBar.classList.toggle('warn', hpPct <= 55 && hpPct > 28);
    dom.hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;

    // Dash bar
    const dashPct = player.dashCd <= 0 ? 100 : (1 - player.dashCd / player.dashMaxCd) * 100;
    dom.dashBar.style.width = `${dashPct}%`;

    // Currencies & Wave
    dom.scrapCount.textContent = scrap;
    dom.killCount.textContent = kills;
    dom.scoreCount.textContent = score;
    dom.waveNumber.textContent = wave;
    const remaining = zombies.length + spawnQueue.length;
    dom.zombiesLeft.textContent = remaining;

    // Active Buff Badge
    if (player.doubleDmgTimer > 0) {
      dom.activeBuffBadge.classList.remove('hidden');
      dom.activeBuffText.textContent = `2X HASAR ${Math.ceil(player.doubleDmgTimer)}s`;
    } else if (player.frenzyTimer > 0) {
      dom.activeBuffBadge.classList.remove('hidden');
      dom.activeBuffText.textContent = `⚡ HIZLI ATEŞ ${Math.ceil(player.frenzyTimer)}s`;
    } else {
      dom.activeBuffBadge.classList.add('hidden');
    }

    // Barricade summary dots
    dom.barricadeSummary.innerHTML = map.entries.map(e => {
      const cls = e.planks === 0 ? 'broken' : (e.planks < e.maxPlanks ? 'damaged' : '');
      return `<span class="b-dot ${cls}" title="${e.name}: ${e.planks}/${e.maxPlanks}"></span>`;
    }).join('');

    // Utilities
    dom.grenadeCount.textContent = player.grenades;
    dom.turretCount.textContent = player.turretKits;
    dom.slotGrenade.classList.toggle('empty', player.grenades <= 0);
    dom.slotTurret.classList.toggle('empty', player.turretKits <= 0);
    dom.cdMelee.style.height = player.meleeCd > 0 ? `${(player.meleeCd / player.meleeMaxCd) * 100}%` : '0%';

    // Active Weapon Ammo
    const wDef = window.WEAPONS_DATA[player.weaponId];
    const wSt = player.weapons[player.weaponId];
    dom.activeWeaponName.textContent = wDef.name;
    dom.ammoMag.textContent = wSt.mag;
    dom.ammoReserve.textContent = wSt.reserve === Infinity ? '∞' : wSt.reserve;
    dom.ammoReadout.classList.toggle('low', wSt.mag <= Math.ceil(wDef.magSize * 0.25));

    if (player.reloading) {
      dom.reloadHint.textContent = 'ŞARJÖR DEĞİŞİYOR...';
      dom.reloadHint.classList.add('reloading');
    } else if (wSt.mag === 0 && wSt.reserve === 0) {
      dom.reloadHint.textContent = 'Mermi yok — [B] Mağaza';
      dom.reloadHint.classList.add('reloading');
    } else {
      dom.reloadHint.textContent = 'Şarjör: [R]';
      dom.reloadHint.classList.remove('reloading');
    }

    // Refresh hotbar ammo numbers smoothly
    const slots = dom.weaponHotbar.children;
    for (let i = 0; i < slots.length; i++) {
      const id = window.WEAPON_ORDER[i];
      const st = player.weapons[id];
      const def = window.WEAPONS_DATA[id];
      const ammoEl = slots[i].querySelector('.ws-ammo');
      if (ammoEl && st.unlocked) {
        ammoEl.textContent = `${st.mag} / ${st.reserve === Infinity ? '∞' : st.reserve}`;
      }
    }
  }

  function renderShop() {
    dom.shopScrapCount.textContent = scrap;

    // 1. Weapons
    dom.shopWeapons.innerHTML = '';
    for (const id of window.WEAPON_ORDER) {
      const def = window.WEAPONS_DATA[id];
      const st = player.weapons[id];
      const card = document.createElement('div');
      card.className = 'shop-item';

      let btnText = '';
      let disabled = false;
      let btnCls = 'shop-buy-btn';

      if (!st.unlocked) {
        btnText = `Satın Al (${def.cost} ⚙)`;
        disabled = scrap < def.cost;
      } else if (def.reserveMax === Infinity) {
        btnText = 'Sahipsin (Sınırsız)';
        disabled = true;
        btnCls += ' owned';
      } else if (st.reserve >= def.reserveMax) {
        btnText = 'Mermi Dolu';
        disabled = true;
        btnCls += ' owned';
      } else {
        btnText = `+${def.ammoPack} Mermi (${def.ammoCost} ⚙)`;
        disabled = scrap < def.ammoCost;
      }

      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <span class="shop-item-title">[${def.slot}] ${def.name}</span>
            ${st.unlocked ? `<span class="shop-item-lvl">${st.mag}/${st.reserve === Infinity ? '∞' : st.reserve}</span>` : ''}
          </div>
          <p class="shop-item-desc">${def.desc}</p>
        </div>
        <button class="${btnCls}" ${disabled ? 'disabled' : ''}>${btnText}</button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        if (!st.unlocked && scrap >= def.cost) {
          scrap -= def.cost;
          st.unlocked = true;
          st.mag = def.magSize;
          st.reserve = def.reserveMax === Infinity ? Infinity : Math.round(def.reserveMax * 0.7);
          player.weaponId = id;
          player.reloading = false;
          window.SFX.buy();
          buildWeaponHotbar();
          renderShop();
          updateHUD();
        } else if (st.unlocked && def.ammoCost && scrap >= def.ammoCost && st.reserve < def.reserveMax) {
          scrap -= def.ammoCost;
          st.reserve = Math.min(def.reserveMax, st.reserve + def.ammoPack);
          window.SFX.buy();
          renderShop();
          updateHUD();
        }
      });

      dom.shopWeapons.appendChild(card);
    }

    // 2. Supplies & Defense
    const supplies = [
      {
        title: 'İlk Yardım Kiti',
        desc: 'Canını +50 yeniler.',
        cost: 45,
        canBuy: () => player.hp < player.maxHp,
        fullLabel: 'Can Dolu',
        action: () => { player.hp = Math.min(player.maxHp, player.hp + 50); },
      },
      {
        title: 'El Bombası (+2)',
        desc: 'G tuşu ile fırlatılır, geniş alanda zombileri patlatır.',
        cost: 55,
        canBuy: () => player.grenades < 6,
        fullLabel: 'Maks (6)',
        action: () => { player.grenades = Math.min(6, player.grenades + 2); },
      },
      {
        title: 'Otomatik Taret (+1)',
        desc: 'T tuşu ile eve kur! Yaklaşan zombileri otomatik vurur.',
        cost: 135,
        canBuy: () => player.turretKits < 3,
        fullLabel: 'Maks (3)',
        action: () => { player.turretKits++; },
      },
      {
        title: 'Tüm Barikatları Onar',
        desc: 'Evin 6 pencere ve kapısını anında tam barikatlar!',
        cost: 75,
        canBuy: () => map.entries.some(e => e.planks < e.maxPlanks),
        fullLabel: 'Hepsi Sağlam',
        action: () => {
          for (const e of map.entries) {
            e.planks = e.maxPlanks;
            e.currentPlankHp = e.hpPerPlank;
          }
          map.updateFlowField(player.x, player.y);
        },
      },
    ];

    dom.shopSupplies.innerHTML = '';
    for (const sup of supplies) {
      const card = document.createElement('div');
      card.className = 'shop-item';
      const can = sup.canBuy();
      const disabled = !can || scrap < sup.cost;
      card.innerHTML = `
        <div>
          <div class="shop-item-top"><span class="shop-item-title">${sup.title}</span></div>
          <p class="shop-item-desc">${sup.desc}</p>
        </div>
        <button class="shop-buy-btn${!can ? ' owned' : ''}" ${disabled ? 'disabled' : ''}>
          ${can ? `Satın Al (${sup.cost} ⚙)` : sup.fullLabel}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (sup.canBuy() && scrap >= sup.cost) {
          scrap -= sup.cost;
          sup.action();
          window.SFX.buy();
          renderShop();
          updateHUD();
        }
      });
      dom.shopSupplies.appendChild(card);
    }

    // 3. Permanent Upgrades
    dom.shopUpgrades.innerHTML = '';
    for (const up of window.UPGRADES_CATALOG) {
      const lvl = upgrades[up.id] || 0;
      const maxed = lvl >= up.maxLevel;
      const cost = up.baseCost + lvl * up.stepCost;
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <span class="shop-item-title">${up.name}</span>
            <span class="shop-item-lvl">Sv. ${lvl}/${up.maxLevel}</span>
          </div>
          <p class="shop-item-desc">${up.desc}</p>
        </div>
        <button class="shop-buy-btn${maxed ? ' owned' : ''}" ${maxed || scrap < cost ? 'disabled' : ''}>
          ${maxed ? 'MAKS SEVİYE' : `Yükselt (${cost} ⚙)`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (!maxed && scrap >= cost) {
          scrap -= cost;
          upgrades[up.id] = lvl + 1;
          if (up.id === 'maxHp') {
            player.maxHp += 25;
            player.hp = Math.min(player.maxHp, player.hp + 25);
          } else if (up.id === 'barricade') {
            map.upgradeBarricades(upgrades.barricade);
          }
          window.SFX.buy();
          renderShop();
          updateHUD();
        }
      });
      dom.shopUpgrades.appendChild(card);
    }
  }

  function openShop() {
    if (state !== 'playing' && state !== 'paused') return;
    state = 'shop';
    mouse.down = false;
    dom.pauseScreen.classList.add('hidden');
    dom.shopScreen.classList.remove('hidden');
    renderShop();
  }

  function closeShop() {
    if (state !== 'shop') return;
    dom.shopScreen.classList.add('hidden');
    state = 'playing';
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      mouse.down = false;
      dom.pauseScreen.classList.remove('hidden');
    } else if (state === 'paused') {
      dom.pauseScreen.classList.add('hidden');
      state = 'playing';
    } else if (state === 'shop') {
      closeShop();
    }
  }

  // Input Handlers
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', e => {
    mouse.screenX = e.clientX;
    mouse.screenY = e.clientY;
  });

  canvas.addEventListener('mousedown', e => {
    window.SFX.init();
    if (state !== 'playing') return;
    if (e.button === 0) {
      mouse.down = true;
      fireWeapon();
    } else if (e.button === 2) {
      doMelee();
    }
  });

  window.addEventListener('mouseup', e => {
    if (e.button === 0) mouse.down = false;
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('wheel', e => {
    if (state !== 'playing' || !player) return;
    const unlocked = window.WEAPON_ORDER.filter(id => player.weapons[id].unlocked);
    if (unlocked.length <= 1) return;
    const idx = unlocked.indexOf(player.weaponId);
    const next = unlocked[(idx + (e.deltaY > 0 ? 1 : unlocked.length - 1)) % unlocked.length];
    switchWeapon(next);
  }, { passive: true });

  window.addEventListener('keydown', e => {
    keys[e.code] = true;

    if (e.code === 'KeyM') {
      const muted = window.SFX.toggleMute();
      dom.btnMute.textContent = muted ? '🔇' : '🔊';
      return;
    }

    if (state === 'menu' && (e.code === 'Enter' || e.code === 'Space')) {
      startNewGame();
      return;
    }

    if (e.code === 'KeyB') {
      if (state === 'playing' || state === 'paused') openShop();
      else if (state === 'shop') closeShop();
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      togglePause();
      return;
    }

    if (state !== 'playing') return;

    if (e.code === 'KeyR') startReload();
    else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      e.preventDefault();
      doDash();
    } else if (e.code === 'KeyV') doMelee();
    else if (e.code === 'KeyG') throwGrenade();
    else if (e.code === 'KeyT') deployTurret();
    else if (e.code === 'Digit1') switchWeapon('pistol');
    else if (e.code === 'Digit2') switchWeapon('shotgun');
    else if (e.code === 'Digit3') switchWeapon('rifle');
    else if (e.code === 'Digit4') switchWeapon('sniper');
    else if (e.code === 'KeyE') {
      const interact = getNearestInteractable();
      if (interact && interact.type === 'workbench') {
        openShop();
      } else if (interact && interact.type === 'barricade' && repairCooldown <= 0) {
        repairEntry(interact.target);
        repairCooldown = 0.42;
      }
    } else if (e.code === 'Enter' && intermission) {
      startWave(wave + 1);
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  // Button Bindings
  function startNewGame() {
    window.SFX.init();
    dom.startScreen.classList.add('hidden');
    dom.gameoverScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    dom.shopScreen.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    state = 'playing';
    resetGame();
  }

  dom.btnStart.addEventListener('click', startNewGame);
  dom.btnRestart.addEventListener('click', startNewGame);
  dom.btnRestartPause.addEventListener('click', startNewGame);
  dom.btnResume.addEventListener('click', togglePause);
  dom.btnPause.addEventListener('click', togglePause);
  dom.btnShop.addEventListener('click', () => state === 'shop' ? closeShop() : openShop());
  dom.btnPauseShop.addEventListener('click', openShop);
  dom.btnCloseShop.addEventListener('click', closeShop);
  dom.btnOpenShopInter.addEventListener('click', openShop);
  dom.btnSkipWave.addEventListener('click', () => {
    if (state === 'playing' && intermission) startWave(wave + 1);
  });
  dom.btnMute.addEventListener('click', () => {
    const muted = window.SFX.toggleMute();
    dom.btnMute.textContent = muted ? '🔇' : '🔊';
  });

  // Boot & Main Loop
  loadHighScore();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
