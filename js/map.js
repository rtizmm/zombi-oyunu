// Safehouse 2D Map, Barricades, Collision, and Flow-Field Pathfinding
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

      // Interior divider walls (wide archways for fluid kiting)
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

    // Interior warm light fixtures
    this.lights = [
      { x: 585, y: 450, radius: 260, color: 'rgba(255, 206, 130, 0.24)', flicker: 0.04 },
      { x: 1060, y: 440, radius: 260, color: 'rgba(220, 240, 255, 0.2)', flicker: 0.02 },
      { x: 585, y: 785, radius: 230, color: 'rgba(255, 195, 118, 0.2)', flicker: 0.06 },
      { x: 1065, y: 745, radius: 250, color: 'rgba(255, 214, 145, 0.24)', flicker: 0.03 },
    ];

    // Exterior decorative trees/bushes around perimeter (visual atmosphere)
    this.trees = [
      { x: 120, y: 120, r: 46 }, { x: 260, y: 95, r: 38 },
      { x: 1460, y: 115, r: 50 }, { x: 1560, y: 240, r: 42 },
      { x: 135, y: 990, r: 52 }, { x: 245, y: 1060, r: 36 },
      { x: 1480, y: 1010, r: 48 }, { x: 1575, y: 890, r: 38 },
      { x: 830, y: 82, r: 40 }, { x: 150, y: 420, r: 36 },
      { x: 1520, y: 440, r: 40 }, { x: 140, y: 740, r: 44 },
    ];

    this.resetBarricades(0);

    // Pathfinding buffers
    this.distGrid = new Float32Array(this.cols * this.rows);
    this.flowX = new Float32Array(this.cols * this.rows);
    this.flowY = new Float32Array(this.cols * this.rows);
    this.staticBlocked = new Uint8Array(this.cols * this.rows);
    this._bakeStaticGrid();

    // Offscreen floor decal canvas (persistent blood splatters & scorch marks)
    this.decalCanvas = document.createElement('canvas');
    this.decalCanvas.width = this.width;
    this.decalCanvas.height = this.height;
    this.decalCtx = this.decalCanvas.getContext('2d');
  }

  clearDecals() {
    this.decalCtx.clearRect(0, 0, this.width, this.height);
  }

  addBloodDecal(x, y, radius, color = 'rgba(135, 18, 22, 0.55)') {
    const ctx = this.decalCtx;
    ctx.save();
    ctx.fillStyle = color;
    const blobs = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < blobs; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * radius * 0.9;
      const r = radius * (0.25 + Math.random() * 0.55);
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
    grad.addColorStop(0, 'rgba(12, 12, 14, 0.72)');
    grad.addColorStop(0.55, 'rgba(28, 20, 16, 0.42)');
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
      if (e.planks < newMax) {
        e.planks = Math.min(newMax, e.planks + 1);
      }
      e.currentPlankHp = newHp;
    }
  }

  isInsideHouse(x, y) {
    return (
      x > this.house.x + 18 &&
      x < this.house.x + this.house.w - 18 &&
      y > this.house.y + 18 &&
      y < this.house.y + this.house.h - 18
    );
  }

  _bakeStaticGrid() {
    this.staticBlocked.fill(0);
    const ts = this.tileSize;
    const pad = 6;
    const obstacles = [...this.walls, ...this.furniture];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const rx = c * ts + pad;
        const ry = r * ts + pad;
        const rw = ts - pad * 2;
        const rh = ts - pad * 2;
        for (const o of obstacles) {
          if (rx < o.x + o.w && rx + rw > o.x && ry < o.y + o.h && ry + rh > o.y) {
            this.staticBlocked[r * this.cols + c] = 1;
            break;
          }
        }
      }
    }
  }

  // Weighted multi-source Dijkstra flow field toward all standing players (supports solo + 2-4p co-op!)
  updateFlowField(targetsOrX, targetY) {
    const targets = Array.isArray(targetsOrX)
      ? targetsOrX
      : [{ x: targetsOrX, y: targetY }];
    if (targets.length === 0) return;

    const cols = this.cols;
    const rows = this.rows;
    const ts = this.tileSize;
    const total = cols * rows;
    const dist = this.distGrid;
    dist.fill(1e9);

    // Mark entry cell costs (barricaded entries have higher cost so zombies prefer open ones nearby,
    // while still breaking the closest barricade if open ones are far away)
    const cellCost = new Float32Array(total);
    cellCost.fill(1);
    for (const e of this.entries) {
      const c1 = Math.max(0, Math.floor(e.x / ts));
      const c2 = Math.min(cols - 1, Math.floor((e.x + e.w - 1) / ts));
      const r1 = Math.max(0, Math.floor(e.y / ts));
      const r2 = Math.min(rows - 1, Math.floor((e.y + e.h - 1) / ts));
      const cost = e.planks > 0 ? 7 + e.planks * 2.2 : 1.1;
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          cellCost[r * cols + c] = cost;
        }
      }
    }

    // Simple binary min-heap for fast multi-source Dijkstra (~0.15ms on 42x29 grid)
    const heapIdx = [];
    const heapDist = [];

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
      heapIdx.push(idx);
      heapDist.push(d);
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
      const topIdx = heapIdx[0];
      const topD = heapDist[0];
      const lastIdx = heapIdx.pop();
      const lastD = heapDist.pop();
      if (heapIdx.length > 0) {
        heapIdx[0] = lastIdx;
        heapDist[0] = lastD;
        let i = 0;
        const len = heapIdx.length;
        while (true) {
          let l = i * 2 + 1;
          let r = l + 1;
          let s = i;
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
      const uc = u % cols;
      const ur = (u - uc) / cols;

      for (let k = 0; k < 8; k++) {
        const dc = dirs[k][0];
        const dr = dirs[k][1];
        const nc = uc + dc;
        const nr = ur + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const v = nr * cols + nc;
        if (this.staticBlocked[v]) continue;
        // Prevent corner cutting diagonally through solid wall tiles
        if (k >= 4) {
          if (this.staticBlocked[ur * cols + nc] || this.staticBlocked[nr * cols + uc]) continue;
        }
        const nd = d + dirs[k][2] * cellCost[v];
        if (nd < dist[v]) {
          dist[v] = nd;
          push(v, nd);
        }
      }
    }

    // Build smooth gradient vectors
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (this.staticBlocked[idx] || dist[idx] >= 1e8) {
          this.flowX[idx] = 0;
          this.flowY[idx] = 0;
          continue;
        }
        let bestD = dist[idx];
        let vx = 0;
        let vy = 0;
        for (let k = 0; k < 8; k++) {
          const dc = dirs[k][0];
          const dr = dirs[k][1];
          const nc = c + dc;
          const nr = r + dr;
          if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
          const v = nr * cols + nc;
          if (this.staticBlocked[v]) continue;
          if (k >= 4 && (this.staticBlocked[r * cols + nc] || this.staticBlocked[nr * cols + c])) continue;
          if (dist[v] < bestD) {
            bestD = dist[v];
            vx = dc;
            vy = dr;
          }
        }
        const len = Math.hypot(vx, vy) || 1;
        this.flowX[idx] = vx / len;
        this.flowY[idx] = vy / len;
      }
    }
  }

  sampleFlow(x, y) {
    const c = Math.max(0, Math.min(this.cols - 1, Math.floor(x / this.tileSize)));
    const r = Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.tileSize)));
    const idx = r * this.cols + c;
    return { x: this.flowX[idx], y: this.flowY[idx] };
  }

  // Resolve circle collision against solid walls, furniture, and barricades/windows
  resolveCircleCollision(entity, isPlayer) {
    const obstacles = [...this.walls, ...this.furniture];
    for (const e of this.entries) {
      // Barricaded entries block everyone; windows always block player (player stays sheltered / uses doors)
      if (e.planks > 0 || (isPlayer && e.type === 'window')) {
        obstacles.push(e);
      }
    }

    for (const rect of obstacles) {
      const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;
      const r = entity.radius;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = r - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          // Center inside rect — push out along shallowest axis
          const dl = Math.abs(entity.x - rect.x);
          const dr = Math.abs(rect.x + rect.w - entity.x);
          const dt = Math.abs(entity.y - rect.y);
          const db = Math.abs(rect.y + rect.h - entity.y);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) entity.x = rect.x - r;
          else if (m === dr) entity.x = rect.x + rect.w + r;
          else if (m === dt) entity.y = rect.y - r;
          else entity.y = rect.y + rect.h + r;
        }
      }
    }

    // Clamp to world boundaries
    entity.x = Math.max(entity.radius + 10, Math.min(this.width - entity.radius - 10, entity.x));
    entity.y = Math.max(entity.radius + 10, Math.min(this.height - entity.radius - 10, entity.y));
  }

  // Check if a point/bullet hits a solid wall (bullets fly over low furniture & through windows!)
  bulletHitsWall(x, y) {
    for (const w of this.walls) {
      if (x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h) {
        return true;
      }
    }
    return false;
  }

  // Line-of-sight check for turrets (blocked only by solid walls)
  hasLineOfSight(x1, y1, x2, y2) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (this.bulletHitsWall(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) {
        return false;
      }
    }
    return true;
  }

  // Render the yard, house floors, furniture, decals, walls, and barricades
  draw(ctx, time, nearEntryId) {
    // 1. Exterior Yard (dark grassy night lawn)
    ctx.fillStyle = '#141e18';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle yard grass texture patches
    ctx.fillStyle = '#18241c';
    for (let x = 20; x < this.width; x += 80) {
      for (let y = 20; y < this.height; y += 80) {
        if ((x + y) % 160 === 0) {
          ctx.fillRect(x, y, 42, 42);
        }
      }
    }

    // Gravel driveway / paths leading to doors
    ctx.fillStyle = '#24272c';
    ctx.fillRect(955, 920, 90, 240); // South front path
    ctx.fillRect(1320, 520, 360, 80); // East back path
    ctx.fillStyle = '#2c3036';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(965, 938 + i * 36, 70, 20);
    }

    // Perimeter wooden fence visual
    ctx.strokeStyle = '#3b2c20';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, this.width - 36, this.height - 36);

    // 2. House Interior Floors
    const h = this.house;

    // Living Room (NW: 380..800, 260..660) — warm oak floorboards
    this._drawWoodFloor(ctx, 380, 260, 420, 400, '#4a3525', '#3c2a1d', 22);

    // Decorative living room rug
    ctx.fillStyle = '#5c2626';
    ctx.fillRect(460, 455, 250, 140);
    ctx.strokeStyle = '#8b453a';
    ctx.lineWidth = 4;
    ctx.strokeRect(468, 463, 234, 124);

    // Bedroom (SW: 380..800, 660..900) — darker walnut wood
    this._drawWoodFloor(ctx, 380, 660, 420, 240, '#3e2d22', '#31231a', 20);

    // Kitchen (NE: 818..1300, 260..540) — checkered tile floor
    this._drawTileFloor(ctx, 818, 260, 482, 290, 32, '#3d444d', '#313740');

    // Hallway / Entry (SE: 818..1300, 550..900) — warm pine wood
    this._drawWoodFloor(ctx, 818, 550, 482, 350, '#4f3b2a', '#413021', 22);

    // Welcome mat inside front door
    ctx.fillStyle = '#6b4c35';
    ctx.fillRect(968, 868, 64, 24);
    ctx.strokeStyle = '#9a7456';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(971, 871, 58, 18);

    // 3. Persistent blood & scorch decals on top of floor
    ctx.drawImage(this.decalCanvas, 0, 0);

    // 4. Furniture (low cover)
    for (const f of this.furniture) {
      this._drawFurniture(ctx, f, time);
    }

    // 5. Entry points (Windows, Doors & Wooden Plank Barricades)
    for (const e of this.entries) {
      this._drawEntry(ctx, e, time, e.id === nearEntryId);
    }

    // 6. Solid Walls (with crisp bevel + drop shadow)
    for (const w of this.walls) {
      // Soft shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fillRect(w.x + 4, w.y + 5, w.w, w.h);

      // Base wall color
      ctx.fillStyle = w.exterior ? '#2b303a' : '#4a433d';
      ctx.fillRect(w.x, w.y, w.w, w.h);

      // Top highlight edge
      ctx.strokeStyle = w.exterior ? '#475060' : '#6b6158';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
    }

    // 7. Yard trees / dark foliage silhouettes
    for (const t of this.trees) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.arc(t.x + 8, t.y + 10, t.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#15291e';
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1c3828';
      ctx.beginPath();
      ctx.arc(t.x - t.r * 0.2, t.y - t.r * 0.2, t.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawWoodFloor(ctx, x, y, w, h, base, seam, plankH) {
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = seam;
    ctx.lineWidth = 1;
    for (let py = y; py < y + h; py += plankH) {
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x + w, py);
      ctx.stroke();
      const offset = ((py / plankH) % 2) * 55;
      for (let px = x + offset; px < x + w; px += 110) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, Math.min(py + plankH, y + h));
        ctx.stroke();
      }
    }
  }

  _drawTileFloor(ctx, x, y, w, h, size, c1, c2) {
    for (let py = y, r = 0; py < y + h; py += size, r++) {
      for (let px = x, c = 0; px < x + w; px += size, c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? c1 : c2;
        ctx.fillRect(px, py, Math.min(size, x + w - px), Math.min(size, y + h - py));
      }
    }
  }

  _drawFurniture(ctx, f, time) {
    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(f.x + 5, f.y + 6, f.w, f.h);

    if (f.kind === 'sofa') {
      ctx.fillStyle = '#5b362b';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#734536';
      ctx.fillRect(f.x + 6, f.y + 6, f.w - 12, f.h - 14);
      // Cushions
      ctx.strokeStyle = '#3f231b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.x + f.w / 3, f.y + 6);
      ctx.lineTo(f.x + f.w / 3, f.y + f.h - 8);
      ctx.moveTo(f.x + (f.w * 2) / 3, f.y + 6);
      ctx.lineTo(f.x + (f.w * 2) / 3, f.y + f.h - 8);
      ctx.stroke();
    } else if (f.kind === 'table') {
      ctx.fillStyle = '#6b472a';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.strokeStyle = '#8d623e';
      ctx.lineWidth = 2;
      ctx.strokeRect(f.x + 2, f.y + 2, f.w - 4, f.h - 4);
    } else if (f.kind === 'counter') {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(f.x + 4, f.y + 4, f.w - 8, f.h - 8);
      // Sink detail
      ctx.fillStyle = '#334155';
      ctx.fillRect(f.x + 18, f.y + 12, 34, 26);
    } else if (f.kind === 'bed') {
      ctx.fillStyle = '#473325';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      // Blanket
      ctx.fillStyle = '#2d4a63';
      ctx.fillRect(f.x + 28, f.y + 5, f.w - 33, f.h - 10);
      // Pillows
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(f.x + 6, f.y + 8, 18, 26);
      ctx.fillRect(f.x + 6, f.y + f.h - 34, 18, 26);
    } else if (f.kind === 'workbench') {
      // Glowing interactive workbench
      const pulse = 0.25 + Math.sin(time * 4) * 0.12;
      ctx.strokeStyle = `rgba(245, 158, 11, ${pulse + 0.35})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(f.x - 4, f.y - 4, f.w + 8, f.h + 8);

      ctx.fillStyle = '#5c3b1e';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#7c512a';
      ctx.fillRect(f.x + 4, f.y + 4, f.w - 8, f.h - 8);
      // Tool silhouette & label
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔧 TEZGAH [B]', f.x + f.w / 2, f.y + f.h / 2 + 4);
    } else if (f.kind === 'generator') {
      const ready = this.generatorCd <= 0;
      const pulse = ready ? (0.35 + Math.sin(time * 6) * 0.25) : 0.15;
      ctx.strokeStyle = ready ? `rgba(56, 189, 248, ${pulse + 0.4})` : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(f.x - 4, f.y - 4, f.w + 8, f.h + 8);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = ready ? '#0369a1' : '#334155';
      ctx.fillRect(f.x + 4, f.y + 4, f.w - 8, f.h - 8);

      // Cooldown progress bar inside generator
      if (!ready) {
        const pct = Math.max(0, 1 - this.generatorCd / this.generatorMaxCd);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(f.x + 6, f.y + f.h - 9, (f.w - 12) * pct, 4);
      }

      ctx.fillStyle = ready ? '#e0f2fe' : '#94a3b8';
      ctx.font = 'bold 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ready ? '⚡ ŞOK [E]' : `⚡ ${Math.ceil(this.generatorCd)}s`, f.x + f.w / 2, f.y + f.h / 2 + 2);
    }
    ctx.restore();
  }

  _drawEntry(ctx, e, time, highlighted) {
    ctx.save();
    // Window sill or Door threshold
    if (e.type === 'window') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.strokeStyle = '#60a5fa';
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.strokeRect(e.x + 2, e.y + 2, e.w - 4, e.h - 4);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#332419';
      ctx.fillRect(e.x, e.y, e.w, e.h);
    }

    // Wooden barricade planks
    if (e.planks > 0) {
      const count = e.planks;
      for (let i = 0; i < count; i++) {
        const isTopPlank = i === count - 1;
        const dmgRatio = isTopPlank ? e.currentPlankHp / e.hpPerPlank : 1;
        ctx.fillStyle = dmgRatio < 0.5 ? '#7c4a21' : '#9c6330';
        ctx.strokeStyle = '#472a12';
        ctx.lineWidth = 1.4;

        if (e.orientation === 'h') {
          const py = e.y + 2 + ((i % 3) * 5.5);
          ctx.fillRect(e.x - 4, py, e.w + 8, 5);
          ctx.strokeRect(e.x - 4, py, e.w + 8, 5);
        } else {
          const px = e.x + 2 + ((i % 3) * 5.5);
          ctx.fillRect(px, e.y - 4, 5, e.h + 8);
          ctx.strokeRect(px, e.y - 4, 5, e.h + 8);
        }
      }
    }

    // Attack warning flash
    if (e.attackFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.75, e.attackFlash)})`;
      ctx.fillRect(e.x - 5, e.y - 5, e.w + 10, e.h + 10);
    }

    // Repair highlight ring when player is near and damaged
    if (highlighted && e.planks < e.maxPlanks) {
      const alpha = 0.55 + Math.sin(time * 8) * 0.25;
      ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(e.x - 7, e.y - 7, e.w + 14, e.h + 14);
    }

    // Mini plank pip indicator next to entry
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
