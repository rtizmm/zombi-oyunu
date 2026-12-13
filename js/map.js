// Safehouse 2D Map v3.0 — Pre-baked High-Detail Procedural Textures, AO Shadows, Furniture, Props & Flow-Field AI
class SafehouseMap {
  constructor() {
    this.width = 1680;
    this.height = 1160;
    this.tileSize = 40;
    this.cols = Math.floor(this.width / this.tileSize);
    this.rows = Math.floor(this.height / this.tileSize);

    // House footprint
    this.house = { x: 360, y: 240, w: 960, h: 680 };

    // Solid walls (block movement AND bullets)
    this.walls = [
      // North exterior wall (gaps at 520..600 and 1000..1080)
      { x: 360, y: 240, w: 160, h: 20, exterior: true },
      { x: 600, y: 240, w: 400, h: 20, exterior: true },
      { x: 1080, y: 240, w: 240, h: 20, exterior: true },
      // South exterior wall (gaps at 520..600 and 960..1040)
      { x: 360, y: 900, w: 160, h: 20, exterior: true },
      { x: 600, y: 900, w: 360, h: 20, exterior: true },
      { x: 1040, y: 900, w: 280, h: 20, exterior: true },
      // West exterior wall (gap at 520..600)
      { x: 360, y: 260, w: 20, h: 260, exterior: true },
      { x: 360, y: 600, w: 20, h: 300, exterior: true },
      // East exterior wall (gap at 520..600)
      { x: 1300, y: 260, w: 20, h: 260, exterior: true },
      { x: 1300, y: 600, w: 20, h: 300, exterior: true },
      // Interior divider walls
      { x: 800, y: 260, w: 18, h: 120, exterior: false },
      { x: 800, y: 540, w: 18, h: 120, exterior: false },
      { x: 800, y: 800, w: 18, h: 100, exterior: false },
      { x: 380, y: 660, w: 140, h: 18, exterior: false },
      { x: 680, y: 660, w: 120, h: 18, exterior: false },
    ];

    // Low furniture cover (blocks movement, lets bullets fly OVER!)
    this.furniture = [
      { x: 470, y: 390, w: 126, h: 46, kind: 'sofa', label: 'Koltuk' },
      { x: 638, y: 396, w: 66, h: 40, kind: 'table', label: 'Sehpa' },
      { x: 960, y: 385, w: 158, h: 52, kind: 'counter', label: 'Mutfak Adası' },
      { x: 405, y: 742, w: 112, h: 78, kind: 'bed', label: 'Yatak' },
      { x: 1140, y: 775, w: 120, h: 48, kind: 'workbench', label: 'Tezgah [B]' },
      { x: 842, y: 278, w: 72, h: 42, kind: 'generator', label: 'Jeneratör [E]' },
    ];

    this.workbench = this.furniture[4];
    this.generator = this.furniture[5];
    this.generatorCd = 0;
    this.generatorMaxCd = 38;

    // Warm interior ceiling lamps + porch lanterns
    this.lights = [
      { x: 585, y: 450, radius: 275, color: 'rgba(255, 206, 130, 0.28)', flicker: 0.035, warm: true },
      { x: 1060, y: 440, radius: 275, color: 'rgba(215, 238, 255, 0.24)', flicker: 0.015, warm: false },
      { x: 585, y: 785, radius: 245, color: 'rgba(255, 190, 110, 0.24)', flicker: 0.055, warm: true },
      { x: 1065, y: 745, radius: 265, color: 'rgba(255, 214, 145, 0.28)', flicker: 0.025, warm: true },
      // Exterior porch lanterns (dim warm pool outside front/back doors!)
      { x: 1000, y: 942, radius: 135, color: 'rgba(255, 180, 95, 0.22)', flicker: 0.07, warm: true },
      { x: 1340, y: 560, radius: 125, color: 'rgba(255, 180, 95, 0.20)', flicker: 0.06, warm: true },
    ];

    // Exterior trees & foliage clusters
    this.trees = [
      { x: 118, y: 118, r: 50, seed: 1.1 }, { x: 260, y: 92, r: 40, seed: 2.4 },
      { x: 1465, y: 112, r: 54, seed: 3.7 }, { x: 1568, y: 242, r: 44, seed: 4.2 },
      { x: 132, y: 992, r: 54, seed: 5.1 }, { x: 248, y: 1068, r: 38, seed: 6.3 },
      { x: 1485, y: 1012, r: 50, seed: 7.4 }, { x: 1580, y: 892, r: 40, seed: 8.2 },
      { x: 830, y: 78, r: 42, seed: 9.5 }, { x: 145, y: 420, r: 38, seed: 10.1 },
      { x: 1525, y: 438, r: 42, seed: 11.3 }, { x: 138, y: 740, r: 46, seed: 12.6 },
    ];

    // Exterior reflective rain puddles
    this.puddles = [
      { x: 250, y: 560, rx: 46, ry: 26 },
      { x: 1440, y: 720, rx: 52, ry: 30 },
      { x: 760, y: 1030, rx: 58, ry: 24 },
      { x: 1180, y: 130, rx: 48, ry: 25 },
      { x: 480, y: 140, rx: 40, ry: 22 },
    ];

    this.resetBarricades(0);

    // Pathfinding buffers
    this.distGrid = new Float32Array(this.cols * this.rows);
    this.flowX = new Float32Array(this.cols * this.rows);
    this.flowY = new Float32Array(this.cols * this.rows);
    this.staticBlocked = new Uint8Array(this.cols * this.rows);
    this._bakeStaticGrid();

    // Offscreen floor decal canvas (blood, scorch marks, shattered glass)
    this.decalCanvas = document.createElement('canvas');
    this.decalCanvas.width = this.width;
    this.decalCanvas.height = this.height;
    this.decalCtx = this.decalCanvas.getContext('2d');

    // Offscreen pre-baked static terrain & house floor texture (high detail, zero per-frame cost!)
    this.staticCanvas = document.createElement('canvas');
    this.staticCanvas.width = this.width;
    this.staticCanvas.height = this.height;
    this._bakeStaticVisuals();
  }

  _seededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  _bakeStaticVisuals() {
    const ctx = this.staticCanvas.getContext('2d');
    const rand = this._seededRand(20261213);

    // 1. Rich Night Lawn / Yard Base
    const bgGrad = ctx.createRadialGradient(840, 580, 260, 840, 580, 1080);
    bgGrad.addColorStop(0, '#1c2b21');
    bgGrad.addColorStop(0.65, '#142018');
    bgGrad.addColorStop(1, '#0c140f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Organic soil & moss dappled patches
    for (let i = 0; i < 260; i++) {
      const x = rand() * this.width;
      const y = rand() * this.height;
      if (x > 340 && x < 1340 && y > 220 && y < 940) continue;
      const r = 18 + rand() * 52;
      ctx.fillStyle = rand() < 0.5 ? 'rgba(11, 20, 14, 0.34)' : 'rgba(35, 52, 36, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.6 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine grass blade tufts
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 950; i++) {
      const x = rand() * this.width;
      const y = rand() * this.height;
      if (x > 350 && x < 1330 && y > 230 && y < 930) continue;
      ctx.strokeStyle = rand() < 0.5 ? 'rgba(54, 82, 58, 0.35)' : 'rgba(26, 44, 30, 0.45)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 6, y - 4 - rand() * 6);
      ctx.stroke();
    }

    // Wet puddles reflecting dim sky
    for (const p of this.puddles) {
      const pg = ctx.createRadialGradient(p.x - 6, p.y - 4, 2, p.x, p.y, p.rx);
      pg.addColorStop(0, 'rgba(72, 108, 138, 0.32)');
      pg.addColorStop(0.7, 'rgba(32, 54, 72, 0.26)');
      pg.addColorStop(1, 'rgba(12, 22, 18, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Weathered Stone Pathways & Gravel Driveways
    this._drawStonePath(ctx, 948, 920, 104, 240, true, rand);
    this._drawStonePath(ctx, 1320, 514, 360, 92, false, rand);

    // Wooden Front & Back Porches
    this._drawWoodFloor(ctx, 938, 916, 124, 36, '#4c3423', '#2e1e13', 9, rand);
    this._drawWoodFloor(ctx, 1316, 508, 36, 104, '#4c3423', '#2e1e13', 10, rand);

    // Outer Wooden Perimeter Fence with posts
    ctx.strokeStyle = '#3b2b1e';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, this.width - 36, this.height - 36);
    ctx.strokeStyle = '#5a4330';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(17, 17, this.width - 34, this.height - 34);
    ctx.fillStyle = '#4a3525';
    for (let x = 18; x <= this.width - 18; x += 64) {
      ctx.fillRect(x - 4, 14, 8, 8);
      ctx.fillRect(x - 4, this.height - 22, 8, 8);
    }
    for (let y = 18; y <= this.height - 18; y += 64) {
      ctx.fillRect(14, y - 4, 8, 8);
      ctx.fillRect(this.width - 22, y - 4, 8, 8);
    }

    // Exterior foundation drop shadow around the house
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.fillRect(374, 254, 960, 680);

    // 2. HOUSE INTERIOR FLOORS (Rich Wood Grain & Ceramic Tile!)
    // Living Room (NW)
    this._drawWoodFloor(ctx, 380, 260, 420, 400, '#563c29', '#382518', 22, rand);
    // Ornate Patterned Persian Rug
    this._drawOrnateRug(ctx, 456, 456, 260, 146);

    // Bedroom (SW)
    this._drawWoodFloor(ctx, 380, 660, 420, 240, '#443022', '#2b1e14', 20, rand);
    // Small bedside woven runner rug
    this._drawOrnateRug(ctx, 540, 745, 118, 86, '#284552', '#4c778a', '#9fc5d6');

    // Kitchen (NE) — Checkered Ceramic Tiles with grout & subtle sheen
    this._drawTileFloor(ctx, 818, 260, 482, 290, 32, '#434c57', '#353c46', rand);

    // Hallway / Entry (SE)
    this._drawWoodFloor(ctx, 818, 550, 482, 350, '#5a432f', '#3d2c1e', 22, rand);

    // Non-blocking decorative floor details (doormat, scattered crates/papers, power cables!)
    // Power conduit cables from Generator to North & East walls
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(878, 278); ctx.lineTo(878, 258);
    ctx.moveTo(914, 299); ctx.lineTo(942, 299); ctx.lineTo(942, 258);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Kitchen wall cabinet & fridge (flush against north-east wall, purely decorative within tile margin)
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(1224, 266, 70, 36);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(1228, 262, 64, 34);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(1228, 291, 64, 5);
    ctx.fillStyle = '#475569';
    ctx.fillRect(1238, 293, 18, 3); // fridge handle

    // Welcome mat inside front door
    ctx.fillStyle = '#6f4e35';
    ctx.fillRect(966, 868, 68, 26);
    ctx.strokeStyle = '#a67f5c';
    ctx.lineWidth = 2;
    ctx.strokeRect(970, 872, 60, 18);

    // Room floor Ambient Occlusion (soft dark vignette hugging every wall!)
    this._drawWallAO(ctx);

    // Subtle interior baseboard molding
    ctx.strokeStyle = 'rgba(28, 20, 14, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(381, 261, 918, 638);
  }

  _drawStonePath(ctx, x, y, w, h, vertical, rand) {
    // Gravel bed
    ctx.fillStyle = '#25292e';
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + rand() * w, y + rand() * h, 2 + rand() * 3, 2 + rand() * 3);
    }
    // Stepping stone slabs
    const step = 42;
    if (vertical) {
      for (let py = y + 18; py < y + h - 18; py += step) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x + 15, py + 3, w - 30, 26);
        ctx.fillStyle = '#363c44';
        ctx.fillRect(x + 13, py, w - 30, 26);
        ctx.strokeStyle = '#4c5460';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 14, py + 1, w - 32, 24);
      }
    } else {
      for (let px = x + 18; px < x + w - 18; px += step) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(px + 3, y + 15, 26, h - 30);
        ctx.fillStyle = '#363c44';
        ctx.fillRect(px, y + 13, 26, h - 30);
        ctx.strokeStyle = '#4c5460';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 1, y + 14, 24, h - 32);
      }
    }
  }

  _drawWoodFloor(ctx, x, y, w, h, base, seam, plankH, rand) {
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);

    for (let py = y, row = 0; py < y + h; py += plankH, row++) {
      const ph = Math.min(plankH, y + h - py);
      const offset = (row % 2) * 58 + Math.floor(rand() * 14);
      for (let px = x - offset; px < x + w; px += 116) {
        const sx = Math.max(x, px);
        const ex = Math.min(x + w, px + 116);
        if (ex <= sx) continue;
        // Subtle per-plank tone variation
        const shade = (rand() - 0.5) * 16;
        ctx.fillStyle = shade > 0 ? `rgba(255, 220, 175, ${shade / 240})` : `rgba(0, 0, 0, ${-shade / 160})`;
        ctx.fillRect(sx, py, ex - sx, ph);

        // Wood grain streak
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(sx + 6, py + ph * 0.35, Math.max(0, ex - sx - 12), 1.5);
        ctx.fillRect(sx + 14, py + ph * 0.68, Math.max(0, ex - sx - 24), 1);

        // Plank end seam + tiny nail dots
        if (px > x) {
          ctx.strokeStyle = seam;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(px, py); ctx.lineTo(px, py + ph);
          ctx.stroke();
          ctx.fillStyle = 'rgba(15, 10, 6, 0.45)';
          ctx.fillRect(px + 3, py + 3, 2, 2);
          ctx.fillRect(px + 3, py + ph - 5, 2, 2);
        }
      }
      ctx.strokeStyle = seam;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, py); ctx.lineTo(x + w, py);
      ctx.stroke();
    }
  }

  _drawTileFloor(ctx, x, y, w, h, size, c1, c2, rand) {
    for (let py = y, r = 0; py < y + h; py += size, r++) {
      for (let px = x, c = 0; px < x + w; px += size, c++) {
        const tw = Math.min(size, x + w - px);
        const th = Math.min(size, y + h - py);
        ctx.fillStyle = (r + c) % 2 === 0 ? c1 : c2;
        ctx.fillRect(px, py, tw, th);
        // Gloss bevel on top-left corner of each ceramic tile
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.fillRect(px + 1, py + 1, tw - 2, 3);
        ctx.strokeStyle = 'rgba(12, 16, 22, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, tw - 1, th - 1);
        // Occasional floor scuff
        if (rand() < 0.08) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
          ctx.fillRect(px + 6, py + 8, 8, 4);
        }
      }
    }
  }

  _drawOrnateRug(ctx, x, y, w, h, mainCol = '#662428', borderCol = '#9e4738', goldCol = '#d4a359') {
    ctx.save();
    // Soft rug drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fillRect(x + 3, y + 4, w, h);

    // Fringe tassels on left/right edges
    ctx.strokeStyle = '#c8b496';
    ctx.lineWidth = 1.5;
    for (let fy = y + 4; fy < y + h - 2; fy += 6) {
      ctx.beginPath();
      ctx.moveTo(x - 6, fy); ctx.lineTo(x, fy);
      ctx.moveTo(x + w, fy); ctx.lineTo(x + w + 6, fy);
      ctx.stroke();
    }

    ctx.fillStyle = mainCol;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 7;
    ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 15, y + 15, w - 30, h - 30);

    // Center diamond medallion
    const cx = x + w / 2, cy = y + h / 2;
    ctx.fillStyle = borderCol;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 28); ctx.lineTo(cx + 42, cy);
    ctx.lineTo(cx, cy + 28); ctx.lineTo(cx - 42, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = goldCol;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  _drawWallAO(ctx) {
    const aoSize = 22;
    const drawGrad = (x, y, w, h, x1, y1, x2, y2) => {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    };
    // Interior perimeter AO
    drawGrad(380, 260, 920, aoSize, 380, 260, 380, 260 + aoSize);
    drawGrad(380, 900 - aoSize, 920, aoSize, 380, 900, 380, 900 - aoSize);
    drawGrad(380, 260, aoSize, 640, 380, 260, 380 + aoSize, 260);
    drawGrad(1300 - aoSize, 260, aoSize, 640, 1300, 260, 1300 - aoSize, 260);

    // Interior divider walls AO
    for (const w of this.walls) {
      if (w.exterior) continue;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(w.x - 5, w.y - 5, w.w + 14, w.h + 14);
    }
  }

  clearDecals() {
    this.decalCtx.clearRect(0, 0, this.width, this.height);
  }

  addBloodDecal(x, y, radius, color = 'rgba(135, 18, 22, 0.58)') {
    const ctx = this.decalCtx;
    ctx.save();
    // Darker core pool + scattered splatter droplets
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.62, 0, Math.PI * 2);
    ctx.fill();
    const blobs = 5 + Math.floor(Math.random() * 5);
    for (let i = 0; i < blobs; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = radius * (0.35 + Math.random() * 0.9);
      const r = radius * (0.14 + Math.random() * 0.36);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  addScorchDecal(x, y, radius) {
    const ctx = this.decalCtx;
    ctx.save();
    const grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
    grad.addColorStop(0, 'rgba(8, 8, 10, 0.82)');
    grad.addColorStop(0.45, 'rgba(26, 18, 14, 0.52)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  resetBarricades(barricadeLevel = 0) {
    const maxPlanks = 4 + barricadeLevel;
    const hpPerPlank = 48 + barricadeLevel * 20;
    this.entries = [
      { id: 'north_left', name: 'Salon Kuzey Penceresi', type: 'window', orientation: 'h', x: 520, y: 240, w: 80, h: 20, outX: 560, outY: 215, inX: 560, inY: 288 },
      { id: 'north_right', name: 'Mutfak Penceresi', type: 'window', orientation: 'h', x: 1000, y: 240, w: 80, h: 20, outX: 1040, outY: 215, inX: 1040, inY: 288 },
      { id: 'east_door', name: 'Arka Kapı', type: 'door', orientation: 'v', x: 1300, y: 520, w: 20, h: 80, outX: 1345, outY: 560, inX: 1272, inY: 560 },
      { id: 'south_right', name: 'Ön Kapı', type: 'door', orientation: 'h', x: 960, y: 900, w: 80, h: 20, outX: 1000, outY: 945, inX: 1000, inY: 872 },
      { id: 'south_left', name: 'Yatak Odası Penceresi', type: 'window', orientation: 'h', x: 520, y: 900, w: 80, h: 20, outX: 560, outY: 945, inX: 560, inY: 872 },
      { id: 'west_window', name: 'Salon Batı Penceresi', type: 'window', orientation: 'v', x: 360, y: 520, w: 20, h: 80, outX: 335, outY: 560, inX: 408, inY: 560 },
    ].map(e => ({
      ...e,
      cx: e.x + e.w / 2,
      cy: e.y + e.h / 2,
      planks: maxPlanks,
      maxPlanks,
      hpPerPlank,
      currentPlankHp: hpPerPlank,
      attackFlash: 0,
    }));
  }

  upgradeBarricades(barricadeLevel) {
    const newMax = 4 + barricadeLevel;
    const newHp = 48 + barricadeLevel * 20;
    for (const e of this.entries) {
      e.maxPlanks = newMax;
      e.hpPerPlank = newHp;
      if (e.planks < newMax) e.planks = Math.min(newMax, e.planks + 1);
      e.currentPlankHp = newHp;
    }
  }

  isInsideHouse(x, y) {
    return x > this.house.x + 18 && x < this.house.x + this.house.w - 18 &&
           y > this.house.y + 18 && y < this.house.y + this.house.h - 18;
  }

  _bakeStaticGrid() {
    this.staticBlocked.fill(0);
    const ts = this.tileSize;
    const pad = 6;
    const obstacles = [...this.walls, ...this.furniture];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const rx = c * ts + pad, ry = r * ts + pad;
        const rw = ts - pad * 2, rh = ts - pad * 2;
        for (const o of obstacles) {
          if (rx < o.x + o.w && rx + rw > o.x && ry < o.y + o.h && ry + rh > o.y) {
            this.staticBlocked[r * this.cols + c] = 1;
            break;
          }
        }
      }
    }
  }

  // Weighted multi-source Dijkstra flow field toward all standing players
  updateFlowField(targetsOrX, targetY) {
    const targets = Array.isArray(targetsOrX) ? targetsOrX : [{ x: targetsOrX, y: targetY }];
    if (targets.length === 0) return;

    const cols = this.cols, rows = this.rows, ts = this.tileSize, total = cols * rows;
    const dist = this.distGrid;
    dist.fill(1e9);

    const cellCost = new Float32Array(total);
    cellCost.fill(1);
    for (const e of this.entries) {
      const c1 = Math.max(0, Math.floor(e.x / ts));
      const c2 = Math.min(cols - 1, Math.floor((e.x + e.w - 1) / ts));
      const r1 = Math.max(0, Math.floor(e.y / ts));
      const r2 = Math.min(rows - 1, Math.floor((e.y + e.h - 1) / ts));
      const cost = e.planks > 0 ? 7 + e.planks * 2.2 : 1.1;
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) cellCost[r * cols + c] = cost;
      }
    }

    const heapIdx = [], heapDist = [];
    for (const tgt of targets) {
      const tc = Math.max(0, Math.min(cols - 1, Math.floor(tgt.x / ts)));
      const tr = Math.max(0, Math.min(rows - 1, Math.floor(tgt.y / ts)));
      const startIdx = tr * cols + tc;
      if (dist[startIdx] !== 0) {
        dist[startIdx] = 0;
        heapIdx.push(startIdx);
        heapDist.push(0);
      }
    }

    const push = (idx, d) => {
      heapIdx.push(idx); heapDist.push(d);
      let i = heapIdx.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heapDist[p] <= heapDist[i]) break;
        [heapIdx[p], heapIdx[i]] = [heapIdx[i], heapIdx[p]];
        [heapDist[p], heapDist[i]] = [heapDist[i], heapDist[p]];
        i = p;
      }
    };

    const pop = () => {
      const topIdx = heapIdx[0], topD = heapDist[0];
      const lastIdx = heapIdx.pop(), lastD = heapDist.pop();
      if (heapIdx.length > 0) {
        heapIdx[0] = lastIdx; heapDist[0] = lastD;
        let i = 0; const len = heapIdx.length;
        while (true) {
          let l = i * 2 + 1, r = l + 1, s = i;
          if (l < len && heapDist[l] < heapDist[s]) s = l;
          if (r < len && heapDist[r] < heapDist[s]) s = r;
          if (s === i) break;
          [heapIdx[s], heapIdx[i]] = [heapIdx[i], heapIdx[s]];
          [heapDist[s], heapDist[i]] = [heapDist[i], heapDist[s]];
          i = s;
        }
      }
      return [topIdx, topD];
    };

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414],
    ];

    while (heapIdx.length > 0) {
      const [u, d] = pop();
      if (d > dist[u]) continue;
      const uc = u % cols, ur = (u - uc) / cols;
      for (let k = 0; k < 8; k++) {
        const dc = dirs[k][0], dr = dirs[k][1];
        const nc = uc + dc, nr = ur + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const v = nr * cols + nc;
        if (this.staticBlocked[v]) continue;
        if (k >= 4 && (this.staticBlocked[ur * cols + nc] || this.staticBlocked[nr * cols + uc])) continue;
        const nd = d + dirs[k][2] * cellCost[v];
        if (nd < dist[v]) { dist[v] = nd; push(v, nd); }
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (this.staticBlocked[idx] || dist[idx] >= 1e8) {
          this.flowX[idx] = 0; this.flowY[idx] = 0; continue;
        }
        let bestD = dist[idx], vx = 0, vy = 0;
        for (let k = 0; k < 8; k++) {
          const dc = dirs[k][0], dr = dirs[k][1];
          const nc = c + dc, nr = r + dr;
          if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
          const v = nr * cols + nc;
          if (this.staticBlocked[v]) continue;
          if (k >= 4 && (this.staticBlocked[r * cols + nc] || this.staticBlocked[nr * cols + c])) continue;
          if (dist[v] < bestD) { bestD = dist[v]; vx = dc; vy = dr; }
        }
        const len = Math.hypot(vx, vy) || 1;
        this.flowX[idx] = vx / len; this.flowY[idx] = vy / len;
      }
    }
  }

  sampleFlow(x, y) {
    const c = Math.max(0, Math.min(this.cols - 1, Math.floor(x / this.tileSize)));
    const r = Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.tileSize)));
    const idx = r * this.cols + c;
    return { x: this.flowX[idx], y: this.flowY[idx] };
  }

  resolveCircleCollision(entity, isPlayer) {
    const obstacles = [...this.walls, ...this.furniture];
    for (const e of this.entries) {
      if (e.planks > 0 || (isPlayer && e.type === 'window')) obstacles.push(e);
    }
    for (const rect of obstacles) {
      const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
      const dx = entity.x - closestX, dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy, r = entity.radius;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = r - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          const dl = Math.abs(entity.x - rect.x), dr = Math.abs(rect.x + rect.w - entity.x);
          const dt = Math.abs(entity.y - rect.y), db = Math.abs(rect.y + rect.h - entity.y);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) entity.x = rect.x - r;
          else if (m === dr) entity.x = rect.x + rect.w + r;
          else if (m === dt) entity.y = rect.y - r;
          else entity.y = rect.y + rect.h + r;
        }
      }
    }
    entity.x = Math.max(entity.radius + 10, Math.min(this.width - entity.radius - 10, entity.x));
    entity.y = Math.max(entity.radius + 10, Math.min(this.height - entity.radius - 10, entity.y));
  }

  bulletHitsWall(x, y) {
    for (const w of this.walls) {
      if (x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h) return true;
    }
    return false;
  }

  hasLineOfSight(x1, y1, x2, y2) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (this.bulletHitsWall(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false;
    }
    return true;
  }

  // Render pre-baked map + decals + detailed furniture + barricades + beveled walls
  draw(ctx, time, nearEntryId) {
    // 1. Pre-baked high-detail terrain, wood grain, tiles, rugs, AO shadows
    ctx.drawImage(this.staticCanvas, 0, 0);

    // Subtle animated rain ripples on exterior puddles
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      const phase = (time * 1.1 + i * 0.37) % 1;
      ctx.globalAlpha = (1 - phase) * 0.45;
      ctx.beginPath();
      ctx.ellipse(p.x + Math.sin(i * 3) * 14, p.y + Math.cos(i * 5) * 6, 4 + phase * 18, 2 + phase * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Persistent blood splatters & scorch craters
    ctx.drawImage(this.decalCanvas, 0, 0);

    // 3. Detailed Furniture
    for (const f of this.furniture) this._drawFurniture(ctx, f, time);

    // 4. Windows, Doors & Nailed Barricades
    for (const e of this.entries) this._drawEntry(ctx, e, time, e.id === nearEntryId);

    // 5. 3D-Beveled Brick/Plaster Walls
    for (const w of this.walls) {
      // Soft directional shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.fillRect(w.x + 5, w.y + 6, w.w, w.h);

      // Wall cap gradient
      const wg = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
      if (w.exterior) {
        wg.addColorStop(0, '#3a4250');
        wg.addColorStop(1, '#232832');
      } else {
        wg.addColorStop(0, '#5e554c');
        wg.addColorStop(1, '#3e3731');
      }
      ctx.fillStyle = wg;
      ctx.fillRect(w.x, w.y, w.w, w.h);

      // Brick / panel joints along wall length
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.lineWidth = 1;
      if (w.w > w.h) {
        for (let bx = w.x + 28; bx < w.x + w.w - 8; bx += 28) {
          ctx.beginPath(); ctx.moveTo(bx, w.y + 2); ctx.lineTo(bx, w.y + w.h - 2); ctx.stroke();
        }
      } else {
        for (let by = w.y + 28; by < w.y + w.h - 8; by += 28) {
          ctx.beginPath(); ctx.moveTo(w.x + 2, by); ctx.lineTo(w.x + w.w - 2, by); ctx.stroke();
        }
      }

      // Crisp top highlight bevel
      ctx.strokeStyle = w.exterior ? 'rgba(148, 163, 184, 0.42)' : 'rgba(180, 165, 148, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
    }

    // House corner concrete pillars
    const corners = [[358, 238], [1298, 238], [358, 898], [1298, 898]];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx, cy, 24, 24);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx + 1, cy + 1, 22, 22);
    }

    // Exterior Porch Lantern Fixtures
    for (const [lx, ly] of [[1000, 922], [1322, 560]]) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Draw swaying tree canopies OVER entities for immersive depth!
  drawCanopies(ctx, time) {
    for (const t of this.trees) {
      const swayX = Math.sin(time * 1.4 + t.seed) * 3.5;
      const swayY = Math.cos(time * 1.1 + t.seed) * 2.2;
      const tx = t.x + swayX, ty = t.y + swayY;

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath(); ctx.arc(t.x + 10, t.y + 12, t.r * 1.02, 0, Math.PI * 2); ctx.fill();

      // Multi-lobe dark foliage clusters
      ctx.fillStyle = '#112419';
      ctx.beginPath(); ctx.arc(tx, ty, t.r, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#183324';
      for (let i = 0; i < 5; i++) {
        const a = t.seed + i * 1.25;
        ctx.beginPath();
        ctx.arc(tx + Math.cos(a) * t.r * 0.42, ty + Math.sin(a) * t.r * 0.42, t.r * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }

      // Moonlight top leaf highlight
      ctx.fillStyle = '#244a35';
      ctx.beginPath();
      ctx.arc(tx - t.r * 0.22, ty - t.r * 0.24, t.r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawFurniture(ctx, f, time) {
    ctx.save();
    // Soft contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.fillRect(f.x + 6, f.y + 7, f.w, f.h);

    if (f.kind === 'sofa') {
      // Plush leather couch with armrests & stitching
      ctx.fillStyle = '#47281e';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      // Backrest
      ctx.fillStyle = '#5e3528';
      ctx.fillRect(f.x + 4, f.y + 2, f.w - 8, 13);
      // Armrests
      ctx.fillStyle = '#683c2d';
      ctx.fillRect(f.x, f.y + 2, 14, f.h - 4);
      ctx.fillRect(f.x + f.w - 14, f.y + 2, 14, f.h - 4);
      // 3 Seat cushions with highlight
      const cw = (f.w - 32) / 3;
      for (let i = 0; i < 3; i++) {
        const cx = f.x + 16 + i * cw;
        ctx.fillStyle = '#7c4838';
        ctx.fillRect(cx + 1, f.y + 15, cw - 2, f.h - 19);
        ctx.fillStyle = 'rgba(255, 220, 190, 0.08)';
        ctx.fillRect(cx + 3, f.y + 17, cw - 6, 6);
      }
    } else if (f.kind === 'table') {
      // Oak coffee table with magazine & mug
      ctx.fillStyle = '#5c3c22';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#785030';
      ctx.fillRect(f.x + 3, f.y + 3, f.w - 6, f.h - 6);
      ctx.strokeStyle = '#9a6b43';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(f.x + 3, f.y + 3, f.w - 6, f.h - 6);
      // Newspaper & coffee mug detail
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(f.x + 10, f.y + 10, 20, 14);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(f.x + 12, f.y + 13, 14, 2);
      ctx.fillRect(f.x + 12, f.y + 17, 10, 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(f.x + 48, f.y + 22, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f2314';
      ctx.beginPath(); ctx.arc(f.x + 48, f.y + 22, 3, 0, Math.PI * 2); ctx.fill();
    } else if (f.kind === 'counter') {
      // Marble/Granite Kitchen Island with Sink + 4-Burner Stovetop!
      ctx.fillStyle = '#475569';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(f.x + 3, f.y + 3, f.w - 6, f.h - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(f.x + 4, f.y + 4, f.w - 8, 6);
      // Stainless steel sink + faucet
      ctx.fillStyle = '#334155';
      ctx.fillRect(f.x + 14, f.y + 10, 38, 30);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(f.x + 14, f.y + 10, 38, 30);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(f.x + 33, f.y + 25, 3, 0, Math.PI * 2); ctx.fill();
      // Stovetop panel + 4 burners
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(f.x + 88, f.y + 8, 56, 36);
      const burners = [[102, 18], [128, 18], [102, 34], [128, 34]];
      for (const [bx, by] of burners) {
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x + bx, f.y + by, 6, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (f.kind === 'bed') {
      // Wooden bedframe + quilted blanket + 2 plump pillows
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      // Mattress sheet
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(f.x + 5, f.y + 5, f.w - 10, f.h - 10);
      // Folded quilted blanket
      ctx.fillStyle = '#254a66';
      ctx.fillRect(f.x + 34, f.y + 5, f.w - 39, f.h - 10);
      ctx.fillStyle = '#336285';
      ctx.fillRect(f.x + 34, f.y + 5, 10, f.h - 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1;
      for (let qx = f.x + 48; qx < f.x + f.w - 8; qx += 14) {
        ctx.beginPath(); ctx.moveTo(qx, f.y + 6); ctx.lineTo(qx, f.y + f.h - 6); ctx.stroke();
      }
      // Pillows
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(f.x + 8, f.y + 9, 20, 26);
      ctx.fillRect(f.x + 8, f.y + f.h - 35, 20, 26);
      ctx.strokeStyle = '#94a3b8'; ctx.strokeRect(f.x + 8, f.y + 9, 20, 26);
      ctx.strokeRect(f.x + 8, f.y + f.h - 35, 20, 26);
    } else if (f.kind === 'workbench') {
      const pulse = 0.25 + Math.sin(time * 4) * 0.14;
      ctx.strokeStyle = `rgba(245, 158, 11, ${pulse + 0.4})`;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(f.x - 4, f.y - 4, f.w + 8, f.h + 8);

      // Heavy timber crafting bench + blueprint + ammo box
      ctx.fillStyle = '#4e3118';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#704925';
      ctx.fillRect(f.x + 4, f.y + 4, f.w - 8, f.h - 8);
      // Blueprint sheet
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(f.x + 10, f.y + 8, 32, 22);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
      ctx.strokeRect(f.x + 13, f.y + 11, 26, 16);
      // Olive ammo crate
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(f.x + f.w - 30, f.y + 10, 20, 26);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.strokeText('🔧 TEZGAH [B]', f.x + f.w / 2, f.y + f.h / 2 + 5);
      ctx.fillText('🔧 TEZGAH [B]', f.x + f.w / 2, f.y + f.h / 2 + 5);
    } else if (f.kind === 'generator') {
      const ready = this.generatorCd <= 0;
      const pulse = ready ? (0.35 + Math.sin(time * 6) * 0.25) : 0.12;
      ctx.strokeStyle = ready ? `rgba(56, 189, 248, ${pulse + 0.45})` : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(f.x - 4, f.y - 4, f.w + 8, f.h + 8);

      // Industrial housing + hazard yellow top trim
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(f.x + 2, f.y + 2, f.w - 4, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(f.x + 6, f.y + 8, f.w - 12, f.h - 14);

      // Glowing copper/cyan Tesla coils
      for (let i = 0; i < 3; i++) {
        const cx = f.x + 16 + i * 20;
        ctx.fillStyle = ready ? '#38bdf8' : '#475569';
        ctx.beginPath(); ctx.arc(cx, f.y + 21, 5.5, 0, Math.PI * 2); ctx.fill();
        if (ready) {
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath(); ctx.arc(cx, f.y + 21, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (!ready) {
        const pct = Math.max(0, 1 - this.generatorCd / this.generatorMaxCd);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(f.x + 6, f.y + f.h - 7, (f.w - 12) * pct, 3.5);
      }

      ctx.fillStyle = ready ? '#e0f2fe' : '#94a3b8';
      ctx.font = 'bold 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      const lbl = ready ? '⚡ ŞOK [E]' : `⚡ ${Math.ceil(this.generatorCd)}s`;
      ctx.strokeText(lbl, f.x + f.w / 2, f.y - 8);
      ctx.fillText(lbl, f.x + f.w / 2, f.y - 8);
    }
    ctx.restore();
  }

  _drawEntry(ctx, e, time, highlighted) {
    ctx.save();
    if (e.type === 'window') {
      // Recessed window frame + faint glass pane reflection
      ctx.fillStyle = '#141e2b';
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.strokeRect(e.x + 1, e.y + 1, e.w - 2, e.h - 2);
      if (e.planks > 0) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.16)';
        ctx.fillRect(e.x + 3, e.y + 3, e.w - 6, e.h - 6);
      }
    } else {
      // Door threshold
      ctx.fillStyle = '#2d1e14';
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.strokeStyle = '#5c4028';
      ctx.lineWidth = 2;
      ctx.strokeRect(e.x + 1, e.y + 1, e.w - 2, e.h - 2);
    }

    // Nailed Wooden Barricade Planks with bolt heads
    if (e.planks > 0) {
      const count = e.planks;
      for (let i = 0; i < count; i++) {
        const isTopPlank = i === count - 1;
        const dmgRatio = isTopPlank ? e.currentPlankHp / e.hpPerPlank : 1;
        ctx.fillStyle = dmgRatio < 0.5 ? '#7c471e' : (i % 2 === 0 ? '#a86b34' : '#945c2a');
        ctx.strokeStyle = '#3d220d';
        ctx.lineWidth = 1.4;

        if (e.orientation === 'h') {
          const py = e.y + 2 + ((i % 3) * 5.5);
          ctx.fillRect(e.x - 5, py, e.w + 10, 5.2);
          ctx.strokeRect(e.x - 5, py, e.w + 10, 5.2);
          // Nail heads
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(e.x - 2, py + 1.5, 2, 2);
          ctx.fillRect(e.x + e.w, py + 1.5, 2, 2);
        } else {
          const px = e.x + 2 + ((i % 3) * 5.5);
          ctx.fillRect(px, e.y - 5, 5.2, e.h + 10);
          ctx.strokeRect(px, e.y - 5, 5.2, e.h + 10);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(px + 1.5, e.y - 2, 2, 2);
          ctx.fillRect(px + 1.5, e.y + e.h, 2, 2);
        }
      }
    }

    if (e.attackFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.75, e.attackFlash)})`;
      ctx.fillRect(e.x - 5, e.y - 5, e.w + 10, e.h + 10);
    }

    if (highlighted && e.planks < e.maxPlanks) {
      const alpha = 0.55 + Math.sin(time * 8) * 0.25;
      ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(e.x - 7, e.y - 7, e.w + 14, e.h + 14);
    }

    // Mini plank status pips
    const pipW = 7;
    const totalW = e.maxPlanks * (pipW + 2);
    const startX = e.cx - totalW / 2;
    const pipY = e.orientation === 'h' ? (e.y < 500 ? e.y + 26 : e.y - 12) : e.cy - 2;
    const pipXOffset = e.orientation === 'v' ? (e.x < 500 ? 34 : -34) : 0;

    for (let i = 0; i < e.maxPlanks; i++) {
      ctx.fillStyle = i < e.planks ? '#f59e0b' : 'rgba(239, 68, 68, 0.35)';
      ctx.fillRect(startX + pipXOffset + i * (pipW + 2), pipY, pipW, 4);
    }
    ctx.restore();
  }
}

window.SafehouseMap = SafehouseMap;
