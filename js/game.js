// SIĞINAK: Ölü Gecesi v2.0 ("Kanlı Ay") — Solo & 2-4P Online Co-op Engine
(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const radarCanvas = document.getElementById('radarCanvas');
  const radarCtx = radarCanvas ? radarCanvas.getContext('2d') : null;
  const lightCanvas = document.createElement('canvas');
  const lightCtx = lightCanvas.getContext('2d');

  const Net = window.Net;
  const COLORS = window.PLAYER_COLORS;
  const Z_TYPE_LIST = ['walker', 'runner', 'brute', 'exploder', 'spitter', 'boss', 'phantom'];
  const PICKUP_LIST = ['medkit', 'ammo', 'scrap', 'doubleDmg', 'frenzy'];
  const CLASS_ORDER = window.CLASS_ORDER || ['commando', 'engineer', 'medic', 'pyro'];
  const CLASSES_DATA = window.CLASSES_DATA;

  // DOM References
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
    bloodMoonTag: document.getElementById('blood-moon-tag'),
    zombiesLeft: document.getElementById('zombies-left'),
    barricadeSummary: document.getElementById('barricade-summary'),
    bossBarWrap: document.getElementById('boss-bar-wrap'),
    bossHpText: document.getElementById('boss-hp-text'),
    bossHpFill: document.getElementById('boss-hp-fill'),
    comboBox: document.getElementById('combo-box'),
    comboText: document.getElementById('combo-text'),
    comboTimerFill: document.getElementById('combo-timer-fill'),
    activeBuffBadge: document.getElementById('active-buff-badge'),
    activeBuffText: document.getElementById('active-buff-text'),
    squadPanel: document.getElementById('squad-panel'),
    squadList: document.getElementById('squad-list'),
    hudPing: document.getElementById('hud-ping'),
    btnRoomCopy: document.getElementById('btn-room-copy'),
    hudRoomCode: document.getElementById('hud-room-code'),
    waveBanner: document.getElementById('wave-banner'),
    waveBannerTitle: document.getElementById('wave-banner-title'),
    waveBannerSub: document.getElementById('wave-banner-sub'),
    downedBanner: document.getElementById('downed-banner'),
    downedSub: document.getElementById('downed-sub'),
    contextPrompt: document.getElementById('context-prompt'),
    contextPromptText: document.getElementById('context-prompt-text'),
    intermissionBar: document.getElementById('intermission-bar'),
    intermissionTimer: document.getElementById('intermission-timer'),
    chatBox: document.getElementById('chat-box'),
    chatMessages: document.getElementById('chat-messages'),
    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    chatHint: document.getElementById('chat-hint'),
    weaponHotbar: document.getElementById('weapon-hotbar'),
    activeWeaponName: document.getElementById('active-weapon-name'),
    ammoMag: document.getElementById('ammo-mag'),
    ammoReserve: document.getElementById('ammo-reserve'),
    ammoReadout: document.querySelector('.ammo-readout'),
    reloadHint: document.getElementById('reload-hint'),
    grenadeCount: document.getElementById('grenade-count'),
    molotovCount: document.getElementById('molotov-count'),
    mineCount: document.getElementById('mine-count'),
    turretCount: document.getElementById('turret-count'),
    slotAbility: document.getElementById('slot-ability'),
    abilityIcon: document.getElementById('ability-icon'),
    abilityName: document.getElementById('ability-name'),
    cdAbility: document.getElementById('cd-ability'),
    slotGrenade: document.getElementById('slot-grenade'),
    slotMolotov: document.getElementById('slot-molotov'),
    slotMine: document.getElementById('slot-mine'),
    slotTurret: document.getElementById('slot-turret'),
    cdMelee: document.getElementById('cd-melee'),
    toastContainer: document.getElementById('toast-container'),
    // Screens
    startScreen: document.getElementById('start-screen'),
    startClassPicker: document.getElementById('start-class-picker'),
    startHighscore: document.getElementById('start-highscore'),
    lobbyScreen: document.getElementById('lobby-screen'),
    lobbyClassPicker: document.getElementById('lobby-class-picker'),
    inputPlayerName: document.getElementById('input-player-name'),
    inputRoomCode: document.getElementById('input-room-code'),
    lobbyStatus: document.getElementById('lobby-status'),
    lobbySetup: document.getElementById('lobby-setup'),
    lobbyRoom: document.getElementById('lobby-room'),
    lobbyRoomCode: document.getElementById('lobby-room-code'),
    lobbyPlayerCount: document.getElementById('lobby-player-count'),
    lobbyPlayerList: document.getElementById('lobby-player-list'),
    btnLobbyStart: document.getElementById('btn-lobby-start'),
    lobbyGuestWait: document.getElementById('lobby-guest-wait'),
    shopScreen: document.getElementById('shop-screen'),
    shopSubText: document.getElementById('shop-sub-text'),
    shopScrapCount: document.getElementById('shop-scrap-count'),
    shopWeapons: document.getElementById('shop-weapons'),
    shopSupplies: document.getElementById('shop-supplies'),
    shopUpgrades: document.getElementById('shop-upgrades'),
    pauseScreen: document.getElementById('pause-screen'),
    pauseTitle: document.getElementById('pause-title'),
    gameoverScreen: document.getElementById('gameover-screen'),
    goTitle: document.getElementById('go-title'),
    goWave: document.getElementById('go-wave'),
    goKills: document.getElementById('go-kills'),
    goScore: document.getElementById('go-score'),
    goBest: document.getElementById('go-best'),
    goScoreboard: document.getElementById('go-scoreboard'),
    goGuestWait: document.getElementById('go-guest-wait'),
    // Buttons
    btnStart: document.getElementById('btn-start'),
    btnOnlineOpen: document.getElementById('btn-online-open'),
    btnLobbyBack: document.getElementById('btn-lobby-back'),
    btnCreateRoom: document.getElementById('btn-create-room'),
    btnJoinRoom: document.getElementById('btn-join-room'),
    btnCopyCode: document.getElementById('btn-copy-code'),
    btnCopyLink: document.getElementById('btn-copy-link'),
    btnLobbyLeave: document.getElementById('btn-lobby-leave'),
    btnRestart: document.getElementById('btn-restart'),
    btnRestartPause: document.getElementById('btn-restart-pause'),
    btnBackMenu: document.getElementById('btn-back-menu'),
    btnGoMenu: document.getElementById('btn-go-menu'),
    btnResume: document.getElementById('btn-resume'),
    btnPause: document.getElementById('btn-pause'),
    btnPauseShop: document.getElementById('btn-pause-shop'),
    btnShop: document.getElementById('btn-shop'),
    btnCloseShop: document.getElementById('btn-close-shop'),
    btnOpenShopInter: document.getElementById('btn-open-shop-inter'),
    btnSkipWave: document.getElementById('btn-skip-wave'),
    btnMute: document.getElementById('btn-mute'),
  };

  // Rain streaks & drifting exterior fog wisps
  const rainDrops = Array.from({ length: 120 }, () => ({
    x: Math.random() * 1680,
    y: Math.random() * 1160,
    len: 12 + Math.random() * 16,
    speed: 480 + Math.random() * 240,
  }));

  const fogWisps = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 117) % 1680,
    y: (i * 89) % 1160,
    r: 95 + (i % 4) * 42,
    speed: 14 + (i % 5) * 6,
  }));

  // World & State
  const map = new window.SafehouseMap();
  let state = 'menu';
  let shopOpen = false;
  let chatTyping = false;
  let gameTime = 0;
  let lastFrame = performance.now();

  let camera = { x: 840, y: 580, shake: 0, shakeX: 0, shakeY: 0 };
  let mouse = { screenX: 0, screenY: 0, worldX: 840, worldY: 580, down: false };
  const keys = {};

  // Entities
  let players = [];
  let myPlayerId = 'local';
  let zombies = [];
  let bullets = [];
  let acidBolts = [];
  let particles = [];
  let shells = [];
  let floatTexts = [];
  let shockwaves = [];
  let slashArcs = [];
  let lightningArcs = [];
  let pings = [];
  let grenades = [];
  let mines = [];
  let hazards = [];
  let turrets = [];
  let pickups = [];
  let crates = [];
  let dynamicLights = [];
  let nextCrateId = 1;
  let crateDropTimer = 0;
  let totalPlanksRepaired = 0;
  let unlockedAchievements = new Set();

  // Client interpolation state
  let clientZombiesByUid = new Map();
  let clientBullets = [];
  let clientAcidBolts = [];
  let clientRemainingZombies = 0;

  // Match stats & storm
  let wave = 1;
  let teamScore = 0;
  let teamKills = 0;
  let spawnQueue = [];
  let spawnTimer = 0;
  let intermission = false;
  let intermissionTimer = 0;
  let flowTimer = 0;
  let bannerTimer = 0;
  let hurtFlashTimer = 0;
  let crosshairSpread = 0;
  let maxBarricadeLevel = 0;
  let stormTimer = 14;
  let lightningFlash = 0;

  // Networking sync timers & FX batch
  let netStateTimer = 0;
  let netInputTimer = 0;
  let fxQueue = [];

  let highScore = { score: 0, wave: 0 };

  function isOnline() { return Net.mode === 'host' || Net.mode === 'client'; }
  function isAuthority() { return Net.mode === 'solo' || Net.mode === 'host'; }
  function isBloodMoon() { return wave > 0 && wave % 5 === 0; }
  function getMyPlayer() { return players.find(p => p.id === myPlayerId) || players[0] || null; }

  function loadHighScore() {
    try {
      const saved = JSON.parse(localStorage.getItem('siginak_highscore') || 'null');
      if (saved && typeof saved.score === 'number') highScore = saved;
    } catch (_) {}
    dom.startHighscore.textContent = `En Yüksek Skor: ${highScore.score} (Dalga ${highScore.wave})`;
  }

  function saveHighScore() {
    if (teamScore > highScore.score) {
      highScore = { score: teamScore, wave };
      try { localStorage.setItem('siginak_highscore', JSON.stringify(highScore)); } catch (_) {}
    }
    dom.startHighscore.textContent = `En Yüksek Skor: ${highScore.score} (Dalga ${highScore.wave})`;
  }

  function spawnSpotForIndex(idx) {
    const spots = [
      { x: 880, y: 610 },
      { x: 940, y: 610 },
      { x: 880, y: 670 },
      { x: 940, y: 670 },
    ];
    return spots[idx % spots.length];
  }

  function createPlayer(id, name, colorIdx, classId = 'commando') {
    const cls = CLASSES_DATA[classId] || CLASSES_DATA.commando;
    const weaponState = {};
    for (const wid of window.WEAPON_ORDER) {
      const w = window.WEAPONS_DATA[wid];
      weaponState[wid] = {
        unlocked: wid === 'pistol',
        mag: w.magSize,
        reserve: w.reserveMax === Infinity ? Infinity : Math.round(w.reserveMax * 0.65),
      };
    }
    const sp = spawnSpotForIndex(colorIdx);
    return {
      id,
      name: name || 'Oyuncu',
      colorIdx: colorIdx % COLORS.length,
      classId: cls.id,
      x: sp.x, y: sp.y,
      tx: sp.x, ty: sp.y,
      radius: 15,
      angle: 0, tAngle: 0,
      hp: cls.hp, maxHp: cls.hp,
      invuln: 0,
      downed: false, dead: false,
      bleedTimer: 0, reviveProg: 0,
      dashTimer: 0, dashCd: 0, dashMaxCd: 2.1,
      dashDirX: 0, dashDirY: 0, dashGhosts: [],
      weaponId: 'pistol',
      weapons: weaponState,
      upgrades: { damage: 0, reload: 0, maxHp: 0, speed: 0, barricade: 0 },
      fireCd: 0,
      reloading: false, reloadTimer: 0, reloadTotal: 1,
      muzzleFlash: 0,
      meleeCd: 0, meleeMaxCd: 0.55,
      abilityCd: 0, abilityMaxCd: cls.abilityCd,
      adrenalineTimer: 0,
      repairCd: 0,
      grenades: cls.startGrenades,
      molotovs: cls.startMolotovs,
      mines: cls.startMines,
      turretKits: cls.startTurrets,
      scrap: 70,
      kills: 0, score: 0,
      combo: 0, comboTimer: 0, comboMaxTime: 3.6,
      doubleDmgTimer: 0, frenzyTimer: 0,
      walkCycle: 0,
      input: { w: false, a: false, s: false, d: false, e: false, down: false, angle: 0, wx: sp.x, wy: sp.y },
    };
  }

  // ===== ACHIEVEMENTS =====
  function loadAchievements() {
    try {
      const arr = JSON.parse(localStorage.getItem('siginak_achievements') || '[]');
      if (Array.isArray(arr)) unlockedAchievements = new Set(arr);
    } catch (_) {}
  }

  function unlockAchievement(id, broadcast = true) {
    if (unlockedAchievements.has(id)) return;
    const def = (window.ACHIEVEMENTS_DATA || []).find(a => a.id === id);
    if (!def) return;
    unlockedAchievements.add(id);
    try { localStorage.setItem('siginak_achievements', JSON.stringify(Array.from(unlockedAchievements))); } catch (_) {}
    window.SFX.achievement();
    if (dom.toastContainer) {
      const toast = document.createElement('div');
      toast.className = 'ach-toast';
      toast.innerHTML = `
        <div class="ach-icon">${def.icon}</div>
        <div class="ach-body">
          <div class="ach-kicker">BAŞARIM AÇILDI!</div>
          <div class="ach-title">${escapeHtml(def.title)}</div>
          <div class="ach-desc">${escapeHtml(def.desc)}</div>
        </div>
      `;
      dom.toastContainer.appendChild(toast);
      setTimeout(() => toast.remove(), 4200);
    }
    if (broadcast && Net.mode === 'host') {
      queueFx({ k: 'ac', id });
    }
  }

  // ===== CLASS PICKER UI =====
  function renderClassPickers() {
    const selected = Net.myClass || 'commando';
    for (const container of [dom.startClassPicker, dom.lobbyClassPicker]) {
      if (!container) continue;
      container.innerHTML = '';
      for (const cid of CLASS_ORDER) {
        const cls = CLASSES_DATA[cid];
        const card = document.createElement('div');
        card.className = `class-card${selected === cid ? ' selected' : ''}`;
        card.dataset.classId = cid;
        card.innerHTML = `
          <div class="cc-head"><span>${cls.icon}</span><span>${cls.name}</span></div>
          <div class="cc-passive">${cls.passiveDesc}</div>
          <div class="cc-ability">[C] ${cls.abilityName}: ${cls.abilityDesc}</div>
        `;
        card.addEventListener('click', () => {
          Net.changeClass(cid);
          renderClassPickers();
        });
        container.appendChild(card);
      }
    }
  }

  // FX Queue Helpers
  function queueFx(ev) {
    if (Net.mode === 'host') fxQueue.push(ev);
  }

  function playSfx(name, arg) {
    if (typeof window.SFX[name] === 'function') window.SFX[name](arg);
    queueFx({ k: 'sfx', n: name, a: arg });
  }

  function addShake(amount) {
    camera.shake = Math.min(24, camera.shake + amount);
  }

  function addFloatText(x, y, text, color = '#fff', size = 14, sync = true) {
    floatTexts.push({ x, y, vy: -46, text, color, size, life: 0.82, maxLife: 0.82 });
    if (sync) queueFx({ k: 'ft', x: Math.round(x), y: Math.round(y), t: text, c: color, s: size });
  }

  function spawnParticles(x, y, count, color, speedMin, speedMax, sizeMin, sizeMax, life = 0.45, sync = true) {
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
    if (sync) queueFx({ k: 'pt', x: Math.round(x), y: Math.round(y), n: Math.min(18, count), c: color, s1: speedMin, s2: speedMax, l: life });
  }

  function spawnDirectionalSparks(x, y, angle, spread, count, color, speed = 220, sync = true) {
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
    if (sync) queueFx({ k: 'sp', x: Math.round(x), y: Math.round(y), a: Number(angle.toFixed(2)), n: count, c: color, s: speed });
  }

  function spawnShell(x, y, angle, color, sync = true) {
    if (!color) return;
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
    if (sync) queueFx({ k: 'sh', x: Math.round(x), y: Math.round(y), a: Number(angle.toFixed(2)), c: color });
  }

  function addLightningArc(x1, y1, x2, y2, color = '#38bdf8', sync = true) {
    lightningArcs.push({ x1, y1, x2, y2, color, life: 0.2, maxLife: 0.2 });
    if (sync) queueFx({ k: 'la', x1: Math.round(x1), y1: Math.round(y1), x2: Math.round(x2), y2: Math.round(y2), c: color });
  }

  function addPingMarker(x, y, name, colorIdx, sync = true) {
    pings.push({ x, y, name, colorIdx, life: 3.6, maxLife: 3.6 });
    window.SFX.ping();
    if (sync) queueFx({ k: 'pg', x: Math.round(x), y: Math.round(y), n: name, ci: colorIdx });
  }

  function showBanner(title, sub, sync = true) {
    dom.waveBannerTitle.textContent = title;
    dom.waveBannerSub.textContent = sub;
    dom.waveBanner.classList.remove('hidden');
    bannerTimer = 2.8;
    if (sync) queueFx({ k: 'bn', t: title, s: sub });
  }

  function appendChat(name, text, colorIdx = -1) {
    const div = document.createElement('div');
    if (colorIdx < 0) {
      div.className = 'chat-msg sys';
      div.textContent = text;
    } else {
      const col = COLORS[colorIdx % COLORS.length].tag;
      div.className = 'chat-msg';
      div.style.borderLeftColor = col;
      const strong = document.createElement('strong');
      strong.style.color = col;
      strong.textContent = `${name}: `;
      div.appendChild(strong);
      div.appendChild(document.createTextNode(text));
    }
    dom.chatMessages.appendChild(div);
    while (dom.chatMessages.children.length > 7) {
      dom.chatMessages.removeChild(dom.chatMessages.firstChild);
    }
    dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
  }

  function sysChat(text) {
    appendChat('', text, -1);
    if (Net.mode === 'host') Net.broadcast({ t: 'chat', name: '', colorIdx: -1, text });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Match Reset
  function resetMatch() {
    map.clearDecals();
    maxBarricadeLevel = 0;
    map.resetBarricades(0);
    map.generatorCd = 0;

    zombies = [];
    bullets = [];
    acidBolts = [];
    particles = [];
    shells = [];
    floatTexts = [];
    shockwaves = [];
    slashArcs = [];
    lightningArcs = [];
    pings = [];
    grenades = [];
    mines = [];
    hazards = [];
    turrets = [];
    pickups = [];
    crates = [];
    dynamicLights = [];
    fxQueue = [];
    nextCrateId = 1;
    crateDropTimer = 0;
    totalPlanksRepaired = 0;
    clientZombiesByUid.clear();
    clientBullets = [];
    clientAcidBolts = [];

    if (Net.mode === 'host') {
      players = Net.lobbyPlayers.map(lp => createPlayer(lp.id, lp.name, lp.colorIdx, lp.classId || 'commando'));
      myPlayerId = 'host';
    } else {
      players = [createPlayer('local', Net.myName, 0, Net.myClass || 'commando')];
      myPlayerId = 'local';
    }

    wave = 1;
    teamScore = 0;
    teamKills = 0;
    intermission = false;
    intermissionTimer = 0;
    flowTimer = 0;
    hurtFlashTimer = 0;
    stormTimer = 14 + Math.random() * 10;
    lightningFlash = 0;
    shopOpen = false;
    dom.shopScreen.classList.add('hidden');

    const me = getMyPlayer();
    camera.x = me.x;
    camera.y = me.y;
    camera.shake = 0;

    map.updateFlowField(players);
    buildWeaponHotbar();
    startWave(1);
    updateHUD();
  }

  function startWave(num) {
    wave = num;
    intermission = false;
    dom.intermissionBar.classList.add('hidden');

    if (Net.mode === 'host') {
      let revivedAny = false;
      for (const p of players) {
        if (p.dead || p.downed) {
          p.dead = false;
          p.downed = false;
          p.bleedTimer = 0;
          p.hp = Math.round(p.maxHp * 0.75);
          p.invuln = 2.5;
          const sp = spawnSpotForIndex(p.colorIdx);
          p.x = sp.x;
          p.y = sp.y;
          revivedAny = true;
        }
      }
      if (revivedAny) sysChat('Yeni dalga başladı — düşen takım arkadaşları sığınağa döndü!');
    }

    const playerMult = 1 + Math.max(0, players.length - 1) * 0.4;
    const totalCount = Math.round((9 + num * 4 + Math.floor(num * num * 0.35)) * playerMult);
    spawnQueue = [];
    for (let i = 0; i < totalCount; i++) {
      const r = Math.random();
      if (num >= 4 && r < Math.min(0.15, 0.06 + (num - 4) * 0.02)) {
        spawnQueue.push('brute');
      } else if (num >= 4 && r < 0.27) {
        spawnQueue.push('phantom');
      } else if (num >= 3 && r < 0.36) {
        spawnQueue.push('spitter');
      } else if (num >= 3 && r < 0.48) {
        spawnQueue.push('exploder');
      } else if (num >= 2 && r < 0.64) {
        spawnQueue.push('runner');
      } else {
        spawnQueue.push('walker');
      }
    }
    if (num >= 4 && !spawnQueue.includes('brute')) {
      spawnQueue[Math.floor(spawnQueue.length / 2)] = 'brute';
    }

    // Schedule Yard Supply Crate Drop on every even wave (Wave 2, 4, 6...)
    crateDropTimer = (num >= 2 && num % 2 === 0) ? 4.0 : 0;

    if (num >= 5) unlockAchievement('night_watch');

    // BLOOD MOON BOSS WAVE EVERY 5TH WAVE!
    if (num % 5 === 0) {
      spawnQueue.push('boss');
      spawnTimer = 1.0;
      showBanner(`🩸 KANLI AY • DALGA ${num}`, 'DEV BOSS "KASAP" SIĞINAĞA SALDIRIYOR!');
      playSfx('bossRoar');
      if (isOnline()) sysChat(`🩸 KANLI AY! Dalga ${num} — DEV BOSS KASAP geldi!`);
      return;
    }

    spawnTimer = num === 1 ? 1.5 : 0.7;
    const subtitles = [
      'Pencereleri ve kapıları koru!',
      'Koşucu zombiler yaklaşıyor!',
      'Dikkat! Asit Tüküren ve Patlayıcı zombiler ortaya çıktı!',
      'Zırhlı Devler barikatları parçalıyor!',
      'Jeneratör şokunu [E] ve tezgahı [B] kullanmayı unutma!',
    ];
    showBanner(`DALGA ${num}`, subtitles[Math.min(num - 1, subtitles.length - 1)]);
    playSfx('waveStart');
  }

  function spawnZombieFromQueue() {
    if (spawnQueue.length === 0) return;
    const type = spawnQueue.pop();
    const edge = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    if (edge === 0) { x = 180 + Math.random() * (map.width - 360); y = 40 + Math.random() * 50; }
    else if (edge === 1) { x = 180 + Math.random() * (map.width - 360); y = map.height - 40 - Math.random() * 50; }
    else if (edge === 2) { x = 40 + Math.random() * 50; y = 140 + Math.random() * (map.height - 280); }
    else { x = map.width - 40 - Math.random() * 50; y = 140 + Math.random() * (map.height - 280); }
    const waveScale = 1 + (wave - 1) * 0.14 + Math.max(0, players.length - 1) * 0.08;
    zombies.push(new window.Zombie(type, x, y, type === 'boss' ? 1 + Math.floor((wave - 5) / 5) * 0.45 + Math.max(0, players.length - 1) * 0.35 : waveScale));
  }

  // ===== PLAYER COMBAT ACTIONS =====
  function switchWeaponFor(p, id) {
    if (!p || p.dead || p.downed) return;
    if (!p.weapons[id] || !p.weapons[id].unlocked || p.weaponId === id) return;
    p.weaponId = id;
    p.reloading = false;
    p.reloadTimer = 0;
    p.fireCd = 0.1;
    if (p.id === myPlayerId) { buildWeaponHotbar(); updateHUD(); }
  }

  function startReloadFor(p) {
    if (!p || p.dead || p.downed || p.reloading) return;
    const wDef = window.WEAPONS_DATA[p.weaponId];
    const wSt = p.weapons[p.weaponId];
    if (wSt.mag >= wDef.magSize) return;
    if (wSt.reserve <= 0) {
      if (p.id === myPlayerId) window.SFX.emptyClick();
      addFloatText(p.x, p.y - 24, 'MERMİ YOK!', '#ef4444', 13);
      return;
    }
    const cls = CLASSES_DATA[p.classId] || CLASSES_DATA.commando;
    const speedMult = (1 + (p.upgrades.reload || 0) * 0.16) * (p.adrenalineTimer > 0 ? 1.4 : 1);
    p.reloading = true;
    p.reloadTotal = wDef.reloadTime / speedMult;
    p.reloadTimer = p.reloadTotal;
    playSfx('reload');
  }

  function finishReloadFor(p) {
    const wDef = window.WEAPONS_DATA[p.weaponId];
    const wSt = p.weapons[p.weaponId];
    const needed = wDef.magSize - wSt.mag;
    if (wSt.reserve === Infinity) wSt.mag = wDef.magSize;
    else {
      const taken = Math.min(needed, wSt.reserve);
      wSt.mag += taken;
      wSt.reserve -= taken;
    }
    p.reloading = false;
  }

  function fireWeaponFor(p) {
    if (!p || p.dead || p.downed || p.reloading || p.fireCd > 0) return;
    const wDef = window.WEAPONS_DATA[p.weaponId];
    const wSt = p.weapons[p.weaponId];

    if (wSt.mag <= 0) {
      if (wSt.reserve > 0) startReloadFor(p);
      else {
        p.fireCd = 0.25;
        if (p.id === myPlayerId) window.SFX.emptyClick();
        addFloatText(p.x, p.y - 24, 'MERMİ BİTTİ [B]', '#fca5a5', 13);
      }
      return;
    }

    wSt.mag--;
    const cls = CLASSES_DATA[p.classId] || CLASSES_DATA.commando;
    const frenzyMult = (p.frenzyTimer > 0 || p.adrenalineTimer > 0) ? 0.6 : 1;
    p.fireCd = wDef.fireRate * frenzyMult;
    p.muzzleFlash = 0.065;
    if (p.id === myPlayerId) {
      crosshairSpread = Math.min(22, crosshairSpread + wDef.shake * 1.8);
      addShake(wDef.shake);
    }
    playSfx('shoot', wDef.id);

    const muzzleX = p.x + Math.cos(p.angle) * (wDef.barrelLen + 4);
    const muzzleY = p.y + Math.sin(p.angle) * (wDef.barrelLen + 4);
    const lightCol = wDef.isTesla ? 'rgba(56, 189, 248, 0.85)' : (wDef.isFlame ? 'rgba(251, 146, 60, 0.78)' : 'rgba(255, 224, 130, 0.72)');

    dynamicLights.push({ x: muzzleX, y: muzzleY, radius: 140 + wDef.muzzleSize * 3, color: lightCol, life: 0.07, maxLife: 0.07 });
    queueFx({ k: 'lt', x: Math.round(muzzleX), y: Math.round(muzzleY), r: 140 + wDef.muzzleSize * 3, c: lightCol, l: 0.07 });

    if (wDef.shellColor) spawnShell(p.x + Math.cos(p.angle) * 8, p.y + Math.sin(p.angle) * 8, p.angle, wDef.shellColor);
    spawnDirectionalSparks(muzzleX, muzzleY, p.angle, 0.55, wDef.pellets > 1 ? 8 : 4, wDef.isTesla ? '#38bdf8' : (wDef.isFlame ? '#fb923c' : '#fde047'), 190);

    const dmgMult = (1 + (p.upgrades.damage || 0) * 0.18) * (cls.dmgMult || 1) * (p.doubleDmgTimer > 0 ? 2 : 1);

    for (let i = 0; i < wDef.pellets; i++) {
      const spread = (Math.random() - 0.5) * wDef.spread;
      const a = p.angle + spread;
      const isCrit = Math.random() < wDef.critChance;
      const dmg = Math.round(wDef.damage * dmgMult * (isCrit ? 1.75 : 1));
      const colorIdx = wDef.isFlame ? 2 : (wDef.isTesla || wDef.id === 'sniper' ? 1 : 0);
      bullets.push({
        ownerId: p.id,
        x: muzzleX, y: muzzleY,
        prevX: muzzleX, prevY: muzzleY,
        vx: Math.cos(a) * wDef.bulletSpeed,
        vy: Math.sin(a) * wDef.bulletSpeed,
        damage: dmg,
        isCrit,
        pierce: wDef.pierce,
        knockback: wDef.knockback,
        isFlame: !!wDef.isFlame,
        isTesla: !!wDef.isTesla,
        chainCount: wDef.chainCount || 0,
        chainRange: wDef.chainRange || 0,
        hitIds: new Set(),
        life: wDef.isFlame ? 0.44 : 0.9,
        colorIdx,
        color: colorIdx === 2 ? '#fb923c' : (colorIdx === 1 ? '#38bdf8' : '#fef08a'),
        width: wDef.isFlame ? 8 : (wDef.id === 'sniper' || wDef.isTesla ? 3.5 : 2.3),
      });
    }

    if (wSt.mag === 0 && wSt.reserve > 0) startReloadFor(p);
  }

  function triggerTeslaChain(firstZ, damage, chainCount, chainRange, ownerId) {
    const visited = new Set([firstZ]);
    firstZ.shockTimer = Math.max(firstZ.shockTimer, 1.6);
    let current = firstZ;
    let curDmg = Math.round(damage * 0.72);

    for (let c = 0; c < chainCount - 1; c++) {
      let nextZ = null;
      let bestD = chainRange;
      for (const z of zombies) {
        if (z.dead || visited.has(z)) continue;
        const d = Math.hypot(z.x - current.x, z.y - current.y);
        if (d < bestD) { bestD = d; nextZ = z; }
      }
      if (!nextZ) break;
      visited.add(nextZ);
      addLightningArc(current.x, current.y, nextZ.x, nextZ.y, '#38bdf8');
      nextZ.shockTimer = Math.max(nextZ.shockTimer, 1.6);
      nextZ.takeDamage(curDmg, 0, 0);
      spawnParticles(nextZ.x, nextZ.y, 6, '#7dd3fc', 50, 150, 2, 4, 0.3);
      addFloatText(nextZ.x, nextZ.y - nextZ.radius - 6, `${curDmg}⚡`, '#7dd3fc', 13);
      if (nextZ.dead) handleZombieDeath(nextZ, ownerId);
      current = nextZ;
      curDmg = Math.round(curDmg * 0.85);
    }
  }

  function doMeleeFor(p) {
    if (!p || p.dead || p.downed || p.meleeCd > 0) return;
    p.meleeCd = p.meleeMaxCd;
    playSfx('melee');
    if (p.id === myPlayerId) addShake(2.6);

    slashArcs.push({ x: p.x, y: p.y, angle: p.angle, radius: 68, life: 0.16, maxLife: 0.16 });
    queueFx({ k: 'sl', x: Math.round(p.x), y: Math.round(p.y), a: Number(p.angle.toFixed(2)) });

    const meleeDmg = Math.round(42 * (1 + (p.upgrades.damage || 0) * 0.18) * (p.doubleDmgTimer > 0 ? 2 : 1));
    let hitAny = false;
    for (const z of zombies) {
      if (z.dead) continue;
      const dx = z.x - p.x;
      const dy = z.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 78 + z.radius) continue;
      const angToZ = Math.atan2(dy, dx);
      let diff = angToZ - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 1.2) {
        hitAny = true;
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        z.takeDamage(meleeDmg, nx * 390, ny * 390);
        spawnDirectionalSparks(z.x, z.y, angToZ, 0.9, 6, '#dc2626', 180);
        addFloatText(z.x, z.y - z.radius - 6, `${meleeDmg}`, '#fde68a', 14);
        if (z.dead) handleZombieDeath(z, p.id);
      }
    }
    if (hitAny) playSfx('hit', false);
  }

  function doDashFor(p, dxIn, dyIn) {
    if (!p || p.dead || p.downed || p.dashCd > 0 || p.dashTimer > 0) return;
    let dx = dxIn, dy = dyIn;
    if (!dx && !dy) { dx = Math.cos(p.angle); dy = Math.sin(p.angle); }
    else { const len = Math.hypot(dx, dy); dx /= len; dy /= len; }
    p.dashDirX = dx; p.dashDirY = dy;
    p.dashTimer = 0.16;
    p.invuln = Math.max(p.invuln, 0.24);
    p.dashMaxCd = Math.max(1.0, 2.1 - (p.upgrades.speed || 0) * 0.25);
    p.dashCd = p.dashMaxCd;
    playSfx('dash');
    spawnParticles(p.x, p.y, 10, '#38bdf8', 40, 140, 2, 4, 0.3);
  }

  function throwGrenadeFor(p, tx, ty) {
    if (!p || p.dead || p.downed) return;
    if (p.grenades <= 0) { addFloatText(p.x, p.y - 24, 'BOMBA YOK!', '#fca5a5', 13); return; }
    p.grenades--;
    const g = new window.Grenade(p.x, p.y, tx, ty, false);
    g.ownerId = p.id;
    grenades.push(g);
  }

  function throwMolotovFor(p, tx, ty) {
    if (!p || p.dead || p.downed) return;
    if (p.molotovs <= 0) { addFloatText(p.x, p.y - 24, 'MOLOTOF YOK! [B]', '#fca5a5', 13); return; }
    p.molotovs--;
    const g = new window.Grenade(p.x, p.y, tx, ty, true);
    g.ownerId = p.id;
    grenades.push(g);
  }

  function placeMineFor(p) {
    if (!p || p.dead || p.downed) return;
    if (p.mines <= 0) { addFloatText(p.x, p.y - 24, 'MAYIN YOK! [B]', '#fca5a5', 13); return; }
    if (mines.length >= 8) { addFloatText(p.x, p.y - 24, 'MAKS 8 MAYIN!', '#fbbf24', 13); return; }
    p.mines--;
    mines.push(new window.Landmine(p.x, p.y, p.id));
    playSfx('minePlace');
    addFloatText(p.x, p.y - 20, 'MAYIN KURULDU', '#f97316', 12);
  }

  function deployTurretFor(p) {
    if (!p || p.dead || p.downed) return;
    if (p.turretKits <= 0) { addFloatText(p.x, p.y - 24, 'TARET YOK! [B]', '#fca5a5', 13); return; }
    const maxTurrets = Math.min(5, 2 + players.length);
    if (turrets.length >= maxTurrets) { addFloatText(p.x, p.y - 24, `MAKS ${maxTurrets} TARET!`, '#fbbf24', 13); return; }
    const tx = p.x + Math.cos(p.angle) * 26;
    const ty = p.y + Math.sin(p.angle) * 26;
    if (map.bulletHitsWall(tx, ty)) { addFloatText(p.x, p.y - 24, 'BURAYA KURULAMAZ', '#fca5a5', 12); return; }
    p.turretKits--;
    const cls = CLASSES_DATA[p.classId] || CLASSES_DATA.commando;
    const tr = new window.AutoTurret(tx, ty);
    tr.ownerId = p.id;
    if (cls.turretBonusAmmo) {
      tr.maxAmmo += cls.turretBonusAmmo;
      tr.ammo += cls.turretBonusAmmo;
    }
    turrets.push(tr);
    playSfx('repair');
    addFloatText(tx, ty - 22, 'TARET KURULDU!', '#38bdf8', 13);
  }

  // Class Active Ability [C]
  function useClassAbilityFor(p) {
    if (!p || p.dead || p.downed || p.abilityCd > 0) return;
    const cls = CLASSES_DATA[p.classId] || CLASSES_DATA.commando;
    p.abilityCd = p.abilityMaxCd;
    playSfx('ability');

    if (cls.id === 'commando') {
      p.adrenalineTimer = 6.0;
      spawnParticles(p.x, p.y, 18, '#fbbf24', 60, 210, 2.5, 5, 0.45);
      addFloatText(p.x, p.y - 28, '⚡ ADRENALİN! (6sn)', '#fde047', 15);
    } else if (cls.id === 'engineer') {
      const damaged = [...map.entries]
        .filter(e => e.planks < e.maxPlanks)
        .sort((a, b) => a.planks - b.planks)
        .slice(0, 2);
      for (const e of damaged) {
        e.planks = Math.min(e.maxPlanks, e.planks + 2);
        e.currentPlankHp = e.hpPerPlank;
        spawnParticles(e.cx, e.cy, 12, '#38bdf8', 50, 170, 2.5, 5, 0.45);
        addFloatText(e.cx, e.cy - 18, '+2 KALAS!', '#38bdf8', 13);
      }
      for (const t of turrets) {
        t.ammo = Math.min(t.maxAmmo + 25, t.ammo + 25);
        addFloatText(t.x, t.y - 20, '+25 MERMİ', '#7dd3fc', 12);
      }
      if (damaged.length > 0) map.updateFlowField(players.filter(pl => !pl.dead && !pl.downed));
      addFloatText(p.x, p.y - 28, '🛠️ ACİL TAKVİYE!', '#7dd3fc', 15);
    } else if (cls.id === 'medic') {
      const rad = 190;
      shockwaves.push({ x: p.x, y: p.y, radius: 12, maxRadius: rad, color: '#10b981', life: 0.42, maxLife: 0.42 });
      queueFx({ k: 'sw', x: Math.round(p.x), y: Math.round(p.y), r: rad, c: '#10b981' });
      spawnParticles(p.x, p.y, 20, '#34d399', 60, 220, 2.5, 5, 0.5);
      for (const mate of players) {
        if (mate.dead) continue;
        if (Math.hypot(mate.x - p.x, mate.y - p.y) <= rad) {
          if (mate.downed) {
            mate.bleedTimer = Math.min(25, mate.bleedTimer + 8);
            mate.reviveProg = Math.min(0.95, mate.reviveProg + 0.5);
          } else {
            const heal = Math.min(mate.maxHp - mate.hp, 40);
            mate.hp += heal;
            addFloatText(mate.x, mate.y - 24, `+${heal || 40} CAN`, '#34d399', 15);
          }
        }
      }
    } else if (cls.id === 'pyro') {
      const rad = 145;
      shockwaves.push({ x: p.x, y: p.y, radius: 12, maxRadius: rad, color: '#f97316', life: 0.38, maxLife: 0.38 });
      queueFx({ k: 'sw', x: Math.round(p.x), y: Math.round(p.y), r: rad, c: '#f97316' });
      dynamicLights.push({ x: p.x, y: p.y, radius: 240, color: 'rgba(251, 146, 60, 0.9)', life: 0.25, maxLife: 0.25 });
      queueFx({ k: 'lt', x: Math.round(p.x), y: Math.round(p.y), r: 240, c: 'rgba(251, 146, 60, 0.9)', l: 0.25 });
      spawnParticles(p.x, p.y, 26, '#fb923c', 90, 280, 3, 6, 0.5);
      addShake(6);
      for (const z of zombies) {
        if (z.dead) continue;
        const dx = z.x - p.x, dy = z.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= rad + z.radius) {
          const dmg = Math.round(65 * (cls.fireExplodeMult || 1));
          z.burnTimer = Math.max(z.burnTimer, 4.0);
          z.burnOwnerId = p.id;
          z.takeDamage(dmg, (dx / (d || 1)) * 340, (dy / (d || 1)) * 340);
          addFloatText(z.x, z.y - z.radius - 6, `${dmg}🔥`, '#fb923c', 14);
          if (z.dead) handleZombieDeath(z, p.id);
        }
      }
      addFloatText(p.x, p.y - 28, '🔥 ATEŞ ÇEMBERİ!', '#fb923c', 15);
    }
  }

  function spawnSupplyCrateDrop() {
    const spots = [
      { x: 215, y: 260 },
      { x: 1465, y: 260 },
      { x: 215, y: 890 },
      { x: 1465, y: 890 },
      { x: 840, y: 120 },
      { x: 840, y: 1035 },
    ];
    const spot = spots[Math.floor(Math.random() * spots.length)];
    const crate = new window.SupplyCrate(nextCrateId++, spot.x + (Math.random() - 0.5) * 60, spot.y + (Math.random() - 0.5) * 40);
    crates.push(crate);
    playSfx('crateDrop');
    showBanner('📦 İKMAL SANDIĞI DÜŞTÜ!', 'Bahçeden topla: +90 Hurda, Can & Mühimmat!');
    if (isOnline()) sysChat('📦 Bahçeye İkmal Sandığı düştü! Radardan yerini görebilirsin.');
  }

  function openSupplyCrate(p, crate) {
    if (!crate || crate.opened) return;
    crate.opened = true;
    playSfx('crateOpen');
    spawnParticles(crate.x, crate.y, 22, '#fbbf24', 60, 220, 2.5, 5.5, 0.5);
    for (const mate of players) {
      if (mate.dead) continue;
      mate.scrap += 90;
      const heal = Math.min(mate.maxHp - mate.hp, 30);
      mate.hp += heal;
      for (const wid of window.WEAPON_ORDER) {
        const wDef = window.WEAPONS_DATA[wid];
        const ws = mate.weapons[wid];
        if (ws.unlocked && wDef.reserveMax !== Infinity) {
          ws.reserve = Math.min(wDef.reserveMax, ws.reserve + Math.ceil(wDef.magSize * 1.2));
        }
      }
    }
    const bonusRoll = Math.random();
    if (bonusRoll < 0.35) { p.grenades = Math.min(6, p.grenades + 2); addFloatText(crate.x, crate.y - 26, '+90 ⚙ • +2 BOMBA!', '#fde047', 15); }
    else if (bonusRoll < 0.7) { p.molotovs = Math.min(5, p.molotovs + 2); addFloatText(crate.x, crate.y - 26, '+90 ⚙ • +2 MOLOTOF!', '#fb923c', 15); }
    else { p.turretKits = Math.min(3, p.turretKits + 1); addFloatText(crate.x, crate.y - 26, '+90 ⚙ • +1 TARET!', '#38bdf8', 15); }
    unlockAchievement('crate_hunter');
    if (isOnline()) sysChat(`📦 ${p.name} İkmal Sandığını açtı (+90 Hurda & Mühimmat)!`);
  }

  // Interactive House Perimeter Shock Generator!
  function triggerGeneratorShock(p) {
    if (map.generatorCd > 0) return;
    map.generatorCd = map.generatorMaxCd;
    playSfx('shockwave');
    addShake(11);
    const gx = map.generator.x + map.generator.w / 2;
    const gy = map.generator.y + map.generator.h / 2;
    addFloatText(gx, gy - 20, '⚡ EV ŞOK DALGASI!', '#38bdf8', 16);
    if (isOnline()) sysChat(`⚡ ${p.name} Sığınak Jeneratörünü ateşledi — tüm pencereler elektrikle yüklendi!`);

    const hitSet = new Set();
    for (const e of map.entries) {
      addLightningArc(gx, gy, e.cx, e.cy, '#38bdf8');
      shockwaves.push({ x: e.cx, y: e.cy, radius: 10, maxRadius: 135, color: '#38bdf8', life: 0.36, maxLife: 0.36 });
      dynamicLights.push({ x: e.cx, y: e.cy, radius: 190, color: 'rgba(56, 189, 248, 0.85)', life: 0.25, maxLife: 0.25 });
      queueFx({ k: 'lt', x: Math.round(e.cx), y: Math.round(e.cy), r: 190, c: 'rgba(56, 189, 248, 0.85)', l: 0.25 });
      queueFx({ k: 'sw', x: Math.round(e.cx), y: Math.round(e.cy), r: 135, c: '#38bdf8' });

      for (const z of zombies) {
        if (z.dead || hitSet.has(z)) continue;
        const d = Math.hypot(z.x - e.cx, z.y - e.cy);
        if (d <= 145) {
          hitSet.add(z);
          addLightningArc(e.cx, e.cy, z.x, z.y, '#7dd3fc');
          const nx = (z.x - e.cx) / (d || 1);
          const ny = (z.y - e.cy) / (d || 1);
          z.shockTimer = Math.max(z.shockTimer, 3.2);
          z.takeDamage(105, nx * 320, ny * 320);
          addFloatText(z.x, z.y - z.radius - 6, '105⚡', '#7dd3fc', 15);
          if (z.dead) handleZombieDeath(z, p.id);
        }
      }
    }
    if (hitSet.size >= 4) unlockAchievement('high_voltage');
  }

  function triggerExplosion(x, y, radius, damage, color = '#f97316', hurtPlayers = false, ownerId = null) {
    playSfx('explosion');
    addShake(14);
    map.addScorchDecal(x, y, radius * 0.62);
    shockwaves.push({ x, y, radius: 12, maxRadius: radius, color, life: 0.35, maxLife: 0.35 });
    const lightCol = color === '#84cc16' ? 'rgba(163, 230, 53, 0.85)' : 'rgba(255, 160, 60, 0.9)';
    dynamicLights.push({ x, y, radius: radius * 2.2, color: lightCol, life: 0.25, maxLife: 0.25 });
    queueFx({ k: 'ex', x: Math.round(x), y: Math.round(y), r: radius, c: color });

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
        if (z.dead) handleZombieDeath(z, ownerId);
      }
    }

    if (hurtPlayers) {
      for (const p of players) {
        if (p.dead || p.downed || p.invuln > 0) continue;
        const pd = Math.hypot(p.x - x, p.y - y);
        if (pd < radius * 0.78) damagePlayer(p, Math.round(22 * (1 - pd / (radius * 0.9))));
      }
    }
  }

  function handleZombieDeath(z, killerId = null) {
    teamKills++;
    const killer = players.find(p => p.id === killerId);
    let scoreGain = z.score;

    if (killer) {
      killer.kills++;
      killer.combo++;
      killer.comboTimer = killer.comboMaxTime;
      const comboBonusMult = 1 + Math.min(1.5, Math.floor(killer.combo / 5) * 0.25);
      scoreGain = Math.round(z.score * comboBonusMult);
      killer.score += scoreGain;
      killer.scrap += z.scrap;

      if (teamKills === 1) unlockAchievement('first_blood');
      if (killer.combo >= 10) unlockAchievement('combo_10');

      // Combo Milestone Announcements & Bonus Scrap!
      const milestones = { 5: ['🔥 SERİ KATİL!', 25], 10: ['⚡ DURDURULAMAZ!', 50], 15: ['💀 YOK EDİCİ!', 75], 20: ['👑 EFSANE!', 100] };
      if (milestones[killer.combo]) {
        const [label, bonus] = milestones[killer.combo];
        killer.scrap += bonus;
        playSfx('combo');
        addFloatText(killer.x, killer.y - 36, `${label} (+${bonus} ⚙)`, '#fde047', 16);
      }
    } else {
      const share = Math.max(4, Math.round(z.scrap / Math.max(1, players.length)));
      for (const p of players) p.scrap += share;
    }

    teamScore += scoreGain;

    if (players.length > 1 && killer) {
      const assist = Math.max(3, Math.round(z.scrap * 0.35));
      for (const p of players) {
        if (p.id !== killer.id && !p.dead) p.scrap += assist;
      }
    }

    playSfx('zombieDie', z.type === 'brute' || z.isBoss);
    const bloodCol = z.explodes || z.ranged ? 'rgba(101, 163, 13, 0.58)' : 'rgba(130, 18, 22, 0.58)';
    map.addBloodDecal(z.x, z.y, z.radius * 1.25, bloodCol);
    queueFx({ k: 'bl', x: Math.round(z.x), y: Math.round(z.y), r: Math.round(z.radius * 1.25), c: bloodCol });

    spawnParticles(z.x, z.y, z.isBoss ? 36 : (z.type === 'brute' ? 20 : 12), z.explodes ? '#84cc16' : '#b91c1c', 50, 220, 2.5, 6, 0.55);
    addFloatText(z.x, z.y - 24, `+${z.scrap} ⚙`, '#fbbf24', z.isBoss ? 18 : 12);

    if (z.isBoss) {
      unlockAchievement('boss_slayer');
      showBanner('🏆 KASAP YOK EDİLDİ!', '+180 Hurda ve Efsanevi Ganimet!');
      playSfx('waveClear');
      if (isOnline()) sysChat('🏆 DEV BOSS KASAP yok edildi!');
      pickups.push(new window.Pickup(z.x - 26, z.y, 'medkit'));
      pickups.push(new window.Pickup(z.x + 26, z.y, 'ammo'));
      pickups.push(new window.Pickup(z.x, z.y + 24, Math.random() < 0.5 ? 'doubleDmg' : 'frenzy'));
      return;
    }

    if (z.explodes) triggerExplosion(z.x, z.y, 115, 110, '#84cc16', true, killerId);

    if (Math.random() < (z.type === 'brute' ? 0.55 : 0.15)) {
      const weights = [0.28, 0.30, 0.20, 0.11, 0.11];
      let acc = 0;
      const pickRoll = Math.random();
      let chosen = 'scrap';
      for (let i = 0; i < PICKUP_LIST.length; i++) {
        acc += weights[i];
        if (pickRoll <= acc) { chosen = PICKUP_LIST[i]; break; }
      }
      pickups.push(new window.Pickup(z.x, z.y, chosen));
    }
  }

  function damagePlayer(p, amount) {
    if (!p || amount <= 0 || p.invuln > 0 || p.dead || p.downed || state !== 'playing') return;
    p.hp = Math.max(0, p.hp - amount);
    p.invuln = 0.45;
    if (p.id === myPlayerId) { hurtFlashTimer = 0.25; addShake(7.5); }
    playSfx('playerHurt');
    spawnParticles(p.x, p.y, 10, '#ef4444', 60, 170, 2, 4.5, 0.35);
    addFloatText(p.x, p.y - 24, `-${amount}`, '#ef4444', 16);

    if (p.hp <= 0) {
      const otherStanding = players.some(o => o.id !== p.id && !o.dead && !o.downed);
      if (isOnline() && otherStanding) {
        p.downed = true;
        p.bleedTimer = 25;
        p.reviveProg = 0;
        sysChat(`🩸 ${p.name} yaralandı! Yanına gidip [E] ile kaldırabilirsin!`);
      } else {
        p.dead = true;
        p.downed = false;
        checkSquadGameOver();
      }
    }
  }

  function checkSquadGameOver() {
    if (!players.some(p => !p.dead && !p.downed)) triggerGameOver();
  }

  function triggerGameOver(payloadFromHost = null) {
    state = 'gameover';
    shopOpen = false;
    mouse.down = false;
    dom.shopScreen.classList.add('hidden');
    dom.contextPrompt.classList.add('hidden');
    dom.intermissionBar.classList.add('hidden');
    dom.downedBanner.classList.add('hidden');
    dom.bossBarWrap.classList.add('hidden');
    dom.comboBox.classList.add('hidden');

    if (payloadFromHost) {
      wave = payloadFromHost.wave;
      teamKills = payloadFromHost.kills;
      teamScore = payloadFromHost.score;
    }
    saveHighScore();

    const scoreboardData = payloadFromHost
      ? payloadFromHost.board
      : players.map(p => ({ name: p.name, colorIdx: p.colorIdx, kills: p.kills, score: p.score }));

    if (Net.mode === 'host') {
      Net.broadcast({ t: 'gameover', wave, kills: teamKills, score: teamScore, board: scoreboardData });
    }

    dom.goTitle.textContent = isOnline() ? 'TAKIM DÜŞTÜ' : 'ÖLDÜN';
    dom.goWave.textContent = wave;
    dom.goKills.textContent = teamKills;
    dom.goScore.textContent = teamScore;
    dom.goBest.textContent = highScore.score;

    if (isOnline() && scoreboardData.length > 0) {
      dom.goScoreboard.classList.remove('hidden');
      const sorted = [...scoreboardData].sort((a, b) => b.score - a.score);
      dom.goScoreboard.innerHTML = sorted.map(row => {
        const col = COLORS[row.colorIdx % COLORS.length].tag;
        return `<div class="go-sb-row">
          <span><span style="color:${col}">●</span> ${escapeHtml(row.name)}</span>
          <span>💀 ${row.kills} &nbsp;|&nbsp; ${row.score} Puan</span>
        </div>`;
      }).join('');
    } else {
      dom.goScoreboard.classList.add('hidden');
    }

    dom.btnRestart.classList.toggle('hidden', Net.mode === 'client');
    dom.btnRestart.textContent = Net.mode === 'host' ? 'TEKRAR OYNA (TÜM TAKIM)' : 'TEKRAR OYNA';
    dom.goGuestWait.classList.toggle('hidden', Net.mode !== 'client');
    dom.gameoverScreen.classList.remove('hidden');
  }

  // Shop Purchases
  function processShopBuy(p, category, id) {
    if (!p || p.dead) return false;
    if (category === 'weapon') {
      const def = window.WEAPONS_DATA[id];
      const st = p.weapons[id];
      if (!def || !st) return false;
      if (!st.unlocked && p.scrap >= def.cost) {
        p.scrap -= def.cost;
        st.unlocked = true;
        st.mag = def.magSize;
        st.reserve = def.reserveMax === Infinity ? Infinity : Math.round(def.reserveMax * 0.7);
        p.weaponId = id;
        p.reloading = false;
        playSfx('buy');
        return true;
      }
      if (st.unlocked && def.ammoCost && p.scrap >= def.ammoCost && st.reserve < def.reserveMax) {
        p.scrap -= def.ammoCost;
        st.reserve = Math.min(def.reserveMax, st.reserve + def.ammoPack);
        playSfx('buy');
        return true;
      }
    } else if (category === 'supply') {
      if (id === 'medkit' && p.hp < p.maxHp && p.scrap >= 45) {
        p.scrap -= 45; p.hp = Math.min(p.maxHp, p.hp + 50); playSfx('buy'); return true;
      }
      if (id === 'grenade' && p.grenades < 6 && p.scrap >= 55) {
        p.scrap -= 55; p.grenades = Math.min(6, p.grenades + 2); playSfx('buy'); return true;
      }
      if (id === 'molotov' && p.molotovs < 5 && p.scrap >= 60) {
        p.scrap -= 60; p.molotovs = Math.min(5, p.molotovs + 2); playSfx('buy'); return true;
      }
      if (id === 'mine' && p.mines < 6 && p.scrap >= 50) {
        p.scrap -= 50; p.mines = Math.min(6, p.mines + 2); playSfx('buy'); return true;
      }
      if (id === 'turret' && p.turretKits < 3 && p.scrap >= 135) {
        p.scrap -= 135; p.turretKits++; playSfx('buy'); return true;
      }
      if (id === 'repairAll' && map.entries.some(e => e.planks < e.maxPlanks) && p.scrap >= 75) {
        p.scrap -= 75;
        for (const e of map.entries) { e.planks = e.maxPlanks; e.currentPlankHp = e.hpPerPlank; }
        map.updateFlowField(players.filter(pl => !pl.dead && !pl.downed));
        playSfx('buy');
        addFloatText(p.x, p.y - 26, 'TÜM BARİKATLAR ONARILDI!', '#34d399', 13);
        return true;
      }
    } else if (category === 'upgrade') {
      const up = window.UPGRADES_CATALOG.find(u => u.id === id);
      if (!up) return false;
      const lvl = p.upgrades[up.id] || 0;
      const cost = up.baseCost + lvl * up.stepCost;
      if (lvl < up.maxLevel && p.scrap >= cost) {
        p.scrap -= cost;
        p.upgrades[up.id] = lvl + 1;
        if (up.id === 'maxHp') { p.maxHp += 25; p.hp = Math.min(p.maxHp, p.hp + 25); }
        else if (up.id === 'barricade') {
          maxBarricadeLevel = Math.max(maxBarricadeLevel, p.upgrades.barricade);
          map.upgradeBarricades(maxBarricadeLevel);
        }
        playSfx('buy');
        return true;
      }
    }
    return false;
  }

  function getNearestInteractableFor(p) {
    if (!p || p.dead || p.downed) return null;

    // 1. Downed teammate revive
    for (const o of players) {
      if (o.id !== p.id && o.downed && !o.dead && Math.hypot(p.x - o.x, p.y - o.y) < 76) {
        return { type: 'revive', target: o };
      }
    }

    // 1b. Landed Supply Crate
    for (const cr of crates) {
      if (!cr.opened && cr.dropZ <= 0 && Math.hypot(p.x - cr.x, p.y - cr.y) < 72) {
        return { type: 'crate', target: cr };
      }
    }

    // 2. Generator Perimeter Shock (if ready!)
    const gen = map.generator;
    if (Math.hypot(p.x - (gen.x + gen.w / 2), p.y - (gen.y + gen.h / 2)) < 82) {
      return { type: 'generator', target: gen };
    }

    // 3. Damaged barricade
    let bestEntry = null, bestDist = 96;
    for (const e of map.entries) {
      const d = Math.hypot(p.x - e.cx, p.y - e.cy);
      if (d < bestDist && e.planks < e.maxPlanks) { bestDist = d; bestEntry = e; }
    }
    if (bestEntry) return { type: 'barricade', target: bestEntry };

    // 4. Workbench
    const wb = map.workbench;
    if (Math.hypot(p.x - (wb.x + wb.w / 2), p.y - (wb.y + wb.h / 2)) < 92) {
      return { type: 'workbench', target: wb };
    }
    return null;
  }

  function repairEntryFor(p, entry) {
    if (entry.planks >= entry.maxPlanks) return;
    const cls = CLASSES_DATA[p.classId] || CLASSES_DATA.commando;
    const reward = cls.repairScrap || 10;
    entry.planks++;
    entry.currentPlankHp = entry.hpPerPlank;
    p.scrap += reward;
    p.score += 25;
    teamScore += 25;
    totalPlanksRepaired++;
    if (totalPlanksRepaired >= 10) unlockAchievement('carpenter');
    playSfx('repair');
    spawnParticles(entry.cx, entry.cy, 8, '#d97706', 40, 140, 2, 4, 0.32);
    addFloatText(entry.cx, entry.cy - 18, `+1 KALAS (+${reward} ⚙)`, '#fbbf24', 12);
    map.updateFlowField(players.filter(pl => !pl.dead && !pl.downed));
  }

  // ===== NETWORK SNAPSHOT PROTOCOL =====
  function buildStatePacket() {
    return {
      t: 'state',
      w: wave,
      sc: teamScore,
      tk: teamKills,
      in: intermission ? 1 : 0,
      it: Number(intermissionTimer.toFixed(1)),
      rem: zombies.length + spawnQueue.length,
      gcd: Number(map.generatorCd.toFixed(1)),
      p: players.map(p => {
        let mask = 0;
        window.WEAPON_ORDER.forEach((wid, idx) => { if (p.weapons[wid].unlocked) mask |= (1 << idx); });
        const mags = window.WEAPON_ORDER.map(wid => p.weapons[wid].mag);
        const ress = window.WEAPON_ORDER.map(wid => p.weapons[wid].reserve === Infinity ? -1 : p.weapons[wid].reserve);
        const upg = window.UPGRADES_CATALOG.map(u => p.upgrades[u.id] || 0);
        return [
          p.id, p.name, p.colorIdx,
          Math.round(p.x), Math.round(p.y), Number(p.angle.toFixed(2)),
          Math.ceil(p.hp), p.maxHp,
          p.downed ? 1 : 0, p.dead ? 1 : 0,
          Number(p.bleedTimer.toFixed(1)), Number(p.reviveProg.toFixed(2)),
          window.WEAPON_ORDER.indexOf(p.weaponId),
          mags, ress,
          p.reloading ? 1 : 0,
          p.reloading ? Number((1 - p.reloadTimer / Math.max(0.01, p.reloadTotal)).toFixed(2)) : 0,
          p.muzzleFlash > 0 ? 1 : 0,
          p.invuln > 0 ? 1 : 0,
          p.dashCd <= 0 ? 1 : Number((1 - p.dashCd / p.dashMaxCd).toFixed(2)),
          p.scrap, p.kills, p.score,
          p.grenades, p.molotovs, p.mines, p.turretKits,
          Number(p.doubleDmgTimer.toFixed(1)), Number(p.frenzyTimer.toFixed(1)),
          p.meleeCd > 0 ? Number((p.meleeCd / p.meleeMaxCd).toFixed(2)) : 0,
          mask, upg,
          p.combo, Number(p.comboTimer.toFixed(1)),
          CLASS_ORDER.indexOf(p.classId),
          p.abilityCd > 0 ? Number((p.abilityCd / Math.max(1, p.abilityMaxCd)).toFixed(2)) : 0,
        ];
      }),
      z: zombies.map(z => [
        z.uid, Z_TYPE_LIST.indexOf(z.type),
        Math.round(z.x), Math.round(z.y), Number(z.angle.toFixed(2)),
        Math.ceil(z.hp), z.maxHp,
        z.hitFlash > 0 ? 1 : 0,
        Number(z.lungeAnim.toFixed(2)),
        z.burnTimer > 0 ? 1 : 0,
        z.shockTimer > 0 ? 1 : 0,
        z.chargeWindup > 0 ? Number(z.chargeAngle.toFixed(2)) : -99,
      ]),
      b: bullets.map(b => [Math.round(b.x), Math.round(b.y), Math.round(b.prevX), Math.round(b.prevY), b.colorIdx, b.width]),
      ab: acidBolts.map(ab => [Math.round(ab.x), Math.round(ab.y)]),
      e: map.entries.map(e => [e.planks, e.maxPlanks, Number((e.currentPlankHp / e.hpPerPlank).toFixed(2)), Number(e.attackFlash.toFixed(2))]),
      tr: turrets.map(t => [Math.round(t.x), Math.round(t.y), Number(t.angle.toFixed(2)), t.ammo, t.maxAmmo, t.muzzleFlash > 0 ? 1 : 0]),
      gr: grenades.map(g => [Math.round(g.x), Math.round(g.y), Math.round(g.z), Number(g.fuse.toFixed(2)), g.isMolotov ? 1 : 0]),
      mn: mines.map(m => [Math.round(m.x), Math.round(m.y), m.armTimer <= 0 ? 0 : 1]),
      hz: hazards.map(h => [Math.round(h.x), Math.round(h.y), h.kind === 'fire' ? 0 : 1, h.radius, Number(h.life.toFixed(1))]),
      pk: pickups.map(pk => [Math.round(pk.x), Math.round(pk.y), PICKUP_LIST.indexOf(pk.kind), Number(pk.life.toFixed(1))]),
      cr: crates.filter(c => !c.opened).map(c => [c.id, Math.round(c.x), Math.round(c.y), Math.round(c.dropZ), Number(c.life.toFixed(1))]),
    };
  }

  function applyClientState(msg) {
    wave = msg.w;
    teamScore = msg.sc;
    teamKills = msg.tk;
    intermission = !!msg.in;
    intermissionTimer = msg.it;
    clientRemainingZombies = msg.rem;
    map.generatorCd = msg.gcd || 0;

    dom.intermissionBar.classList.toggle('hidden', !intermission);
    if (intermission) dom.intermissionTimer.textContent = Math.max(1, Math.ceil(intermissionTimer));

    const prevById = new Map(players.map(p => [p.id, p]));
    const nextPlayers = [];
    let anyHotbarDirty = false;
    for (const arr of msg.p) {
      const id = arr[0];
      let p = prevById.get(id);
      if (!p) { p = createPlayer(id, arr[1], arr[2]); p.x = arr[3]; p.y = arr[4]; }
      const prevHp = p.hp;
      p.name = arr[1]; p.colorIdx = arr[2];
      p.tx = arr[3]; p.ty = arr[4]; p.tAngle = arr[5];
      p.hp = arr[6]; p.maxHp = arr[7];
      p.downed = !!arr[8]; p.dead = !!arr[9];
      p.bleedTimer = arr[10]; p.reviveProg = arr[11];
      const newWeaponId = window.WEAPON_ORDER[arr[12]] || 'pistol';
      const mags = arr[13]; const ress = arr[14];
      const mask = arr[30];
      if (p.id === myPlayerId && p.weaponId !== newWeaponId) anyHotbarDirty = true;
      p.weaponId = newWeaponId;

      window.WEAPON_ORDER.forEach((wid, idx) => {
        const unl = !!(mask & (1 << idx));
        if (p.id === myPlayerId && p.weapons[wid].unlocked !== unl) anyHotbarDirty = true;
        p.weapons[wid].unlocked = unl;
        p.weapons[wid].mag = mags[idx] != null ? mags[idx] : 0;
        p.weapons[wid].reserve = ress[idx] < 0 ? Infinity : (ress[idx] || 0);
      });

      p.reloading = !!arr[15]; p.reloadPct = arr[16];
      p.muzzleFlash = arr[17] ? 0.06 : 0;
      p.invuln = arr[18] ? 0.2 : 0;
      p.dashPct = arr[19];
      p.scrap = arr[20]; p.kills = arr[21]; p.score = arr[22];
      p.grenades = arr[23]; p.molotovs = arr[24]; p.mines = arr[25]; p.turretKits = arr[26];
      p.doubleDmgTimer = arr[27]; p.frenzyTimer = arr[28]; p.meleePct = arr[29];
      const upgArr = arr[31] || [];
      window.UPGRADES_CATALOG.forEach((u, idx) => { p.upgrades[u.id] = upgArr[idx] || 0; });
      p.combo = arr[32] || 0; p.comboTimer = arr[33] || 0;
      p.classId = CLASS_ORDER[arr[34]] || p.classId || 'commando';
      p.abilityPct = arr[35] || 0;

      if (p.id === myPlayerId && p.hp < prevHp) { hurtFlashTimer = 0.25; addShake(7); }
      nextPlayers.push(p);
    }
    players = nextPlayers;
    if (anyHotbarDirty) buildWeaponHotbar();
    if (shopOpen) renderShop();

    const activeUids = new Set();
    for (const za of msg.z) {
      const uid = za[0];
      activeUids.add(uid);
      let z = clientZombiesByUid.get(uid);
      if (!z) {
        z = new window.Zombie(Z_TYPE_LIST[za[1]] || 'walker', za[2], za[3], 1, uid);
        z.tx = za[2]; z.ty = za[3];
        clientZombiesByUid.set(uid, z);
      }
      z.tx = za[2]; z.ty = za[3]; z.angle = za[4];
      z.hp = za[5]; z.maxHp = za[6];
      z.hitFlash = za[7] ? 0.08 : 0;
      z.lungeAnim = za[8];
      z.burnTimer = za[9] ? 1 : 0;
      z.shockTimer = za[10] ? 1 : 0;
      z.chargeWindup = za[11] > -50 ? 0.5 : 0;
      if (za[11] > -50) z.chargeAngle = za[11];
    }
    for (const uid of clientZombiesByUid.keys()) {
      if (!activeUids.has(uid)) clientZombiesByUid.delete(uid);
    }
    zombies = Array.from(clientZombiesByUid.values());

    clientBullets = msg.b.map(ba => ({
      x: ba[0], y: ba[1], prevX: ba[2], prevY: ba[3],
      color: ba[4] === 2 ? '#fb923c' : (ba[4] === 1 ? '#38bdf8' : '#fef08a'),
      width: ba[5],
    }));

    clientAcidBolts = (msg.ab || []).map(a => ({ x: a[0], y: a[1] }));

    msg.e.forEach((ea, i) => {
      const e = map.entries[i];
      if (!e) return;
      e.planks = ea[0]; e.maxPlanks = ea[1];
      e.currentPlankHp = ea[2] * e.hpPerPlank;
      e.attackFlash = ea[3];
    });

    turrets = msg.tr.map(ta => {
      const t = new window.AutoTurret(ta[0], ta[1]);
      t.angle = ta[2]; t.ammo = ta[3]; t.maxAmmo = ta[4]; t.muzzleFlash = ta[5] ? 0.05 : 0;
      return t;
    });

    grenades = msg.gr.map(ga => {
      const g = new window.Grenade(ga[0], ga[1], ga[0], ga[1], !!ga[4]);
      g.vx = 0; g.vy = 0; g.z = ga[2]; g.fuse = ga[3];
      return g;
    });

    mines = (msg.mn || []).map(ma => {
      const m = new window.Landmine(ma[0], ma[1], null);
      m.armTimer = ma[2] ? 0.5 : 0;
      return m;
    });

    hazards = (msg.hz || []).map(ha => new window.HazardZone(ha[0], ha[1], ha[2] === 0 ? 'fire' : 'acid', ha[3], ha[4]));

    pickups = msg.pk.map(pa => {
      const pk = new window.Pickup(pa[0], pa[1], PICKUP_LIST[pa[2]] || 'scrap');
      pk.life = pa[3];
      return pk;
    });

    crates = (msg.cr || []).map(ca => {
      const c = new window.SupplyCrate(ca[0], ca[1], ca[2]);
      c.dropZ = ca[3]; c.life = ca[4];
      return c;
    });
  }

  function applyClientFxList(list) {
    for (const ev of list) {
      if (ev.k === 'sfx' && typeof window.SFX[ev.n] === 'function') window.SFX[ev.n](ev.a);
      else if (ev.k === 'ft') addFloatText(ev.x, ev.y, ev.t, ev.c, ev.s, false);
      else if (ev.k === 'pt') spawnParticles(ev.x, ev.y, ev.n, ev.c, ev.s1, ev.s2, 2, 5, ev.l, false);
      else if (ev.k === 'sp') spawnDirectionalSparks(ev.x, ev.y, ev.a, 0.7, ev.n, ev.c, ev.s, false);
      else if (ev.k === 'sh') spawnShell(ev.x, ev.y, ev.a, ev.c, false);
      else if (ev.k === 'bl') map.addBloodDecal(ev.x, ev.y, ev.r, ev.c);
      else if (ev.k === 'la') addLightningArc(ev.x1, ev.y1, ev.x2, ev.y2, ev.c, false);
      else if (ev.k === 'pg') addPingMarker(ev.x, ev.y, ev.n, ev.ci, false);
      else if (ev.k === 'st') { lightningFlash = 1.0; window.SFX.thunder(); }
      else if (ev.k === 'sw') shockwaves.push({ x: ev.x, y: ev.y, radius: 10, maxRadius: ev.r, color: ev.c, life: 0.36, maxLife: 0.36 });
      else if (ev.k === 'ex') {
        map.addScorchDecal(ev.x, ev.y, ev.r * 0.62);
        shockwaves.push({ x: ev.x, y: ev.y, radius: 12, maxRadius: ev.r, color: ev.c, life: 0.35, maxLife: 0.35 });
        dynamicLights.push({ x: ev.x, y: ev.y, radius: ev.r * 2.2, color: 'rgba(255, 160, 60, 0.9)', life: 0.25, maxLife: 0.25 });
        addShake(11);
      } else if (ev.k === 'sl') slashArcs.push({ x: ev.x, y: ev.y, angle: ev.a, radius: 68, life: 0.16, maxLife: 0.16 });
      else if (ev.k === 'lt') dynamicLights.push({ x: ev.x, y: ev.y, radius: ev.r, color: ev.c, life: ev.l, maxLife: ev.l });
      else if (ev.k === 'bn') showBanner(ev.t, ev.s, false);
      else if (ev.k === 'ac') unlockAchievement(ev.id, false);
    }
  }

  // ===== MAIN UPDATE =====
  function update(dt) {
    gameTime += dt;

    for (const r of rainDrops) {
      r.x -= r.speed * 0.22 * dt;
      r.y += r.speed * dt;
      if (r.y > map.height) { r.y = -20; r.x = Math.random() * map.width; }
      if (r.x < 0) r.x += map.width;
    }
    for (const f of fogWisps) {
      f.x += f.speed * dt;
      if (f.x - f.r > map.width) f.x = -f.r;
    }

    // Storm lightning flash decay
    if (lightningFlash > 0) lightningFlash = Math.max(0, lightningFlash - dt * 2.4);

    if (state !== 'playing') return;
    if (Net.mode === 'solo' && shopOpen) return;

    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) dom.waveBanner.classList.add('hidden');
    }

    if (hurtFlashTimer > 0) { hurtFlashTimer -= dt; dom.vignette.classList.add('hurt'); }
    else dom.vignette.classList.remove('hurt');

    crosshairSpread = Math.max(0, crosshairSpread - 42 * dt);

    const me = getMyPlayer();
    const viewW = canvas.width;
    const viewH = canvas.height;
    mouse.worldX = mouse.screenX - viewW / 2 + camera.x;
    mouse.worldY = mouse.screenY - viewH / 2 + camera.y;
    if (me) dom.vignette.classList.toggle('low-hp', !me.dead && me.hp <= me.maxHp * 0.3);

    if (Net.mode === 'client') {
      updateClientMode(dt, viewW, viewH);
      return;
    }

    // Storm thunder & lightning event
    stormTimer -= dt;
    if (stormTimer <= 0) {
      stormTimer = 18 + Math.random() * 14;
      lightningFlash = 1.0;
      window.SFX.thunder();
      queueFx({ k: 'st' });
    }

    // Generator cooldown
    if (map.generatorCd > 0) map.generatorCd = Math.max(0, map.generatorCd - dt);

    // Local input snapshot
    if (me) {
      me.input.w = !chatTyping && !!(keys['KeyW'] || keys['ArrowUp']);
      me.input.s = !chatTyping && !!(keys['KeyS'] || keys['ArrowDown']);
      me.input.a = !chatTyping && !!(keys['KeyA'] || keys['ArrowLeft']);
      me.input.d = !chatTyping && !!(keys['KeyD'] || keys['ArrowRight']);
      me.input.e = !chatTyping && !!keys['KeyE'];
      me.input.down = !shopOpen && !chatTyping && mouse.down;
      me.input.angle = Math.atan2(mouse.worldY - me.y, mouse.worldX - me.x);
      me.input.wx = mouse.worldX;
      me.input.wy = mouse.worldY;
    }

    // Update Players
    for (const p of players) {
      if (p.dead) continue;
      if (p.invuln > 0) p.invuln -= dt;
      if (p.fireCd > 0) p.fireCd -= dt;
      if (p.meleeCd > 0) p.meleeCd -= dt;
      if (p.dashCd > 0) p.dashCd -= dt;
      if (p.abilityCd > 0) p.abilityCd = Math.max(0, p.abilityCd - dt);
      if (p.adrenalineTimer > 0) p.adrenalineTimer -= dt;
      if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
      if (p.doubleDmgTimer > 0) p.doubleDmgTimer -= dt;
      if (p.frenzyTimer > 0) p.frenzyTimer -= dt;
      if (p.repairCd > 0) p.repairCd -= dt;

      const pCls = CLASSES_DATA[p.classId] || CLASSES_DATA.commando;
      if (!p.downed && pCls.regenPerSec > 0 && p.hp < p.maxHp) {
        p.hp = Math.min(p.maxHp, p.hp + pCls.regenPerSec * dt);
      }

      if (p.comboTimer > 0) {
        p.comboTimer -= dt;
        if (p.comboTimer <= 0) { p.combo = 0; p.comboTimer = 0; }
      }

      if (p.reloading) {
        p.reloadTimer -= dt;
        if (p.reloadTimer <= 0) finishReloadFor(p);
      }

      p.angle = p.input.angle;

      if (p.downed) {
        p.bleedTimer -= dt;
        let mx = (p.input.d ? 1 : 0) - (p.input.a ? 1 : 0);
        let my = (p.input.s ? 1 : 0) - (p.input.w ? 1 : 0);
        if (mx || my) {
          const len = Math.hypot(mx, my);
          p.x += (mx / len) * 62 * dt;
          p.y += (my / len) * 62 * dt;
        }
        map.resolveCircleCollision(p, true);
        if (p.bleedTimer <= 0) {
          p.dead = true; p.downed = false;
          sysChat(`☠ ${p.name} kan kaybından düştü (sonraki dalgada dönecek).`);
          checkSquadGameOver();
        }
        continue;
      }

      const moveSpeed = 235 * (1 + (p.upgrades.speed || 0) * 0.11) * (pCls.speedMult || 1) * (p.frenzyTimer > 0 ? 1.18 : 1);
      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        p.x += p.dashDirX * 670 * dt;
        p.y += p.dashDirY * 670 * dt;
        p.dashGhosts.push({ x: p.x, y: p.y, life: 0.18 });
      } else {
        let mx = (p.input.d ? 1 : 0) - (p.input.a ? 1 : 0);
        let my = (p.input.s ? 1 : 0) - (p.input.w ? 1 : 0);
        if (mx || my) {
          const len = Math.hypot(mx, my);
          p.x += (mx / len) * moveSpeed * dt;
          p.y += (my / len) * moveSpeed * dt;
          p.walkCycle = (p.walkCycle || 0) + dt * 13;
        }
      }

      map.resolveCircleCollision(p, true);

      for (let i = p.dashGhosts.length - 1; i >= 0; i--) {
        p.dashGhosts[i].life -= dt;
        if (p.dashGhosts[i].life <= 0) p.dashGhosts.splice(i, 1);
      }

      if (p.input.down) fireWeaponFor(p);

      if (p.input.e) {
        const inter = getNearestInteractableFor(p);
        if (inter && inter.type === 'revive') {
          const downedMate = inter.target;
          downedMate.reviveProg += (dt / 1.8) * (pCls.reviveMult || 1);
          downedMate.bleedTimer = Math.min(25, downedMate.bleedTimer + dt * 0.7);
          if (downedMate.reviveProg >= 1) {
            downedMate.downed = false; downedMate.reviveProg = 0;
            downedMate.hp = Math.round(downedMate.maxHp * 0.5);
            downedMate.invuln = 2.2;
            p.scrap += 30; p.score += 150; teamScore += 150;
            unlockAchievement('lifesaver');
            playSfx('pickup');
            addFloatText(downedMate.x, downedMate.y - 24, 'KALDIRILDI!', '#34d399', 15);
            addFloatText(p.x, p.y - 24, '+30 ⚙ KURTARMA', '#fbbf24', 13);
            sysChat(`💚 ${p.name}, ${downedMate.name} adlı oyuncuyu kaldırdı!`);
          }
        } else if (inter && inter.type === 'crate') {
          openSupplyCrate(p, inter.target);
        } else if (inter && inter.type === 'generator' && map.generatorCd <= 0) {
          triggerGeneratorShock(p);
        } else if (inter && inter.type === 'barricade' && p.repairCd <= 0) {
          repairEntryFor(p, inter.target);
          p.repairCd = 0.42 / (pCls.repairMult || 1);
        }
      }
    }

    for (const p of players) {
      if (p.downed && p.reviveProg > 0) {
        const beingRevived = players.some(o => o.id !== p.id && !o.dead && !o.downed && o.input.e && Math.hypot(o.x - p.x, o.y - p.y) < 76);
        if (!beingRevived) p.reviveProg = Math.max(0, p.reviveProg - dt * 0.5);
      }
    }

    // Flow Field
    flowTimer -= dt;
    if (flowTimer <= 0) {
      const standing = players.filter(p => !p.dead && !p.downed);
      if (standing.length > 0) map.updateFlowField(standing);
      flowTimer = 0.35;
    }

    // Supply Crate scheduled drop timer
    if (crateDropTimer > 0) {
      crateDropTimer -= dt;
      if (crateDropTimer <= 0) spawnSupplyCrateDrop();
    }

    // Waves
    if (!intermission) {
      if (spawnQueue.length > 0) {
        spawnTimer -= dt;
        const maxActive = Math.min(48, 12 + wave * 3 + (players.length - 1) * 5);
        if (spawnTimer <= 0 && zombies.length < maxActive) {
          spawnZombieFromQueue();
          spawnTimer = Math.max(0.25, (1.25 - wave * 0.085) / (1 + (players.length - 1) * 0.25));
        }
      } else if (zombies.length === 0) {
        intermission = true;
        intermissionTimer = 8.5;
        const waveBonus = 30 + wave * 15;
        for (const p of players) p.scrap += waveBonus;
        teamScore += 200 * wave;
        playSfx('waveClear');
        showBanner(`DALGA ${wave} TEMİZLENDİ!`, `+${waveBonus} Hurda Bonusu — Tezgaha uğra [B]`);
        dom.intermissionBar.classList.remove('hidden');
      }
    } else {
      intermissionTimer -= dt;
      dom.intermissionTimer.textContent = Math.max(1, Math.ceil(intermissionTimer));
      if (intermissionTimer <= 0) startWave(wave + 1);
    }

    for (const e of map.entries) {
      if (e.attackFlash > 0) e.attackFlash = Math.max(0, e.attackFlash - dt * 2.5);
    }

    // Update Turrets
    for (let i = turrets.length - 1; i >= 0; i--) {
      const t = turrets[i];
      if (t.fireCd > 0) t.fireCd -= dt;
      if (t.muzzleFlash > 0) t.muzzleFlash -= dt;

      let bestZ = null, bestD = t.range;
      for (const z of zombies) {
        if (z.dead) continue;
        const d = Math.hypot(z.x - t.x, z.y - t.y);
        if (d < bestD && map.hasLineOfSight(t.x, t.y, z.x, z.y)) { bestD = d; bestZ = z; }
      }
      if (bestZ) {
        t.angle = Math.atan2(bestZ.y - t.y, bestZ.x - t.x);
        if (t.fireCd <= 0 && t.ammo > 0) {
          t.fireCd = 0.22; t.ammo--; t.muzzleFlash = 0.05;
          playSfx('shoot', 'turret');
          const mx = t.x + Math.cos(t.angle) * 24;
          const my = t.y + Math.sin(t.angle) * 24;
          const owner = players.find(pl => pl.id === t.ownerId);
          const dmgLvl = owner ? (owner.upgrades.damage || 0) : 0;
          bullets.push({
            ownerId: t.ownerId, x: mx, y: my, prevX: mx, prevY: my,
            vx: Math.cos(t.angle) * 950, vy: Math.sin(t.angle) * 950,
            damage: Math.round(20 * (1 + dmgLvl * 0.14)),
            isCrit: false, pierce: 1, knockback: 85, hitIds: new Set(), life: 0.55,
            colorIdx: 1, color: '#38bdf8', width: 2,
          });
        }
      }
      if (t.ammo <= 0) {
        spawnParticles(t.x, t.y, 12, '#94a3b8', 30, 120, 2, 4, 0.45);
        addFloatText(t.x, t.y - 16, 'TARET BİTTİ', '#94a3b8', 11);
        turrets.splice(i, 1);
      }
    }

    // Update Grenades & Molotovs
    for (let i = grenades.length - 1; i >= 0; i--) {
      const g = grenades[i];
      g.update(dt, map);
      if (g.fuse <= 0) {
        const owner = players.find(pl => pl.id === g.ownerId);
        const dmgLvl = owner ? (owner.upgrades.damage || 0) : 0;
        const fireMult = owner ? ((CLASSES_DATA[owner.classId] || CLASSES_DATA.commando).fireExplodeMult || 1) : 1;
        if (g.isMolotov) {
          playSfx('molotovBreak');
          addShake(6);
          hazards.push(new window.HazardZone(g.x, g.y, 'fire', 82, 6.8, g.ownerId));
          spawnParticles(g.x, g.y, 20, '#f97316', 50, 190, 3, 6, 0.5);
        } else {
          triggerExplosion(g.x, g.y, 145, 210 * (1 + dmgLvl * 0.15) * fireMult, '#f97316', false, g.ownerId);
        }
        grenades.splice(i, 1);
      }
    }

    // Update Proximity Landmines
    for (let i = mines.length - 1; i >= 0; i--) {
      const m = mines[i];
      if (m.armTimer > 0) { m.armTimer -= dt; continue; }
      let triggered = false;
      for (const z of zombies) {
        if (!z.dead && Math.hypot(z.x - m.x, z.y - m.y) <= m.triggerRadius + z.radius * 0.5) {
          triggered = true; break;
        }
      }
      if (triggered) {
        const owner = players.find(pl => pl.id === m.ownerId);
        const dmgLvl = owner ? (owner.upgrades.damage || 0) : 0;
        triggerExplosion(m.x, m.y, 138, 225 * (1 + dmgLvl * 0.15), '#f97316', false, m.ownerId);
        mines.splice(i, 1);
      }
    }

    // Update Fire & Acid Hazards
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.life -= dt;
      h.tick -= dt;
      if (h.life <= 0) { hazards.splice(i, 1); continue; }
      if (h.tick <= 0) {
        h.tick = 0.42;
        if (h.kind === 'fire') {
          const owner = players.find(pl => pl.id === h.ownerId);
          const fireMult = owner ? ((CLASSES_DATA[owner.classId] || CLASSES_DATA.commando).fireExplodeMult || 1) : 1;
          const tickDmg = Math.round(18 * fireMult);
          for (const z of zombies) {
            if (!z.dead && Math.hypot(z.x - h.x, z.y - h.y) <= h.radius + z.radius) {
              z.burnTimer = Math.max(z.burnTimer, 3.0);
              z.burnOwnerId = h.ownerId;
              z.takeDamage(tickDmg, 0, 0);
              addFloatText(z.x, z.y - z.radius - 6, `${tickDmg}🔥`, '#fb923c', 12);
              if (z.dead) handleZombieDeath(z, h.ownerId);
            }
          }
        } else {
          for (const p of players) {
            if (!p.dead && !p.downed && Math.hypot(p.x - h.x, p.y - h.y) <= h.radius + p.radius * 0.6) {
              damagePlayer(p, 7);
            }
          }
        }
      }
    }

    // Update Acid Bolts (Spitter projectiles)
    for (let i = acidBolts.length - 1; i >= 0; i--) {
      const ab = acidBolts[i];
      ab.x += ab.vx * dt;
      ab.y += ab.vy * dt;
      ab.life -= dt;
      let hit = ab.life <= 0 || map.bulletHitsWall(ab.x, ab.y);
      if (!hit) {
        for (const p of players) {
          if (!p.dead && !p.downed && Math.hypot(p.x - ab.x, p.y - ab.y) <= p.radius + 8) {
            damagePlayer(p, 13);
            hit = true; break;
          }
        }
      }
      if (hit) {
        hazards.push(new window.HazardZone(ab.x, ab.y, 'acid', 46, 4.8, null));
        spawnParticles(ab.x, ab.y, 10, '#84cc16', 40, 140, 2, 4.5, 0.35);
        acidBolts.splice(i, 1);
      }
    }

    // Update Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.prevX = b.x; b.prevY = b.y;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.life -= dt;

      if (b.life <= 0 || map.bulletHitsWall(b.x, b.y)) {
        if (b.life > 0 && !b.isFlame) {
          spawnDirectionalSparks(b.prevX, b.prevY, Math.atan2(-b.vy, -b.vx), 1.3, 5, '#cbd5e1', 120);
        }
        bullets.splice(i, 1);
        continue;
      }

      let removed = false;
      for (const z of zombies) {
        if (z.dead || b.hitIds.has(z)) continue;
        const sx = b.x - b.prevX, sy = b.y - b.prevY;
        const segLenSq = sx * sx + sy * sy || 1;
        const t = Math.max(0, Math.min(1, ((z.x - b.prevX) * sx + (z.y - b.prevY) * sy) / segLenSq));
        const cx = b.prevX + sx * t, cy = b.prevY + sy * t;
        const hitPad = b.isFlame ? 12 : 4;
        if ((z.x - cx) ** 2 + (z.y - cy) ** 2 <= (z.radius + hitPad) ** 2) {
          b.hitIds.add(z);
          const blen = Math.hypot(b.vx, b.vy) || 1;
          z.takeDamage(b.damage, (b.vx / blen) * b.knockback, (b.vy / blen) * b.knockback);
          if (b.isFlame) {
            z.burnTimer = Math.max(z.burnTimer, 3.5);
            z.burnOwnerId = b.ownerId;
          }
          if (b.isTesla) {
            triggerTeslaChain(z, b.damage, b.chainCount, b.chainRange, b.ownerId);
          }
          if (!b.isFlame) playSfx('hit', b.isCrit);
          spawnDirectionalSparks(cx, cy, Math.atan2(b.vy, b.vx), 0.7, b.isCrit ? 9 : 4, b.isTesla ? '#38bdf8' : (b.isFlame ? '#fb923c' : (z.explodes ? '#84cc16' : '#dc2626')), 180);
          addFloatText(z.x, z.y - z.radius - 6, b.isCrit ? `${b.damage}!` : `${b.damage}`, b.isTesla ? '#7dd3fc' : (b.isCrit ? '#fde047' : '#ffffff'), b.isCrit ? 16 : 13);

          if (z.dead) handleZombieDeath(z, b.ownerId);

          b.pierce--;
          if (b.pierce <= 0) { bullets.splice(i, 1); removed = true; break; }
        }
      }
      if (removed) continue;
    }

    // Update Zombies (Walker, Runner, Brute, Exploder, Spitter, Butcher Boss!)
    const standingPlayers = players.filter(p => !p.dead && !p.downed);
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      if (z.dead) { zombies.splice(i, 1); continue; }

      if (z.hitFlash > 0) z.hitFlash -= dt;
      if (z.lungeAnim > 0) z.lungeAnim = Math.max(0, z.lungeAnim - dt * 4.5);
      if (z.attackTimer > 0) z.attackTimer -= dt;
      if (z.shockTimer > 0) z.shockTimer -= dt;
      if (z.revealed > 0) z.revealed -= dt;

      if (z.stealth) {
        for (const sp of standingPlayers) {
          const dx = z.x - sp.x, dy = z.y - sp.y;
          const d = Math.hypot(dx, dy);
          if (d < 380) {
            let diff = Math.atan2(dy, dx) - sp.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) < 0.38 || d < 95) { z.revealed = 0.25; break; }
          }
        }
      }

      // Burn DoT
      if (z.burnTimer > 0) {
        z.burnTimer -= dt;
        z.burnTick -= dt;
        if (z.burnTick <= 0) {
          z.burnTick = 0.55;
          z.takeDamage(14, 0, 0);
          addFloatText(z.x, z.y - z.radius - 6, '14🔥', '#fb923c', 12);
          if (z.dead) { handleZombieDeath(z, z.burnOwnerId); zombies.splice(i, 1); continue; }
        }
      }

      z.x += z.vx * dt; z.y += z.vy * dt;
      z.vx *= Math.pow(0.015, dt); z.vy *= Math.pow(0.015, dt);

      let nearestP = null, distToPlayer = 1e9;
      for (const sp of standingPlayers) {
        const d = Math.hypot(sp.x - z.x, sp.y - z.y);
        if (d < distToPlayer) { distToPlayer = d; nearestP = sp; }
      }

      const slowMult = z.shockTimer > 0 ? 0.45 : 1;

      // === BOSS SPECIAL ATTACKS (Charge Dash & Ground Slam) ===
      if (z.isBoss && nearestP) {
        if (z.chargeWindup > 0) {
          z.chargeWindup -= dt;
          z.angle = z.chargeAngle;
          if (z.chargeWindup <= 0) {
            z.chargeTimer = 0.52;
            playSfx('bossRoar');
            addShake(5);
          }
          map.resolveCircleCollision(z, false);
          continue;
        }
        if (z.chargeTimer > 0) {
          z.chargeTimer -= dt;
          z.x += Math.cos(z.chargeAngle) * 340 * slowMult * dt;
          z.y += Math.sin(z.chargeAngle) * 340 * slowMult * dt;
          // Boss charge smashes through any barricade in its path!
          for (const e of map.entries) {
            if (e.planks > 0 && Math.hypot(z.x - e.cx, z.y - e.cy) < z.radius + 36) {
              e.planks = 0; e.attackFlash = 1;
              playSfx('woodCrack');
              spawnParticles(e.cx, e.cy, 18, '#78350f', 90, 240, 3, 7, 0.55);
              addFloatText(e.cx, e.cy - 20, 'KASAP PARÇALADI!', '#ef4444', 15);
              if (standingPlayers.length > 0) map.updateFlowField(standingPlayers);
            }
          }
          map.resolveCircleCollision(z, false);
          for (const sp of standingPlayers) {
            if (Math.hypot(sp.x - z.x, sp.y - z.y) < sp.radius + z.radius + 8) {
              damagePlayer(sp, z.damage);
            }
          }
          continue;
        }
        z.bossSpecialCd -= dt;
        if (z.bossSpecialCd <= 0 && distToPlayer < 330) {
          z.bossSpecialCd = 4.6;
          if (distToPlayer < 130) {
            // Ground Slam AoE!
            playSfx('explosion');
            addShake(11);
            shockwaves.push({ x: z.x, y: z.y, radius: 14, maxRadius: 140, color: '#ef4444', life: 0.38, maxLife: 0.38 });
            queueFx({ k: 'sw', x: Math.round(z.x), y: Math.round(z.y), r: 140, c: '#ef4444' });
            for (const sp of standingPlayers) {
              if (Math.hypot(sp.x - z.x, sp.y - z.y) < 140) damagePlayer(sp, 22);
            }
          } else {
            // Telegraph Charge Dash!
            z.chargeWindup = 0.65;
            z.chargeAngle = Math.atan2(nearestP.y - z.y, nearestP.x - z.x);
            continue;
          }
        }
      }

      // === SPITTER RANGED ACID ATTACK ===
      if (z.ranged && nearestP) {
        z.spitCd -= dt;
        if (z.spitCd <= 0 && distToPlayer < 310 && distToPlayer > 95 && map.hasLineOfSight(z.x, z.y, nearestP.x, nearestP.y)) {
          z.spitCd = 2.8 + Math.random() * 0.9;
          const a = Math.atan2(nearestP.y - z.y, nearestP.x - z.x);
          z.angle = a;
          z.lungeAnim = 1;
          playSfx('spit');
          acidBolts.push({
            x: z.x + Math.cos(a) * 16,
            y: z.y + Math.sin(a) * 16,
            vx: Math.cos(a) * 330,
            vy: Math.sin(a) * 330,
            life: Math.min(1.0, distToPlayer / 310),
          });
        }
      }

      // Intact barricade collision check
      let attackingBarricade = null;
      for (const e of map.entries) {
        if (e.planks <= 0) continue;
        const closestX = Math.max(e.x, Math.min(z.x, e.x + e.w));
        const closestY = Math.max(e.y, Math.min(z.y, e.y + e.h));
        if (Math.hypot(z.x - closestX, z.y - closestY) <= z.radius + 14) { attackingBarricade = e; break; }
      }

      if (attackingBarricade && distToPlayer > z.radius + 33) {
        z.angle = Math.atan2(attackingBarricade.cy - z.y, attackingBarricade.cx - z.x);
        if (z.attackTimer <= 0) {
          z.attackTimer = z.attackCd;
          z.lungeAnim = 1;
          attackingBarricade.currentPlankHp -= z.barricadeDmg;
          attackingBarricade.attackFlash = 0.85;
          playSfx('woodCrack');
          spawnParticles(attackingBarricade.cx, attackingBarricade.cy, 7, '#a16207', 50, 160, 2, 4.5, 0.4);
          if (attackingBarricade.currentPlankHp <= 0) {
            attackingBarricade.planks--;
            attackingBarricade.currentPlankHp = attackingBarricade.hpPerPlank;
            spawnParticles(attackingBarricade.cx, attackingBarricade.cy, 14, '#78350f', 70, 200, 3, 6, 0.55);
            if (attackingBarricade.planks <= 0) {
              addFloatText(attackingBarricade.cx, attackingBarricade.cy - 18, 'BARİKAT KIRILDI!', '#ef4444', 14);
              addShake(4.5);
              if (standingPlayers.length > 0) map.updateFlowField(standingPlayers);
            }
          }
        }
      } else if (nearestP) {
        let dirX = 0, dirY = 0;
        if (distToPlayer < 145 && map.hasLineOfSight(z.x, z.y, nearestP.x, nearestP.y)) {
          dirX = (nearestP.x - z.x) / (distToPlayer || 1);
          dirY = (nearestP.y - z.y) / (distToPlayer || 1);
        } else {
          const flow = map.sampleFlow(z.x, z.y);
          if (flow.x !== 0 || flow.y !== 0) { dirX = flow.x; dirY = flow.y; }
          else { dirX = (nearestP.x - z.x) / (distToPlayer || 1); dirY = (nearestP.y - z.y) / (distToPlayer || 1); }
        }

        let climbMult = 1;
        for (const e of map.entries) {
          if (e.type === 'window' && e.planks === 0 &&
              z.x > e.x - 10 && z.x < e.x + e.w + 10 && z.y > e.y - 10 && z.y < e.y + e.h + 10) {
            climbMult = 0.58; break;
          }
        }
        const rangedSlow = (z.ranged && distToPlayer < 220 && map.hasLineOfSight(z.x, z.y, nearestP.x, nearestP.y)) ? 0.35 : 1;
        z.x += dirX * z.speed * climbMult * slowMult * rangedSlow * dt;
        z.y += dirY * z.speed * climbMult * slowMult * rangedSlow * dt;
        z.angle = Math.atan2(dirY, dirX);
      }

      // Separation
      for (let j = i - 1; j >= 0; j--) {
        const other = zombies[j];
        if (other.dead) continue;
        const dx = z.x - other.x, dy = z.y - other.y;
        const minDist = z.radius + other.radius - 2;
        const dSq = dx * dx + dy * dy;
        if (dSq > 0.01 && dSq < minDist * minDist) {
          const d = Math.sqrt(dSq);
          const push = (minDist - d) * 0.45;
          z.x += (dx / d) * push; z.y += (dy / d) * push;
          other.x -= (dx / d) * push; other.y -= (dy / d) * push;
        }
      }

      map.resolveCircleCollision(z, false);

      if (nearestP) {
        const fd = Math.hypot(nearestP.x - z.x, nearestP.y - z.y);
        if (fd < nearestP.radius + z.radius + 5 && z.attackTimer <= 0) {
          z.attackTimer = z.attackCd;
          z.lungeAnim = 1;
          damagePlayer(nearestP, z.damage);
        }
      }
    }

    // Update Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      pk.life -= dt;
      if (pk.life <= 0) { pickups.splice(i, 1); continue; }
      for (const p of players) {
        if (p.dead || p.downed) continue;
        if (Math.hypot(p.x - pk.x, p.y - pk.y) < p.radius + pk.radius + 10) {
          playSfx('pickup');
          if (pk.kind === 'medkit') {
            const heal = Math.min(p.maxHp - p.hp, 30); p.hp += heal;
            addFloatText(pk.x, pk.y - 16, `+${heal || 30} CAN`, '#34d399', 14);
          } else if (pk.kind === 'ammo') {
            for (const wid of window.WEAPON_ORDER) {
              const wDef = window.WEAPONS_DATA[wid]; const ws = p.weapons[wid];
              if (ws.unlocked && wDef.reserveMax !== Infinity) ws.reserve = Math.min(wDef.reserveMax, ws.reserve + Math.ceil(wDef.magSize * 1.5));
            }
            addFloatText(pk.x, pk.y - 16, '+MERMİ DOLDU', '#fbbf24', 14);
          } else if (pk.kind === 'scrap') {
            p.scrap += 45; addFloatText(pk.x, pk.y - 16, '+45 HURDA', '#fbbf24', 14);
          } else if (pk.kind === 'doubleDmg') {
            p.doubleDmgTimer = 10; addFloatText(pk.x, pk.y - 16, '2X HASAR (10sn)!', '#ef4444', 15);
          } else if (pk.kind === 'frenzy') {
            p.frenzyTimer = 10; addFloatText(pk.x, pk.y - 16, 'HIZLI ATEŞ (10sn)!', '#38bdf8', 15);
          }
          pickups.splice(i, 1);
          break;
        }
      }
    }

    // Update Supply Crates (descend + walk-over / life decay)
    for (let i = crates.length - 1; i >= 0; i--) {
      const cr = crates[i];
      if (cr.opened) { crates.splice(i, 1); continue; }
      if (cr.dropZ > 0) {
        cr.dropZ = Math.max(0, cr.dropZ - 120 * dt);
      } else {
        cr.life -= dt;
        if (cr.life <= 0) { crates.splice(i, 1); continue; }
        for (const p of players) {
          if (!p.dead && !p.downed && Math.hypot(p.x - cr.x, p.y - cr.y) < p.radius + cr.radius + 8) {
            openSupplyCrate(p, cr);
            break;
          }
        }
      }
    }

    updateVisualEffects(dt);
    updateCamera(dt, viewW, viewH);
    updateHUD();

    if (Net.mode === 'host') {
      netStateTimer -= dt;
      if (netStateTimer <= 0) { netStateTimer = 0.04; Net.broadcast(buildStatePacket()); }
      if (fxQueue.length > 0) { Net.broadcast({ t: 'fx', list: fxQueue }); fxQueue = []; }
    }
  }

  function updateClientMode(dt, viewW, viewH) {
    const me = getMyPlayer();
    const lerpFactor = Math.min(1, dt * 18);
    for (const p of players) {
      const moved = Math.hypot(p.tx - p.x, p.ty - p.y);
      p.x += (p.tx - p.x) * lerpFactor;
      p.y += (p.ty - p.y) * lerpFactor;
      if (moved > 1.2) p.walkCycle = (p.walkCycle || 0) + dt * 13;
      if (p.id === myPlayerId && !p.dead) {
        p.angle = Math.atan2(mouse.worldY - p.y, mouse.worldX - p.x);
      } else {
        let diff = p.tAngle - p.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.angle += diff * lerpFactor;
      }
    }
    const standingCl = players.filter(p => !p.dead && !p.downed);
    for (const z of zombies) {
      z.x += (z.tx - z.x) * lerpFactor;
      z.y += (z.ty - z.y) * lerpFactor;
      if (z.revealed > 0) z.revealed -= dt;
      if (z.stealth) {
        for (const sp of standingCl) {
          const dx = z.x - sp.x, dy = z.y - sp.y;
          const d = Math.hypot(dx, dy);
          if (d < 380) {
            let diff = Math.atan2(dy, dx) - sp.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) < 0.38 || d < 95) { z.revealed = 0.25; break; }
          }
        }
      }
    }
    for (const cr of crates) {
      if (cr.dropZ > 0) cr.dropZ = Math.max(0, cr.dropZ - 120 * dt);
    }

    netInputTimer -= dt;
    if (netInputTimer <= 0 && me) {
      netInputTimer = 0.033;
      Net.sendToHost({
        t: 'input',
        w: !chatTyping && !!(keys['KeyW'] || keys['ArrowUp']),
        s: !chatTyping && !!(keys['KeyS'] || keys['ArrowDown']),
        a: !chatTyping && !!(keys['KeyA'] || keys['ArrowLeft']),
        d: !chatTyping && !!(keys['KeyD'] || keys['ArrowRight']),
        e: !chatTyping && !!keys['KeyE'],
        dn: !shopOpen && !chatTyping && mouse.down,
        ang: Number(me.angle.toFixed(2)),
        wx: Math.round(mouse.worldX),
        wy: Math.round(mouse.worldY),
      });
    }

    // Update Supply Crates (descend + walk-over / life decay)
    for (let i = crates.length - 1; i >= 0; i--) {
      const cr = crates[i];
      if (cr.opened) { crates.splice(i, 1); continue; }
      if (cr.dropZ > 0) {
        cr.dropZ = Math.max(0, cr.dropZ - 120 * dt);
      } else {
        cr.life -= dt;
        if (cr.life <= 0) { crates.splice(i, 1); continue; }
        for (const p of players) {
          if (!p.dead && !p.downed && Math.hypot(p.x - cr.x, p.y - cr.y) < p.radius + cr.radius + 8) {
            openSupplyCrate(p, cr);
            break;
          }
        }
      }
    }

    updateVisualEffects(dt);
    updateCamera(dt, viewW, viewH);
    updateHUD();
  }

  function updateVisualEffects(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.08, dt); pt.vy *= Math.pow(0.08, dt);
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.vx *= Math.pow(0.02, dt); s.vy *= Math.pow(0.02, dt);
      s.rot += s.vrot * dt; s.vrot *= Math.pow(0.05, dt);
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
    for (let i = lightningArcs.length - 1; i >= 0; i--) {
      lightningArcs[i].life -= dt;
      if (lightningArcs[i].life <= 0) lightningArcs.splice(i, 1);
    }
    for (let i = pings.length - 1; i >= 0; i--) {
      pings[i].life -= dt;
      if (pings[i].life <= 0) pings.splice(i, 1);
    }
    for (let i = dynamicLights.length - 1; i >= 0; i--) {
      dynamicLights[i].life -= dt;
      if (dynamicLights[i].life <= 0) dynamicLights.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y += ft.vy * dt; ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
  }

  function updateCamera(dt, viewW, viewH) {
    let focus = getMyPlayer();
    if (focus && focus.dead) focus = players.find(p => !p.dead) || focus;
    if (focus) {
      const lookX = (mouse.screenX - viewW / 2) * 0.12;
      const lookY = (mouse.screenY - viewH / 2) * 0.12;
      const targetCamX = Math.max(viewW * 0.35, Math.min(map.width - viewW * 0.35, focus.x + lookX));
      const targetCamY = Math.max(viewH * 0.35, Math.min(map.height - viewH * 0.35, focus.y + lookY));
      camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8.5);
      camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8.5);
    }
    if (camera.shake > 0.1) {
      camera.shakeX = (Math.random() - 0.5) * camera.shake * 2;
      camera.shakeY = (Math.random() - 0.5) * camera.shake * 2;
      camera.shake *= Math.pow(0.002, dt);
    } else { camera.shake = 0; camera.shakeX = 0; camera.shakeY = 0; }
  }

  // ===== RENDERING =====
  function render() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const me = getMyPlayer();
    const camX = (me ? camera.x : 840) + camera.shakeX;
    const camY = (me ? camera.y : 580) + camera.shakeY;

    ctx.save();
    ctx.translate(w / 2 - camX, h / 2 - camY);

    // 1. World Map
    const interact = state === 'playing' && me ? getNearestInteractableFor(me) : null;
    map.draw(ctx, gameTime, interact && interact.type === 'barricade' ? interact.target.id : null);

    // 2. Floor Hazards (Molotov Fire Pools & Spitter Acid Pools) + Landmines
    for (const hz of hazards) hz.draw(ctx, gameTime);
    for (const mn of mines) mn.draw(ctx, gameTime);

    // 3. Shells, Pickups, Crates, Turrets, Grenades, Zombies
    for (const s of shells) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.life);
      ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.fillStyle = s.color; ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }
    for (const cr of crates) cr.draw(ctx, gameTime);
    for (const p of pickups) p.draw(ctx, gameTime);
    for (const t of turrets) t.draw(ctx);
    for (const g of grenades) g.draw(ctx, gameTime);
    for (const z of zombies) z.draw(ctx, gameTime);

    // 4. All Players
    for (const p of players) {
      if (p.dead) continue;
      for (const gh of p.dashGhosts) {
        ctx.save();
        ctx.globalAlpha = (gh.life / 0.18) * 0.45;
        ctx.fillStyle = COLORS[p.colorIdx % COLORS.length].tag;
        ctx.beginPath(); ctx.arc(gh.x, gh.y, p.radius, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      drawPlayer(ctx, p);
    }

    // 5. Slash Arcs
    for (const sl of slashArcs) {
      ctx.save();
      const alpha = sl.life / sl.maxLife;
      ctx.strokeStyle = `rgba(254, 240, 138, ${alpha})`;
      ctx.lineWidth = 10 * alpha; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.radius, sl.angle - 1.05, sl.angle + 1.05); ctx.stroke();
      ctx.restore();
    }

    // 6. Glowing Multi-Layer Bullets & Acid Bolts
    const activeBullets = Net.mode === 'client' ? clientBullets : bullets;
    for (const b of activeBullets) {
      ctx.save();
      const x0 = b.vx !== undefined ? b.prevX - b.vx * 0.018 : b.prevX;
      const y0 = b.vy !== undefined ? b.prevY - b.vy * 0.018 : b.prevY;
      ctx.lineCap = 'round';
      // Outer colored glow trail
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = b.width * 2.2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(b.x, b.y); ctx.stroke();
      // Crisp bright inner core
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = Math.max(1.2, b.width * 0.72);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.restore();
    }

    const activeAcid = Net.mode === 'client' ? clientAcidBolts : acidBolts;
    for (const ab of activeAcid) {
      ctx.fillStyle = 'rgba(163, 230, 53, 0.35)';
      ctx.beginPath(); ctx.arc(ab.x, ab.y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a3e635';
      ctx.beginPath(); ctx.arc(ab.x, ab.y, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ecfccb';
      ctx.beginPath(); ctx.arc(ab.x, ab.y, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // 7. Jagged Electric Lightning Arcs (Tesla Rifle & Generator!)
    for (const la of lightningArcs) {
      drawJaggedLightning(ctx, la.x1, la.y1, la.x2, la.y2, la.color, la.life / la.maxLife);
    }

    // 8. Shockwaves & Particles
    for (const sw of shockwaves) {
      ctx.save();
      ctx.globalAlpha = sw.life / sw.maxLife;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 6 * (sw.life / sw.maxLife);
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 9. Swaying Exterior Tree Canopies (drawn over ground/entities for true depth!)
    map.drawCanopies(ctx, gameTime);

    // 10. Drifting Cold Night Fog Wisps + Slanted Rain Streaks (ONLY outside the house roof!)
    const hb = map.house;
    ctx.save();
    for (const f of fogWisps) {
      if (f.x > hb.x - 20 && f.x < hb.x + hb.w + 20 && f.y > hb.y - 20 && f.y < hb.y + hb.h + 20) continue;
      const fg = ctx.createRadialGradient(f.x, f.y, 8, f.x, f.y, f.r);
      fg.addColorStop(0, isBloodMoon() ? 'rgba(180, 90, 105, 0.09)' : 'rgba(165, 195, 225, 0.08)');
      fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = isBloodMoon() ? 'rgba(255, 165, 175, 0.25)' : 'rgba(180, 215, 255, 0.24)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (const r of rainDrops) {
      if (r.x > hb.x && r.x < hb.x + hb.w && r.y > hb.y && r.y < hb.y + hb.h) continue;
      ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
    }
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // 11. Dynamic Night / Blood Moon Lighting Pass (Multiply)
    renderLighting(camX, camY, w, h);

    // 12. Cinematic Additive Glow / Bloom Pass (makes fire, lasers, lamps, arcs & flashes POP!)
    renderBloom(camX, camY, w, h);

    // 11. World Overlays (Name tags, Pings, Float Texts, Breach Badges)
    ctx.save();
    ctx.translate(w / 2 - camX, h / 2 - camY);

    for (const pg of pings) {
      const a = Math.min(1, pg.life);
      const r = 12 + ((gameTime * 36) % 24);
      const col = COLORS[pg.colorIdx % COLORS.length].tag;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(pg.x, pg.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(pg.x, pg.y, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = '900 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(`📍 ${pg.name}`, pg.x, pg.y - 16);
      ctx.fillText(`📍 ${pg.name}`, pg.x, pg.y - 16);
      ctx.restore();
    }

    for (const p of players) {
      if (p.dead) continue;
      if (isOnline()) {
        const pal = COLORS[p.colorIdx % COLORS.length];
        ctx.save();
        ctx.font = '800 11px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        const label = p.downed ? `🩸 ${p.name} (${Math.ceil(p.bleedTimer)}s)` : p.name;
        ctx.strokeText(label, p.x, p.y - 28);
        ctx.fillStyle = p.downed ? '#fca5a5' : pal.tag;
        ctx.fillText(label, p.x, p.y - 28);

        if (p.id !== myPlayerId && !p.downed) {
          ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(p.x - 18, p.y - 22, 36, 4);
          ctx.fillStyle = pal.tag; ctx.fillRect(p.x - 18, p.y - 22, 36 * Math.max(0, p.hp / p.maxHp), 4);
        }
        if (p.downed) {
          const pulse = 0.55 + Math.sin(gameTime * 9) * 0.35;
          ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, Math.PI * 2); ctx.stroke();
          if (p.reviveProg > 0) {
            ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(p.x, p.y, 29, -Math.PI / 2, -Math.PI / 2 + p.reviveProg * Math.PI * 2); ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    for (const ft of floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.font = `900 ${ft.size}px Segoe UI, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    if (state === 'playing') {
      for (const e of map.entries) {
        if (e.attackFlash > 0.1 || e.planks === 0) {
          const pulse = 0.65 + Math.sin(gameTime * 11) * 0.35;
          ctx.save();
          ctx.globalAlpha = e.attackFlash > 0.1 ? 0.95 : pulse * 0.72;
          ctx.fillStyle = e.planks === 0 ? '#ef4444' : '#f59e0b';
          ctx.beginPath(); ctx.arc(e.cx, e.cy - 22, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = '900 12px Segoe UI, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('!', e.cx, e.cy - 21.5);
          ctx.restore();
        }
      }
    }
    ctx.restore();

    // 12. Tactical Mini-Radar
    if (state === 'playing' && radarCtx) renderRadar();

    // 13. Crosshair
    if (state === 'playing' && !shopOpen) drawCrosshair(ctx);
  }

  function drawJaggedLightning(ctx, x1, y1, x2, y2, color, alpha) {
    const segs = 6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const jx = (Math.random() - 0.5) * 20;
      const jy = (Math.random() - 0.5) * 20;
      ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function renderRadar() {
    const rw = radarCanvas.width, rh = radarCanvas.height;
    const sx = rw / map.width, sy = rh / map.height;

    // Motion-tracker dark green/slate backdrop + concentric range rings
    radarCtx.fillStyle = 'rgba(5, 14, 18, 0.94)';
    radarCtx.fillRect(0, 0, rw, rh);

    radarCtx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    radarCtx.lineWidth = 1;
    for (const rad of [22, 44, 66]) {
      radarCtx.beginPath();
      radarCtx.arc(rw / 2, rh / 2, rad, 0, Math.PI * 2);
      radarCtx.stroke();
    }
    radarCtx.beginPath();
    radarCtx.moveTo(rw / 2, 0); radarCtx.lineTo(rw / 2, rh);
    radarCtx.moveTo(0, rh / 2); radarCtx.lineTo(rw, rh / 2);
    radarCtx.stroke();

    // Rotating Motion-Tracker Radar Sweep Beam!
    const sweepAng = (gameTime * 2.1) % (Math.PI * 2);
    radarCtx.save();
    radarCtx.translate(rw / 2, rh / 2);
    radarCtx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    radarCtx.beginPath();
    radarCtx.moveTo(0, 0);
    radarCtx.arc(0, 0, 95, sweepAng - 0.55, sweepAng);
    radarCtx.closePath();
    radarCtx.fill();
    radarCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    radarCtx.lineWidth = 1.2;
    radarCtx.beginPath();
    radarCtx.moveTo(0, 0);
    radarCtx.lineTo(Math.cos(sweepAng) * 95, Math.sin(sweepAng) * 95);
    radarCtx.stroke();
    radarCtx.restore();

    // House footprint
    const hb = map.house;
    radarCtx.fillStyle = 'rgba(56, 82, 102, 0.34)';
    radarCtx.fillRect(hb.x * sx, hb.y * sy, hb.w * sx, hb.h * sy);
    radarCtx.strokeStyle = 'rgba(148, 197, 224, 0.58)';
    radarCtx.lineWidth = 1.2;
    radarCtx.strokeRect(hb.x * sx, hb.y * sy, hb.w * sx, hb.h * sy);

    // Barricades
    for (const e of map.entries) {
      radarCtx.fillStyle = e.planks === 0 ? '#ef4444' : (e.planks < e.maxPlanks ? '#f59e0b' : '#10b981');
      radarCtx.fillRect(e.cx * sx - 3, e.cy * sy - 3, 6, 6);
    }

    // Generator icon
    const gen = map.generator;
    radarCtx.fillStyle = map.generatorCd <= 0 ? '#38bdf8' : '#475569';
    radarCtx.fillRect((gen.x + gen.w / 2) * sx - 2.5, (gen.y + gen.h / 2) * sy - 2.5, 5, 5);

    // Supply Crates on Radar (pulsing gold!)
    for (const cr of crates) {
      if (cr.opened) continue;
      radarCtx.fillStyle = Math.sin(gameTime * 10) > 0 ? '#fde047' : '#f59e0b';
      radarCtx.fillRect(cr.x * sx - 3.5, cr.y * sy - 3.5, 7, 7);
    }

    // Turrets & Mines
    radarCtx.fillStyle = '#7dd3fc';
    for (const t of turrets) radarCtx.fillRect(t.x * sx - 2, t.y * sy - 2, 4, 4);
    radarCtx.fillStyle = '#fb923c';
    for (const m of mines) radarCtx.fillRect(m.x * sx - 1.5, m.y * sy - 1.5, 3, 3);

    // Zombies & Boss (stealth phantoms only blip briefly when revealed!)
    for (const z of zombies) {
      if (z.stealth && z.revealed <= 0) continue;
      if (z.isBoss) {
        radarCtx.fillStyle = '#ff2a2a';
        radarCtx.beginPath();
        radarCtx.arc(z.x * sx, z.y * sy, 4.5 + Math.sin(gameTime * 10) * 1.2, 0, Math.PI * 2);
        radarCtx.fill();
      } else {
        radarCtx.fillStyle = z.ranged ? '#c084fc' : (z.type === 'brute' ? '#f97316' : '#ef4444');
        radarCtx.fillRect(z.x * sx - 1.5, z.y * sy - 1.5, 3, 3);
      }
    }

    // Players
    for (const p of players) {
      if (p.dead) continue;
      radarCtx.fillStyle = p.downed ? '#fca5a5' : COLORS[p.colorIdx % COLORS.length].tag;
      radarCtx.beginPath();
      radarCtx.arc(p.x * sx, p.y * sy, p.id === myPlayerId ? 3.5 : 2.8, 0, Math.PI * 2);
      radarCtx.fill();
    }

    // Pings
    for (const pg of pings) {
      radarCtx.strokeStyle = '#fde047';
      radarCtx.lineWidth = 1.5;
      radarCtx.beginPath();
      radarCtx.arc(pg.x * sx, pg.y * sy, 5, 0, Math.PI * 2);
      radarCtx.stroke();
    }
  }

  function drawPlayer(ctx, p) {
    const wDef = window.WEAPONS_DATA[p.weaponId] || window.WEAPONS_DATA.pistol;
    const pal = COLORS[p.colorIdx % COLORS.length];
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.invuln > 0 && Math.floor(gameTime * 22) % 2 === 0 && p.dashTimer <= 0) ctx.globalAlpha = 0.55;
    ctx.rotate(p.angle);

    // Subtle Tactical Laser Sight extending from barrel (makes aiming feel crisp!)
    if (!p.downed) {
      const laserLen = wDef.id === 'sniper' ? 320 : (wDef.isFlame ? 115 : 195);
      const laserCol = wDef.isTesla ? 'rgba(56, 189, 248,' : (wDef.isFlame ? 'rgba(251, 146, 60,' : 'rgba(239, 68, 68,');
      const lg = ctx.createLinearGradient(wDef.barrelLen + 6, 2, wDef.barrelLen + laserLen, 2);
      lg.addColorStop(0, `${laserCol} 0.42)`);
      lg.addColorStop(1, `${laserCol} 0)`);
      ctx.strokeStyle = lg;
      ctx.lineWidth = wDef.id === 'sniper' ? 1.6 : 1.1;
      ctx.beginPath();
      ctx.moveTo(wDef.barrelLen + 6, 2);
      ctx.lineTo(wDef.barrelLen + laserLen, 2);
      ctx.stroke();
    }

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath(); ctx.ellipse(-2, 4, 17, 15, 0, 0, Math.PI * 2); ctx.fill();

    // Animated stepping boots
    const step = Math.sin(p.walkCycle || 0) * 5.2;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(step, -6.5, 5.5, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(-step, 6.5, 5.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tactical Survival Backpack behind shoulders
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-15, -10, 9, 20);
    ctx.strokeRect(-15, -10, 9, 20);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-13.5, -7, 3, 14);

    // Tactical Jacket & Armor Vest
    ctx.fillStyle = p.downed ? '#7f1d1d' : pal.fill;
    ctx.strokeStyle = p.downed ? '#fca5a5' : pal.stroke;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-1, 0, 11.5, 15.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Shoulder pads & chest rig straps
    if (!p.downed) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(-5, -11, 8, 22);
      ctx.fillStyle = pal.tag;
      ctx.fillRect(-4, -14, 6, 4);
      ctx.fillRect(-4, 10, 6, 4);

      // Arms & Hands gripping weapon
      ctx.fillStyle = '#f1c27d';
      ctx.beginPath(); ctx.arc(10, 8, 4.3, 0, Math.PI * 2); ctx.arc(15, 2.5, 4.1, 0, Math.PI * 2); ctx.fill();

      // Custom Detailed Weapon Art for all 6 weapons!
      if (wDef.id === 'pistol') {
        ctx.fillStyle = '#475569'; ctx.fillRect(8, -0.5, 15, 5);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(10, 0, 12, 2);
      } else if (wDef.id === 'shotgun') {
        ctx.fillStyle = '#78350f'; ctx.fillRect(2, -1, 12, 6); // wood stock
        ctx.fillStyle = '#334155'; ctx.fillRect(12, -1.5, 18, 6.5); // heavy barrel
        ctx.fillStyle = '#92400e'; ctx.fillRect(17, 0.5, 8, 5); // pump grip
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(14, -1, 16, 2);
      } else if (wDef.id === 'rifle') {
        ctx.fillStyle = '#1e293b'; ctx.fillRect(4, -1.5, 24, 6.5);
        ctx.fillStyle = '#475569'; ctx.fillRect(13, 4, 6, 5); // curved mag peek
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(26, 0, 8, 3.2); // muzzle brake
        ctx.fillStyle = '#0f172a'; ctx.fillRect(10, -0.5, 9, 2); // rail
      } else if (wDef.id === 'sniper') {
        ctx.fillStyle = '#334155'; ctx.fillRect(1, -1.5, 22, 6);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(21, 0, 18, 3); // long heavy barrel
        ctx.fillStyle = '#475569'; ctx.fillRect(10, -4, 12, 3.5); // scope body
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(20, -3.5, 2.5, 2.5); // blue optic lens glint
      } else if (wDef.id === 'flamethrower') {
        ctx.fillStyle = '#b91c1c'; ctx.fillRect(4, -3.5, 15, 8.5); // red pressurized fuel tank
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(7, -2.5, 3, 6.5); // yellow hazard stripe
        ctx.fillStyle = '#475569'; ctx.fillRect(18, -1, 13, 5); // nozzle pipe
        // Flickering blue pilot flame always lit!
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(33, 1.5, 2.8 + Math.sin(gameTime * 35) * 0.8, 0, Math.PI * 2); ctx.fill();
      } else if (wDef.id === 'tesla') {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(4, -2.5, 22, 8);
        ctx.fillStyle = '#0284c7'; ctx.fillRect(10, -1.5, 11, 6); // glowing coils
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(12, -1, 2, 5); ctx.fillRect(16, -1, 2, 5);
        // Forked energy prongs
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(26, -2.5, 8, 2); ctx.fillRect(26, 3.5, 8, 2);
        // Idle electric spark between prongs
        if (Math.sin(gameTime * 28) > 0.2) {
          ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(33, -1.5); ctx.lineTo(31, 1); ctx.lineTo(33, 3.5); ctx.stroke();
        }
      }

      // Dramatic Starburst Muzzle Flash
      if (p.muzzleFlash > 0) {
        const mx = wDef.barrelLen + 11;
        ctx.fillStyle = wDef.isTesla ? '#38bdf8' : '#fb923c';
        ctx.beginPath();
        ctx.moveTo(mx - 4, 2); ctx.lineTo(mx + wDef.muzzleSize * 0.9, 2);
        ctx.lineTo(mx + 2, -wDef.muzzleSize * 0.4); ctx.lineTo(mx + 4, 2);
        ctx.lineTo(mx + 2, wDef.muzzleSize * 0.4 + 4);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(mx + 1, 2, wDef.muzzleSize * 0.28, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Radial-shaded Head + Tactical Beanie / Headset
    const headG = ctx.createRadialGradient(2.5, -2, 1, 0, 0, 10);
    headG.addColorStop(0, '#fbd3a2');
    headG.addColorStop(1, '#c68d57');
    ctx.fillStyle = headG;
    ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(-1.8, 0, 9.2, Math.PI * 0.52, Math.PI * 1.48); ctx.fill();
    // Tactical headset earcups
    ctx.fillStyle = '#475569';
    ctx.fillRect(-3.5, -10.5, 5, 3);
    ctx.fillRect(-3.5, 7.5, 5, 3);

    ctx.restore();

    if (p.reloading && !p.downed) {
      const progress = Net.mode === 'client' ? (p.reloadPct || 0) : (1 - p.reloadTimer / Math.max(0.01, p.reloadTotal));
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(p.x, p.y, 24, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // Cinematic Additive Bloom Pass — makes lamps, fire, lightning, muzzle flashes & boss eyes POP!
  function renderBloom(camX, camY, w, h) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(w / 2 - camX, h / 2 - camY);

    // Soft warm ceiling & porch lamp bloom halos
    for (const l of map.lights) {
      const flk = 1 - Math.sin(gameTime * 13 + l.x) * l.flicker;
      const r = l.radius * 0.38 * flk;
      const g = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, r);
      g.addColorStop(0, l.warm ? 'rgba(255, 200, 120, 0.14)' : 'rgba(180, 225, 255, 0.11)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(l.x, l.y, r, 0, Math.PI * 2); ctx.fill();
    }

    // Subtle Volumetric Flashlight Glare Cone
    for (const p of players) {
      if (p.dead || p.downed) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const vg = ctx.createRadialGradient(18, 0, 4, 18, 0, 235);
      vg.addColorStop(0, 'rgba(255, 248, 220, 0.13)');
      vg.addColorStop(0.5, 'rgba(220, 240, 255, 0.05)');
      vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.arc(12, 0, 235, -0.26, 0.26); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Dynamic flashes (muzzle flash, explosions, generator shock)
    for (const dl of dynamicLights) {
      const a = (dl.life / dl.maxLife) * 0.42;
      const g = ctx.createRadialGradient(dl.x, dl.y, 3, dl.x, dl.y, dl.radius * 0.65);
      g.addColorStop(0, dl.color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(dl.x, dl.y, dl.radius * 0.65, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Molotov fire pools & toxic acid pools subtle glow
    for (const hz of hazards) {
      const g = ctx.createRadialGradient(hz.x, hz.y, 6, hz.x, hz.y, hz.radius * 1.45);
      g.addColorStop(0, hz.kind === 'fire' ? 'rgba(255, 130, 35, 0.26)' : 'rgba(132, 204, 22, 0.16)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(hz.x, hz.y, hz.radius * 1.45, 0, Math.PI * 2); ctx.fill();
    }

    // Generator ready glow
    if (map.generatorCd <= 0) {
      const gx = map.generator.x + map.generator.w / 2;
      const gy = map.generator.y + map.generator.h / 2;
      const gg = ctx.createRadialGradient(gx, gy, 4, gx, gy, 65);
      gg.addColorStop(0, `rgba(56, 189, 248, ${0.18 + Math.sin(gameTime * 6) * 0.08})`);
      gg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(gx, gy, 65, 0, Math.PI * 2); ctx.fill();
    }

    // Lightning arcs glow halo
    for (const la of lightningArcs) {
      const a = (la.life / la.maxLife) * 0.5;
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = la.color; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(la.x1, la.y1); ctx.lineTo(la.x2, la.y2); ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function renderLighting(camX, camY, w, h) {
    const scale = 0.5;
    const lw = Math.max(1, Math.floor(w * scale));
    const lh = Math.max(1, Math.floor(h * scale));
    if (lightCanvas.width !== lw || lightCanvas.height !== lh) { lightCanvas.width = lw; lightCanvas.height = lh; }

    // Base ambient (shifts crimson on Blood Moon Boss waves, flashes bright blue-white on storm lightning!)
    lightCtx.globalCompositeOperation = 'source-over';
    if (lightningFlash > 0.15) {
      const f = Math.min(1, lightningFlash);
      const v = Math.round(115 + f * 135);
      lightCtx.fillStyle = `rgb(${v}, ${v + 5}, ${Math.min(255, v + 25)})`;
    } else {
      lightCtx.fillStyle = isBloodMoon() ? '#854d58' : '#62738c';
    }
    lightCtx.fillRect(0, 0, lw, lh);

    lightCtx.save();
    lightCtx.scale(scale, scale);
    lightCtx.translate(w / 2 - camX, h / 2 - camY);
    lightCtx.globalCompositeOperation = 'lighter';

    // House ceiling lamps
    for (const l of map.lights) {
      const flk = 1 - Math.sin(gameTime * 13 + l.x) * l.flicker;
      const r = l.radius * flk;
      const g = lightCtx.createRadialGradient(l.x, l.y, 12, l.x, l.y, r);
      g.addColorStop(0, 'rgba(255, 224, 175, 0.58)');
      g.addColorStop(0.55, 'rgba(255, 200, 140, 0.22)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = g;
      lightCtx.beginPath(); lightCtx.arc(l.x, l.y, r, 0, Math.PI * 2); lightCtx.fill();
    }

    // Fire hazards cast glowing orange light!
    for (const hz of hazards) {
      const g = lightCtx.createRadialGradient(hz.x, hz.y, 8, hz.x, hz.y, hz.radius * 2.1);
      g.addColorStop(0, hz.kind === 'fire' ? 'rgba(255, 165, 70, 0.72)' : 'rgba(163, 230, 53, 0.45)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = g;
      lightCtx.beginPath(); lightCtx.arc(hz.x, hz.y, hz.radius * 2.1, 0, Math.PI * 2); lightCtx.fill();
    }

    // Standing players' flashlights
    for (const p of players) {
      if (p.dead) continue;
      const selfG = lightCtx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 130);
      selfG.addColorStop(0, 'rgba(255, 248, 225, 0.6)');
      selfG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = selfG;
      lightCtx.beginPath(); lightCtx.arc(p.x, p.y, 130, 0, Math.PI * 2); lightCtx.fill();

      if (!p.downed) {
        lightCtx.save();
        lightCtx.translate(p.x, p.y);
        lightCtx.rotate(p.angle);
        const beamLen = 400;
        const beamG = lightCtx.createRadialGradient(16, 0, 8, 16, 0, beamLen);
        beamG.addColorStop(0, 'rgba(255, 250, 220, 0.82)');
        beamG.addColorStop(0.55, 'rgba(235, 245, 255, 0.34)');
        beamG.addColorStop(1, 'rgba(0, 0, 0, 0)');
        lightCtx.fillStyle = beamG;
        lightCtx.beginPath(); lightCtx.moveTo(10, 0); lightCtx.arc(10, 0, beamLen, -0.34, 0.34); lightCtx.closePath(); lightCtx.fill();
        lightCtx.restore();
      }
    }

    for (const dl of dynamicLights) {
      const a = dl.life / dl.maxLife;
      const g = lightCtx.createRadialGradient(dl.x, dl.y, 4, dl.x, dl.y, dl.radius);
      g.addColorStop(0, dl.color); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.save(); lightCtx.globalAlpha = a; lightCtx.fillStyle = g;
      lightCtx.beginPath(); lightCtx.arc(dl.x, dl.y, dl.radius, 0, Math.PI * 2); lightCtx.fill();
      lightCtx.restore();
    }

    for (const z of zombies) {
      if (!z.explodes && !z.isBoss && z.burnTimer <= 0) continue;
      const rad = z.isBoss ? 120 : 72;
      const col = z.burnTimer > 0 ? 'rgba(251, 146, 60, 0.5)' : (z.isBoss ? 'rgba(239, 68, 68, 0.48)' : 'rgba(163, 230, 53, 0.45)');
      const g = lightCtx.createRadialGradient(z.x, z.y, 4, z.x, z.y, rad);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lightCtx.fillStyle = g;
      lightCtx.beginPath(); lightCtx.arc(z.x, z.y, rad, 0, Math.PI * 2); lightCtx.fill();
    }

    lightCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(lightCanvas, 0, 0, w, h);
    ctx.restore();
  }

  function drawCrosshair(ctx) {
    const me = getMyPlayer();
    const x = mouse.screenX, y = mouse.screenY;
    const gap = 6 + crosshairSpread * 0.5, len = 8;
    ctx.save();
    ctx.strokeStyle = (me && me.reloading) ? '#fbbf24' : 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - gap - len, y); ctx.lineTo(x - gap, y);
    ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + len, y);
    ctx.moveTo(x, y - gap - len); ctx.lineTo(x, y - gap);
    ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + len);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ===== HUD & SHOP UI =====
  function buildWeaponHotbar() {
    const me = getMyPlayer();
    if (!me) return;
    dom.weaponHotbar.innerHTML = '';
    for (const id of window.WEAPON_ORDER) {
      const def = window.WEAPONS_DATA[id];
      const st = me.weapons[id];
      const slot = document.createElement('div');
      slot.className = `weapon-slot${me.weaponId === id ? ' active' : ''}${!st.unlocked ? ' locked' : ''}`;
      slot.dataset.id = id;
      slot.innerHTML = `
        <div class="ws-top"><span>[${def.slot}]</span><span>${st.unlocked ? '' : '🔒'}</span></div>
        <div class="ws-name">${def.shortName}</div>
        <div class="ws-ammo">${st.unlocked ? `${st.mag} / ${st.reserve === Infinity ? '∞' : st.reserve}` : `${def.cost} ⚙`}</div>
      `;
      slot.addEventListener('click', () => {
        if (state === 'playing' && st.unlocked) requestSwitchWeapon(id);
      });
      dom.weaponHotbar.appendChild(slot);
    }
  }

  function updateHUD() {
    const me = getMyPlayer();
    if (!me) return;

    const hpPct = Math.max(0, Math.min(100, (me.hp / me.maxHp) * 100));
    dom.hpBar.style.width = `${hpPct}%`;
    dom.hpBar.classList.toggle('healthy', hpPct > 55);
    dom.hpBar.classList.toggle('warn', hpPct <= 55 && hpPct > 28);
    dom.hpText.textContent = me.dead ? 'ÖLDÜ (Sonraki Dalga)' : (me.downed ? `YARALI (${Math.ceil(me.bleedTimer)}s)` : `${Math.ceil(me.hp)} / ${me.maxHp}`);

    const dashPct = Net.mode === 'client' ? (me.dashPct != null ? me.dashPct * 100 : 100) : (me.dashCd <= 0 ? 100 : (1 - me.dashCd / me.dashMaxCd) * 100);
    dom.dashBar.style.width = `${dashPct}%`;

    dom.scrapCount.textContent = me.scrap;
    dom.killCount.textContent = isOnline() ? teamKills : me.kills;
    dom.scoreCount.textContent = teamScore;
    dom.waveNumber.textContent = wave;
    dom.bloodMoonTag.classList.toggle('hidden', !isBloodMoon());
    dom.zombiesLeft.textContent = Net.mode === 'client' ? clientRemainingZombies : (zombies.length + spawnQueue.length);

    // Boss HP Bar
    const boss = zombies.find(z => z.isBoss && !z.dead && z.hp > 0);
    if (boss) {
      dom.bossBarWrap.classList.remove('hidden');
      dom.bossHpText.textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp}`;
      dom.bossHpFill.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      dom.bossBarWrap.classList.add('hidden');
    }

    // Kill Combo Pill
    if (me.combo >= 2 && me.comboTimer > 0) {
      dom.comboBox.classList.remove('hidden');
      const bonusPct = Math.min(150, Math.floor(me.combo / 5) * 25);
      dom.comboText.textContent = bonusPct > 0 ? `🔥 ${me.combo}x KOMBO (+%${bonusPct})` : `🔥 ${me.combo}x KOMBO`;
      dom.comboTimerFill.style.width = `${Math.max(0, (me.comboTimer / me.comboMaxTime) * 100)}%`;
    } else {
      dom.comboBox.classList.add('hidden');
    }

    // Downed Banner
    if (me.downed && !me.dead) {
      dom.downedBanner.classList.remove('hidden');
      dom.downedSub.textContent = `Takım arkadaşın seni [E] ile kaldırabilir — ${Math.ceil(me.bleedTimer)} sn`;
    } else if (me.dead && state === 'playing') {
      dom.downedBanner.classList.remove('hidden');
      dom.downedSub.textContent = 'Takım arkadaşlarını izliyorsun — sonraki dalgada tekrar doğacaksın!';
    } else {
      dom.downedBanner.classList.add('hidden');
    }

    // Context Prompt
    const inter = state === 'playing' ? getNearestInteractableFor(me) : null;
    if (inter) {
      dom.contextPrompt.classList.remove('hidden');
      if (inter.type === 'revive') dom.contextPromptText.textContent = `${inter.target.name} Kaldır (Basılı Tut)`;
      else if (inter.type === 'crate') dom.contextPromptText.textContent = '📦 İkmal Sandığını Aç (+90 Hurda & Mühimmat)';
      else if (inter.type === 'generator') {
        dom.contextPromptText.textContent = map.generatorCd <= 0
          ? '⚡ Jeneratör Şok Dalgasını Ateşle!'
          : `⚡ Jeneratör Şarj Oluyor (${Math.ceil(map.generatorCd)} sn)`;
      } else if (inter.type === 'barricade') {
        const e = inter.target;
        dom.contextPromptText.textContent = `${e.name} Onar (${e.planks}/${e.maxPlanks}) [+${(CLASSES_DATA[me.classId] || CLASSES_DATA.commando).repairScrap || 10} Hurda]`;
      } else {
        dom.contextPromptText.textContent = 'Tezgahı Aç (Silah & Geliştirme)';
      }
    } else {
      dom.contextPrompt.classList.add('hidden');
    }

    // Buff badge
    if (me.adrenalineTimer > 0) {
      dom.activeBuffBadge.classList.remove('hidden');
      dom.activeBuffText.textContent = `⚡ ADRENALİN ${Math.ceil(me.adrenalineTimer)}s`;
    } else if (me.doubleDmgTimer > 0) {
      dom.activeBuffBadge.classList.remove('hidden');
      dom.activeBuffText.textContent = `2X HASAR ${Math.ceil(me.doubleDmgTimer)}s`;
    } else if (me.frenzyTimer > 0) {
      dom.activeBuffBadge.classList.remove('hidden');
      dom.activeBuffText.textContent = `⚡ HIZLI ATEŞ ${Math.ceil(me.frenzyTimer)}s`;
    } else {
      dom.activeBuffBadge.classList.add('hidden');
    }

    // Squad Panel & Chat
    const online = isOnline();
    dom.squadPanel.classList.toggle('hidden', !online);
    dom.btnRoomCopy.classList.toggle('hidden', !online);
    dom.chatBox.classList.toggle('hidden', !online);
    if (online) {
      dom.hudRoomCode.textContent = Net.roomCode;
      dom.hudPing.textContent = Net.mode === 'host' ? 'HOST' : `${Net.pingMs || '--'} ms`;
      dom.squadList.innerHTML = players.map(p => {
        const pal = COLORS[p.colorIdx % COLORS.length];
        const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
        const stTxt = p.dead ? 'ÖLDÜ' : (p.downed ? 'YARALI' : `${Math.ceil(p.hp)}`);
        return `<div class="squad-row">
          <span class="squad-dot" style="background:${pal.tag}"></span>
          <span class="squad-name" style="color:${p.id === myPlayerId ? '#fff' : '#cbd5e1'}">${escapeHtml(p.name)}</span>
          <div class="squad-hp-track"><div class="squad-hp-fill${p.downed ? ' downed' : ''}" style="width:${p.dead ? 0 : pct}%"></div></div>
          <span class="squad-status">${stTxt}</span>
        </div>`;
      }).join('');
    }

    dom.barricadeSummary.innerHTML = map.entries.map(e => {
      const cls = e.planks === 0 ? 'broken' : (e.planks < e.maxPlanks ? 'damaged' : '');
      return `<span class="b-dot ${cls}" title="${e.name}: ${e.planks}/${e.maxPlanks}"></span>`;
    }).join('');

    // Utilities & Class Ability [C]
    const myCls = CLASSES_DATA[me.classId] || CLASSES_DATA.commando;
    dom.abilityIcon.textContent = myCls.abilityIcon;
    dom.abilityName.textContent = myCls.abilityName;
    const abRatio = Net.mode === 'client' ? (me.abilityPct || 0) : (me.abilityCd > 0 ? me.abilityCd / Math.max(1, me.abilityMaxCd) : 0);
    dom.cdAbility.style.height = `${abRatio * 100}%`;
    dom.slotAbility.classList.toggle('empty', abRatio > 0.01);

    dom.grenadeCount.textContent = me.grenades;
    dom.molotovCount.textContent = me.molotovs;
    dom.mineCount.textContent = me.mines;
    dom.turretCount.textContent = me.turretKits;
    dom.slotGrenade.classList.toggle('empty', me.grenades <= 0);
    dom.slotMolotov.classList.toggle('empty', me.molotovs <= 0);
    dom.slotMine.classList.toggle('empty', me.mines <= 0);
    dom.slotTurret.classList.toggle('empty', me.turretKits <= 0);
    const meleeRatio = Net.mode === 'client' ? (me.meleePct || 0) : (me.meleeCd > 0 ? me.meleeCd / me.meleeMaxCd : 0);
    dom.cdMelee.style.height = `${meleeRatio * 100}%`;

    // Active Weapon Ammo
    const wDef = window.WEAPONS_DATA[me.weaponId] || window.WEAPONS_DATA.pistol;
    const wSt = me.weapons[me.weaponId];
    dom.activeWeaponName.textContent = wDef.name;
    dom.ammoMag.textContent = wSt.mag;
    dom.ammoReserve.textContent = wSt.reserve === Infinity ? '∞' : wSt.reserve;
    dom.ammoReadout.classList.toggle('low', wSt.mag <= Math.ceil(wDef.magSize * 0.25));

    if (me.reloading) { dom.reloadHint.textContent = 'ŞARJÖR DEĞİŞİYOR...'; dom.reloadHint.classList.add('reloading'); }
    else if (wSt.mag === 0 && wSt.reserve === 0) { dom.reloadHint.textContent = 'Mermi yok — [B] Mağaza'; dom.reloadHint.classList.add('reloading'); }
    else { dom.reloadHint.textContent = 'Şarjör: [R]'; dom.reloadHint.classList.remove('reloading'); }

    const slots = dom.weaponHotbar.children;
    for (let i = 0; i < slots.length; i++) {
      const wid = window.WEAPON_ORDER[i];
      const st = me.weapons[wid];
      const ammoEl = slots[i].querySelector('.ws-ammo');
      if (ammoEl && st.unlocked) ammoEl.textContent = `${st.mag} / ${st.reserve === Infinity ? '∞' : st.reserve}`;
    }

    if (shopOpen) renderShop();
  }

  function flashShopBtn(btn) {
    if (!btn) return;
    btn.classList.add('flash-ok');
    setTimeout(() => btn.classList.remove('flash-ok'), 220);
  }

  function requestBuy(category, id) {
    const me = getMyPlayer();
    if (!me) return;
    if (shopRefs) {
      const refMap = category === 'weapon' ? shopRefs.weapons : (category === 'supply' ? shopRefs.supplies : shopRefs.upgrades);
      if (refMap && refMap[id]) flashShopBtn(refMap[id].btn);
    }
    if (isAuthority()) {
      if (processShopBuy(me, category, id)) { buildWeaponHotbar(); renderShop(); updateHUD(); }
    } else {
      Net.sendToHost({ t: 'action', act: 'buy', cat: category, id });
    }
  }

  let shopRefs = null;

  const SHOP_SUPPLIES = [
    { id: 'medkit', title: 'İlk Yardım Kiti', desc: 'Canını +50 yeniler.', cost: 45, canBuy: (me) => me.hp < me.maxHp, fullLabel: 'Can Dolu' },
    { id: 'grenade', title: 'El Bombası (+2)', desc: 'G ile fırlatılır, geniş alanda patlar.', cost: 55, canBuy: (me) => me.grenades < 6, fullLabel: 'Maks (6)' },
    { id: 'molotov', title: 'Molotof Kokteyli (+2)', desc: 'F ile atılır; yerde 6.8 sn yanan ateş havuzu açar!', cost: 60, canBuy: (me) => me.molotovs < 5, fullLabel: 'Maks (5)' },
    { id: 'mine', title: 'Kara Mayını (+2)', desc: 'Q ile kapı önüne kur! Zombi basınca patlar.', cost: 50, canBuy: (me) => me.mines < 6, fullLabel: 'Maks (6)' },
    { id: 'turret', title: 'Otomatik Taret (+1)', desc: 'T ile eve kur! Zombileri otomatik vurur.', cost: 135, canBuy: (me) => me.turretKits < 3, fullLabel: 'Maks (3)' },
    { id: 'repairAll', title: 'Tüm Barikatları Onar', desc: 'Evin 6 pencere ve kapısını anında tam barikatlar!', cost: 75, canBuy: () => map.entries.some(e => e.planks < e.maxPlanks), fullLabel: 'Hepsi Sağlam' },
  ];

  function ensureShopBuilt() {
    if (shopRefs) return;
    shopRefs = { weapons: {}, supplies: {}, upgrades: {} };

    dom.shopWeapons.innerHTML = '';
    for (const id of window.WEAPON_ORDER) {
      const def = window.WEAPONS_DATA[id];
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <span class="shop-item-title">[${def.slot}] ${def.name}</span>
            <span class="shop-item-lvl hidden"></span>
          </div>
          <p class="shop-item-desc">${def.desc}</p>
        </div>
        <button class="shop-buy-btn" type="button"></button>
      `;
      const btn = card.querySelector('button');
      const lvl = card.querySelector('.shop-item-lvl');
      btn.addEventListener('click', () => requestBuy('weapon', id));
      dom.shopWeapons.appendChild(card);
      shopRefs.weapons[id] = { btn, lvl };
    }

    dom.shopSupplies.innerHTML = '';
    for (const sup of SHOP_SUPPLIES) {
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div>
          <div class="shop-item-top"><span class="shop-item-title">${sup.title}</span></div>
          <p class="shop-item-desc">${sup.desc}</p>
        </div>
        <button class="shop-buy-btn" type="button"></button>
      `;
      const btn = card.querySelector('button');
      btn.addEventListener('click', () => requestBuy('supply', sup.id));
      dom.shopSupplies.appendChild(card);
      shopRefs.supplies[sup.id] = { btn };
    }

    dom.shopUpgrades.innerHTML = '';
    for (const up of window.UPGRADES_CATALOG) {
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <span class="shop-item-title">${up.name}</span>
            <span class="shop-item-lvl"></span>
          </div>
          <p class="shop-item-desc">${up.desc}</p>
        </div>
        <button class="shop-buy-btn" type="button"></button>
      `;
      const btn = card.querySelector('button');
      const lvl = card.querySelector('.shop-item-lvl');
      btn.addEventListener('click', () => requestBuy('upgrade', up.id));
      dom.shopUpgrades.appendChild(card);
      shopRefs.upgrades[up.id] = { btn, lvl };
    }
  }

  function renderShop() {
    const me = getMyPlayer();
    if (!me) return;
    ensureShopBuilt();

    dom.shopScrapCount.textContent = me.scrap;
    dom.shopSubText.textContent = isOnline()
      ? 'Online Co-op: Mağaza açıkken oyun devam eder — takım arkadaşların seni korusun!'
      : 'Oyun duraklatıldı — Hurdalarınla silah, mühimmat ve geliştirme al.';

    for (const id of window.WEAPON_ORDER) {
      const def = window.WEAPONS_DATA[id];
      const st = me.weapons[id];
      const ref = shopRefs.weapons[id];
      let btnText = '', disabled = false, owned = false;
      if (!st.unlocked) { btnText = `Satın Al (${def.cost} ⚙)`; disabled = me.scrap < def.cost; }
      else if (def.reserveMax === Infinity) { btnText = 'Sahipsin (Sınırsız)'; disabled = true; owned = true; }
      else if (st.reserve >= def.reserveMax) { btnText = 'Mermi Dolu'; disabled = true; owned = true; }
      else { btnText = `+${def.ammoPack} Mermi (${def.ammoCost} ⚙)`; disabled = me.scrap < def.ammoCost; }

      if (st.unlocked) {
        ref.lvl.classList.remove('hidden');
        ref.lvl.textContent = `${st.mag}/${st.reserve === Infinity ? '∞' : st.reserve}`;
      } else {
        ref.lvl.classList.add('hidden');
      }
      ref.btn.textContent = btnText;
      ref.btn.disabled = disabled;
      ref.btn.classList.toggle('owned', owned);
    }

    for (const sup of SHOP_SUPPLIES) {
      const ref = shopRefs.supplies[sup.id];
      const can = sup.canBuy(me);
      ref.btn.textContent = can ? `Satın Al (${sup.cost} ⚙)` : sup.fullLabel;
      ref.btn.disabled = !can || me.scrap < sup.cost;
      ref.btn.classList.toggle('owned', !can);
    }

    for (const up of window.UPGRADES_CATALOG) {
      const ref = shopRefs.upgrades[up.id];
      const lvl = me.upgrades[up.id] || 0;
      const maxed = lvl >= up.maxLevel;
      const cost = up.baseCost + lvl * up.stepCost;
      ref.lvl.textContent = `Sv. ${lvl}/${up.maxLevel}`;
      ref.btn.textContent = maxed ? 'MAKS SEVİYE' : `Yükselt (${cost} ⚙)`;
      ref.btn.disabled = maxed || me.scrap < cost;
      ref.btn.classList.toggle('owned', maxed);
    }
  }

  function openShop() {
    if (state !== 'playing' && state !== 'paused') return;
    if (state === 'paused') { dom.pauseScreen.classList.add('hidden'); state = 'playing'; }
    shopOpen = true; mouse.down = false;
    dom.shopScreen.classList.remove('hidden');
    renderShop();
  }

  function closeShop() {
    if (!shopOpen) return;
    shopOpen = false;
    dom.shopScreen.classList.add('hidden');
  }

  function togglePause() {
    if (shopOpen) { closeShop(); return; }
    if (state === 'playing') {
      mouse.down = false;
      dom.pauseTitle.textContent = isOnline() ? 'ONLINE MENÜ' : 'OYUN DURAKLATILDI';
      dom.btnRestartPause.classList.toggle('hidden', Net.mode === 'client');
      if (!isOnline()) state = 'paused';
      dom.pauseScreen.classList.toggle('hidden');
    } else if (state === 'paused') {
      dom.pauseScreen.classList.add('hidden');
      state = 'playing';
    }
  }

  // ===== ACTION DISPATCHERS =====
  function requestSwitchWeapon(id) {
    if (isAuthority()) switchWeaponFor(getMyPlayer(), id);
    else Net.sendToHost({ t: 'action', act: 'weapon', id });
  }
  function requestReload() {
    if (isAuthority()) startReloadFor(getMyPlayer());
    else Net.sendToHost({ t: 'action', act: 'reload' });
  }
  function requestDash() {
    const dx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
    const dy = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
    if (isAuthority()) doDashFor(getMyPlayer(), dx, dy);
    else Net.sendToHost({ t: 'action', act: 'dash', dx, dy });
  }
  function requestMelee() {
    if (isAuthority()) doMeleeFor(getMyPlayer());
    else Net.sendToHost({ t: 'action', act: 'melee' });
  }
  function requestAbility() {
    if (isAuthority()) useClassAbilityFor(getMyPlayer());
    else Net.sendToHost({ t: 'action', act: 'ability' });
  }
  function requestGrenade() {
    if (isAuthority()) throwGrenadeFor(getMyPlayer(), mouse.worldX, mouse.worldY);
    else Net.sendToHost({ t: 'action', act: 'grenade', wx: Math.round(mouse.worldX), wy: Math.round(mouse.worldY) });
  }
  function requestMolotov() {
    if (isAuthority()) throwMolotovFor(getMyPlayer(), mouse.worldX, mouse.worldY);
    else Net.sendToHost({ t: 'action', act: 'molotov', wx: Math.round(mouse.worldX), wy: Math.round(mouse.worldY) });
  }
  function requestMine() {
    if (isAuthority()) placeMineFor(getMyPlayer());
    else Net.sendToHost({ t: 'action', act: 'mine' });
  }
  function requestTurret() {
    if (isAuthority()) deployTurretFor(getMyPlayer());
    else Net.sendToHost({ t: 'action', act: 'turret' });
  }
  function requestPing() {
    const me = getMyPlayer();
    if (!me) return;
    if (isAuthority()) addPingMarker(mouse.worldX, mouse.worldY, me.name, me.colorIdx, true);
    else Net.sendToHost({ t: 'action', act: 'ping', wx: Math.round(mouse.worldX), wy: Math.round(mouse.worldY) });
  }
  function requestSkipWave() {
    if (!intermission) return;
    if (isAuthority()) startWave(wave + 1);
    else Net.sendToHost({ t: 'action', act: 'skipWave' });
  }

  // ===== ONLINE LOBBY & NET BINDINGS =====
  function setLobbyStatus(msg, type = 'info') {
    dom.lobbyStatus.textContent = msg;
    dom.lobbyStatus.className = `lobby-status ${type}`;
    dom.lobbyStatus.classList.remove('hidden');
  }

  function renderLobbyPlayers(list, code, isHost) {
    dom.lobbySetup.classList.add('hidden');
    dom.lobbyRoom.classList.remove('hidden');
    dom.lobbyRoomCode.textContent = code;
    dom.lobbyPlayerCount.textContent = `${list.length} / 4`;
    dom.btnLobbyStart.classList.toggle('hidden', !isHost);
    dom.lobbyGuestWait.classList.toggle('hidden', isHost);

    dom.lobbyPlayerList.innerHTML = list.map(lp => {
      const pal = COLORS[lp.colorIdx % COLORS.length];
      const cls = CLASSES_DATA[lp.classId] || CLASSES_DATA.commando;
      return `<div class="lobby-player-row">
        <div class="lp-left">
          <span class="squad-dot" style="background:${pal.tag}; width:12px; height:12px;"></span>
          <span>${escapeHtml(lp.name)} ${lp.id === Net.myId ? '(Sen)' : ''}</span>
          <span class="lp-badge" style="background:rgba(56,189,248,0.16);color:#bae6fd">${cls.icon} ${cls.name}</span>
        </div>
        ${lp.isHost ? '<span class="lp-badge">👑 KURUCU</span>' : '<span class="lp-badge" style="background:rgba(16,185,129,0.2);color:#6ee7b7">HAZIR</span>'}
      </div>`;
    }).join('');
  }

  function getInviteUrl() {
    return `${window.location.origin + window.location.pathname}?oda=${Net.roomCode}`;
  }

  async function copyText(str, btn, originalLabel) {
    try {
      await navigator.clipboard.writeText(str);
      btn.textContent = '✓ Kopyalandı!';
      setTimeout(() => { btn.textContent = originalLabel; }, 1600);
    } catch (_) { window.prompt('Kopyalamak için Ctrl+C yap:', str); }
  }

  Net.on('status', (msg, type) => setLobbyStatus(msg, type));
  Net.on('lobby', (list, code, isHost) => renderLobbyPlayers(list, code, isHost));

  Net.on('playerJoin', (info, conn) => {
    sysChat(`🟢 ${info.name} odaya katıldı!`);
    if (state === 'playing' || state === 'gameover') {
      const newP = createPlayer(info.id, info.name, info.colorIdx, info.classId || 'commando');
      newP.scrap = 70 + (wave - 1) * 40;
      players.push(newP);
      conn.send({ t: 'start', roomCode: Net.roomCode });
      setTimeout(() => { if (state === 'playing') Net.sendTo(info.id, buildStatePacket()); }, 150);
    }
  });

  Net.on('playerLeave', (info) => {
    sysChat(`🔴 ${info.name} odadan ayrıldı.`);
    if (state === 'playing') {
      players = players.filter(p => p.id !== info.id);
      if (players.length > 0) checkSquadGameOver();
    }
  });

  Net.on('clientInput', (peerId, msg) => {
    const p = players.find(pl => pl.id === peerId);
    if (!p) return;
    p.input.w = !!msg.w; p.input.s = !!msg.s; p.input.a = !!msg.a; p.input.d = !!msg.d;
    p.input.e = !!msg.e; p.input.down = !!msg.dn;
    p.input.angle = typeof msg.ang === 'number' ? msg.ang : p.input.angle;
    p.input.wx = typeof msg.wx === 'number' ? msg.wx : p.x;
    p.input.wy = typeof msg.wy === 'number' ? msg.wy : p.y;
  });

  Net.on('clientAction', (peerId, msg) => {
    const p = players.find(pl => pl.id === peerId);
    if (!p) return;
    if (msg.act === 'fire') {
      if (typeof msg.ang === 'number') { p.input.angle = msg.ang; p.angle = msg.ang; }
      fireWeaponFor(p);
    } else if (msg.act === 'weapon') switchWeaponFor(p, msg.id);
    else if (msg.act === 'reload') startReloadFor(p);
    else if (msg.act === 'dash') doDashFor(p, msg.dx || 0, msg.dy || 0);
    else if (msg.act === 'melee') doMeleeFor(p);
    else if (msg.act === 'ability') useClassAbilityFor(p);
    else if (msg.act === 'grenade') throwGrenadeFor(p, msg.wx, msg.wy);
    else if (msg.act === 'molotov') throwMolotovFor(p, msg.wx, msg.wy);
    else if (msg.act === 'mine') placeMineFor(p);
    else if (msg.act === 'turret') deployTurretFor(p);
    else if (msg.act === 'ping') addPingMarker(msg.wx, msg.wy, p.name, p.colorIdx, true);
    else if (msg.act === 'interact') {
      const inter = getNearestInteractableFor(p);
      const pCls = CLASSES_DATA[p.classId] || CLASSES_DATA.commando;
      if (inter && inter.type === 'crate') openSupplyCrate(p, inter.target);
      else if (inter && inter.type === 'generator' && map.generatorCd <= 0) triggerGeneratorShock(p);
      else if (inter && inter.type === 'barricade' && p.repairCd <= 0) {
        repairEntryFor(p, inter.target);
        p.repairCd = 0.42 / (pCls.repairMult || 1);
      }
    }
    else if (msg.act === 'buy') {
      if (processShopBuy(p, msg.cat, msg.id)) {
        Net.sendTo(peerId, buildStatePacket());
        if (fxQueue.length > 0) { Net.broadcast({ t: 'fx', list: fxQueue }); fxQueue = []; }
      }
    }
    else if (msg.act === 'skipWave' && intermission) startWave(wave + 1);
  });

  Net.on('gameStart', () => {
    window.SFX.init();
    myPlayerId = Net.myId;
    map.clearDecals();
    map.resetBarricades(0);
    clientZombiesByUid.clear();
    zombies = []; grenades = []; mines = []; hazards = []; turrets = []; pickups = []; crates = [];
    clientBullets = []; clientAcidBolts = [];
    players = Net.lobbyPlayers.map(lp => createPlayer(lp.id, lp.name, lp.colorIdx, lp.classId || 'commando'));
    dom.startScreen.classList.add('hidden');
    dom.lobbyScreen.classList.add('hidden');
    dom.gameoverScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    dom.shopScreen.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    shopOpen = false;
    state = 'playing';
    buildWeaponHotbar();
    updateHUD();
  });

  Net.on('state', (msg) => { if (state === 'playing') applyClientState(msg); });
  Net.on('fx', (list) => { if (state === 'playing') applyClientFxList(list); });
  Net.on('chat', (pkt) => appendChat(pkt.name, pkt.text, pkt.colorIdx));
  Net.on('gameover', (msg) => triggerGameOver(msg));

  Net.on('restart', () => {
    map.clearDecals(); map.resetBarricades(0);
    clientZombiesByUid.clear();
    zombies = []; grenades = []; mines = []; hazards = []; turrets = []; pickups = []; crates = [];
    clientBullets = []; clientAcidBolts = [];
    dom.chatMessages.innerHTML = '';
    dom.gameoverScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    dom.shopScreen.classList.add('hidden');
    shopOpen = false;
    state = 'playing';
    buildWeaponHotbar();
  });

  Net.on('hostDisconnected', () => {
    returnToMenu();
    openLobbyScreen();
    setLobbyStatus('Oda kurucusu bağlantıyı kapattı.', 'error');
  });

  function startSoloGame() {
    Net.disconnect();
    window.SFX.init();
    dom.startScreen.classList.add('hidden');
    dom.lobbyScreen.classList.add('hidden');
    dom.gameoverScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    dom.shopScreen.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    state = 'playing';
    resetMatch();
  }

  function startOnlineHostMatch() {
    window.SFX.init();
    dom.startScreen.classList.add('hidden');
    dom.lobbyScreen.classList.add('hidden');
    dom.gameoverScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    dom.shopScreen.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    dom.chatMessages.innerHTML = '';
    state = 'playing';
    resetMatch();
    Net.broadcast({ t: 'start', roomCode: Net.roomCode });
    Net.broadcast(buildStatePacket());
    sysChat(`🏠 Oda ${Net.roomCode} başladı! Arkadaşların kodla sonradan katılabilir.`);
  }

  function restartActiveGame() {
    if (Net.mode === 'host') {
      dom.gameoverScreen.classList.add('hidden');
      dom.pauseScreen.classList.add('hidden');
      dom.chatMessages.innerHTML = '';
      state = 'playing';
      resetMatch();
      Net.broadcast({ t: 'restart' });
      Net.broadcast(buildStatePacket());
      sysChat('🔄 Yeni oyun başladı!');
    } else if (Net.mode === 'solo') {
      startSoloGame();
    }
  }

  function openLobbyScreen() {
    dom.inputPlayerName.value = Net.myName;
    dom.startScreen.classList.add('hidden');
    dom.hud.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    dom.gameoverScreen.classList.add('hidden');
    dom.lobbyScreen.classList.remove('hidden');
    if (!Net.connected) {
      dom.lobbySetup.classList.remove('hidden');
      dom.lobbyRoom.classList.add('hidden');
      dom.lobbyStatus.classList.add('hidden');
    }
    state = 'lobby';
  }

  function returnToMenu() {
    Net.disconnect();
    shopOpen = false; chatTyping = false; mouse.down = false;
    dom.hud.classList.add('hidden');
    dom.lobbyScreen.classList.add('hidden');
    dom.shopScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    dom.gameoverScreen.classList.add('hidden');
    dom.startScreen.classList.remove('hidden');
    state = 'menu';
  }

  // ===== INPUT HANDLERS =====
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', e => { mouse.screenX = e.clientX; mouse.screenY = e.clientY; });

  canvas.addEventListener('mousedown', e => {
    window.SFX.init();
    if (state !== 'playing' || shopOpen || chatTyping) return;
    if (e.button === 0) {
      mouse.down = true;
      const me = getMyPlayer();
      if (me) {
        mouse.worldX = mouse.screenX - canvas.width / 2 + camera.x;
        mouse.worldY = mouse.screenY - canvas.height / 2 + camera.y;
        me.angle = Math.atan2(mouse.worldY - me.y, mouse.worldX - me.x);
      }
      if (isAuthority()) fireWeaponFor(me);
      else if (me) Net.sendToHost({ t: 'action', act: 'fire', ang: Number(me.angle.toFixed(2)) });
    } else if (e.button === 2) {
      requestMelee();
    }
  });

  window.addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('wheel', e => {
    const me = getMyPlayer();
    if (state !== 'playing' || shopOpen || !me) return;
    const unlocked = window.WEAPON_ORDER.filter(id => me.weapons[id].unlocked);
    if (unlocked.length <= 1) return;
    const idx = unlocked.indexOf(me.weaponId);
    const next = unlocked[(idx + (e.deltaY > 0 ? 1 : unlocked.length - 1)) % unlocked.length];
    requestSwitchWeapon(next);
  }, { passive: true });

  window.addEventListener('keydown', e => {
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
      if (e.code === 'Escape' && chatTyping) {
        chatTyping = false;
        dom.chatForm.classList.add('hidden');
        dom.chatHint.classList.remove('hidden');
        dom.chatInput.blur();
      }
      return;
    }

    keys[e.code] = true;

    if (e.code === 'KeyM') {
      const muted = window.SFX.toggleMute();
      dom.btnMute.textContent = muted ? '🔇' : '🔊';
      return;
    }

    if (e.code === 'KeyB') {
      if (state === 'playing' || state === 'paused') {
        if (shopOpen) closeShop(); else openShop();
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (state === 'playing' || state === 'paused') togglePause();
      return;
    }

    if (state !== 'playing' || shopOpen) return;

    if (e.code === 'KeyY' && isOnline()) {
      e.preventDefault(); e.stopPropagation();
      chatTyping = true;
      dom.chatForm.classList.remove('hidden');
      dom.chatHint.classList.add('hidden');
      setTimeout(() => { dom.chatInput.value = ''; dom.chatInput.focus(); }, 0);
      return;
    }

    if (e.code === 'KeyR') requestReload();
    else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); requestDash(); }
    else if (e.code === 'KeyV') requestMelee();
    else if (e.code === 'KeyC') requestAbility();
    else if (e.code === 'KeyG') requestGrenade();
    else if (e.code === 'KeyF') requestMolotov();
    else if (e.code === 'KeyQ') requestMine();
    else if (e.code === 'KeyT') requestTurret();
    else if (e.code === 'KeyX') requestPing();
    else if (e.code === 'Digit1') requestSwitchWeapon('pistol');
    else if (e.code === 'Digit2') requestSwitchWeapon('shotgun');
    else if (e.code === 'Digit3') requestSwitchWeapon('rifle');
    else if (e.code === 'Digit4') requestSwitchWeapon('sniper');
    else if (e.code === 'Digit5') requestSwitchWeapon('flamethrower');
    else if (e.code === 'Digit6') requestSwitchWeapon('tesla');
    else if (e.code === 'KeyE') {
      const me = getMyPlayer();
      const inter = getNearestInteractableFor(me);
      if (inter && inter.type === 'workbench') openShop();
      else if (!isAuthority()) Net.sendToHost({ t: 'action', act: 'interact' });
      else if (inter && inter.type === 'crate') openSupplyCrate(me, inter.target);
      else if (inter && inter.type === 'generator' && map.generatorCd <= 0) triggerGeneratorShock(me);
      else if (inter && inter.type === 'barricade' && me.repairCd <= 0) {
        const pCls = CLASSES_DATA[me.classId] || CLASSES_DATA.commando;
        repairEntryFor(me, inter.target);
        me.repairCd = 0.42 / (pCls.repairMult || 1);
      }
    } else if (e.code === 'Enter' && intermission) requestSkipWave();
  });

  window.addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
    mouse.down = false;
  });

  window.addEventListener('keyup', e => { keys[e.code] = false; });

  dom.chatForm.addEventListener('submit', e => {
    e.preventDefault();
    const txt = dom.chatInput.value.trim();
    if (txt) Net.sendChat(txt);
    dom.chatInput.value = '';
    chatTyping = false;
    dom.chatForm.classList.add('hidden');
    dom.chatHint.classList.remove('hidden');
    dom.chatInput.blur();
  });

  dom.btnStart.addEventListener('click', startSoloGame);
  dom.btnOnlineOpen.addEventListener('click', openLobbyScreen);
  dom.btnLobbyBack.addEventListener('click', returnToMenu);
  dom.btnLobbyLeave.addEventListener('click', () => {
    Net.disconnect();
    dom.lobbyRoom.classList.add('hidden');
    dom.lobbySetup.classList.remove('hidden');
    dom.lobbyStatus.classList.add('hidden');
  });

  dom.btnCreateRoom.addEventListener('click', async () => {
    dom.btnCreateRoom.disabled = true;
    await Net.hostRoom(dom.inputPlayerName.value);
    dom.btnCreateRoom.disabled = false;
  });

  dom.btnJoinRoom.addEventListener('click', async () => {
    dom.btnJoinRoom.disabled = true;
    await Net.joinRoom(dom.inputRoomCode.value, dom.inputPlayerName.value);
    dom.btnJoinRoom.disabled = false;
  });

  dom.inputRoomCode.addEventListener('keydown', e => { if (e.key === 'Enter') dom.btnJoinRoom.click(); });
  dom.btnCopyCode.addEventListener('click', () => copyText(Net.roomCode, dom.btnCopyCode, '📋 Kodu Kopyala'));
  dom.btnCopyLink.addEventListener('click', () => copyText(getInviteUrl(), dom.btnCopyLink, '🔗 Davet Linki'));
  dom.btnRoomCopy.addEventListener('click', () => copyText(getInviteUrl(), dom.btnRoomCopy, `🌐 ODA: ${Net.roomCode} 📋`));

  dom.btnLobbyStart.addEventListener('click', startOnlineHostMatch);
  dom.btnRestart.addEventListener('click', restartActiveGame);
  dom.btnRestartPause.addEventListener('click', restartActiveGame);
  dom.btnBackMenu.addEventListener('click', returnToMenu);
  dom.btnGoMenu.addEventListener('click', returnToMenu);
  dom.btnResume.addEventListener('click', () => { dom.pauseScreen.classList.add('hidden'); if (state === 'paused') state = 'playing'; });
  dom.btnPause.addEventListener('click', togglePause);
  dom.btnShop.addEventListener('click', () => shopOpen ? closeShop() : openShop());
  dom.btnPauseShop.addEventListener('click', openShop);
  dom.btnCloseShop.addEventListener('click', closeShop);
  dom.btnOpenShopInter.addEventListener('click', openShop);
  dom.btnSkipWave.addEventListener('click', requestSkipWave);
  dom.btnMute.addEventListener('click', () => {
    const muted = window.SFX.toggleMute();
    dom.btnMute.textContent = muted ? '🔇' : '🔊';
  });

  function checkInviteParam() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('oda');
    if (code && code.trim()) {
      openLobbyScreen();
      dom.inputRoomCode.value = code.trim().toUpperCase();
      setLobbyStatus(`Davet kodu algılandı: ${code.trim().toUpperCase()} — "KATIL" butonuna tıkla!`, 'info');
    }
  }

  loadHighScore();
  loadAchievements();
  renderClassPickers();
  checkInviteParam();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
