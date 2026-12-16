/* ============================================================================
 * RDMS Interactive 60 FPS Robotics Animation & Simulation Engine
 * Powers:
 *  0. Hero 3-Computer Live Architecture Flow Animation
 *  1. Square Drive & Wheel Kinematics Simulator (2WD Diff vs 4WD Mecanum)
 *  2. 360° YDLidar Laser Scan & Interactive Obstacle Avoidance
 *  3. SLAM Room Mapping & Click-to-Navigate Autonomous Path Planner
 *  4. VMX-pi GPIO, Signals & E-Stop Interactive Hardware Lab
 * ============================================================================ */

(() => {
  const $ = (id) => document.getElementById(id);

  // ==================== 0. HERO 3-COMPUTER ARCHITECTURE ANIMATION ====================
  function initHeroAnimation() {
    const c = $("hero-arch-canvas");
    if (!c) return;
    const ctx = c.getContext("2d");
    let t = 0;

    function drawNode(x, y, w, h, title, sub, sub2, color) {
      ctx.save();
      ctx.fillStyle = "#0f1c30";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title, x + w / 2, y + 26);

      ctx.fillStyle = color;
      ctx.font = "600 11px ui-monospace, monospace";
      ctx.fillText(sub, x + w / 2, y + 46);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px system-ui, sans-serif";
      ctx.fillText(sub2, x + w / 2, y + 66);
      ctx.restore();
    }

    function drawPacket(x1, y1, x2, y2, phase, color) {
      const p = phase % 1;
      const x = x1 + (x2 - x1) * p;
      const y = y1 + (y2 - y1) * p;
      ctx.save();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      t += 0.012;
      ctx.clearRect(0, 0, c.width, c.height);

      // Subtle blueprint grid
      ctx.strokeStyle = "rgba(56,189,248,0.06)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < c.width; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, c.height); ctx.stroke();
      }
      for (let gy = 0; gy < c.height; gy += 32) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(c.width, gy); ctx.stroke();
      }

      // Connecting lines
      ctx.strokeStyle = "#263a57";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(160, 88); ctx.lineTo(205, 88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(355, 88); ctx.lineTo(400, 88); ctx.stroke();
      ctx.setLineDash([]);

      // Link captions (placed cleanly above/below connector lines)
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 10.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("Git / Wi-Fi", 182, 34);
      ctx.fillText("SSH / ROS 2", 377, 34);
      ctx.fillStyle = "#22c55e";
      ctx.fillText("Zero Internet", 377, 146);

      // Animated data packets
      drawPacket(160, 88, 205, 88, t * 0.9, "#38bdf8");
      drawPacket(355, 84, 400, 84, t * 1.3, "#22c55e");
      drawPacket(400, 93, 355, 93, (t * 1.3 + 0.5) % 1, "#f59e0b");

      // Three computers
      drawNode(16, 46, 144, 84, "MacBook Dev", "Git Master", "Builds v1.1 & v1.7", "#38bdf8");
      drawNode(205, 46, 150, 84, "Student Laptop", "Ubuntu 22.04 • ROS 2", "Beginner Cockpit", "#a855f7");
      drawNode(400, 46, 144, 84, "Studica AMR", "VMX-pi • Titan", "LiDAR + 3D Cam", "#22c55e");

      // Animated mini robot patrolling along bottom showcase track
      const rx = 80 + ((Math.sin(t * 0.9) + 1) / 2) * 390;
      const ry = 205;
      const dir = Math.cos(t * 0.9) >= 0 ? 1 : -1;

      // Track line
      ctx.strokeStyle = "rgba(56,189,248,0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(55, ry); ctx.lineTo(505, ry); ctx.stroke();

      // Animated LiDAR scan cone around mini robot
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + t * 2.2;
        ctx.strokeStyle = "rgba(56,189,248,0.32)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + Math.cos(ang) * 44, ry + Math.sin(ang) * 28);
        ctx.stroke();
      }

      // Mini Studica AMR body
      ctx.save();
      ctx.translate(rx, ry);
      ctx.fillStyle = "#1d4ed8";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -16, 48, 32, 7);
      ctx.fill();
      ctx.stroke();
      // Wheels
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(-16, -21, 14, 5);
      ctx.fillRect(-16, 16, 14, 5);
      ctx.fillRect(4, -21, 14, 5);
      ctx.fillRect(4, 16, 14, 5);
      // LiDAR dome
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(dir * 6, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 11.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("LIVE ROS 2 HUMBLE • YDLIDAR 11.6 Hz • ORBBEC 3D • TITAN M0/M1", c.width / 2, 258);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ==================== SHARED HELPER TO DRAW STUDICA AMR ====================
  function drawStudicaRobot(ctx, x, y, headingRad, opts = {}) {
    const scale = opts.scale || 1.0;
    const isMecanum = Boolean(opts.mecanum);
    const greenOn = opts.greenLed !== false;
    const redOn = Boolean(opts.redLed);
    const spin = opts.wheelPhase || 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(headingRad);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.roundRect(-24, -20, 52, 44, 10);
    ctx.fill();

    // Wheels
    const drawWheel = (wx, wy, wLen, wThick, color) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(wx - wLen / 2, wy - wThick / 2, wLen, wThick, 3);
      ctx.fill();
      ctx.stroke();
      // Tread animation lines
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      const off = ((spin % 8) + 8) % 8;
      ctx.beginPath();
      ctx.moveTo(wx - wLen / 2 + 2 + off, wy - wThick / 2 + 1);
      ctx.lineTo(wx - wLen / 2 + 2 + off, wy + wThick / 2 - 1);
      ctx.stroke();
    };

    if (isMecanum) {
      drawWheel(13, -22, 16, 8, "#f59e0b");
      drawWheel(13, 22, 16, 8, "#f59e0b");
      drawWheel(-13, -22, 16, 8, "#f59e0b");
      drawWheel(-13, 22, 16, 8, "#f59e0b");
    } else {
      drawWheel(0, -22, 22, 8, "#22c55e");
      drawWheel(0, 22, 22, 8, "#22c55e");
    }

    // Studica Blue Chassis
    ctx.fillStyle = "#163567";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-24, -18, 48, 36, 8);
    ctx.fill();
    ctx.stroke();

    // Front 3D Orbbec Camera bar
    ctx.fillStyle = "#0f766e";
    ctx.beginPath();
    ctx.roundRect(21, -11, 6, 22, 3);
    ctx.fill();

    // Top YDLidar Dome
    ctx.fillStyle = "#0ea5e9";
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(4, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heading arrow on dome
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(4, -4);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();

    // Rear Status LEDs (Ch 20 Green / Ch 21 Red)
    ctx.fillStyle = greenOn ? "#22c55e" : "#14532d";
    ctx.beginPath(); ctx.arc(-16, -6, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = redOn ? "#ef4444" : "#450a0a";
    ctx.beginPath(); ctx.arc(-16, 6, 3.5, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ==================== INTERACTIVE SIMULATOR CONTROLLER ====================
  let activeSim = "square";
  let paused = false;
  let simSpeed = 1.0;

  // --- SIM 1 STATE: Square Drive & Wheel Kinematics ---
  const sq = {
    driveMode: "diff2wd", // diff2wd | mecanum
    edge: 0,
    phase: "drive", // drive | turn
    progress: 0,
    x: 180,
    y: 295,
    heading: 0, // radians (0 = right)
    totalDistM: 0,
    wheelPhase: 0,
    trail: [],
  };
  const SQ_CORNERS = [
    { x: 180, y: 295 },
    { x: 460, y: 295 },
    { x: 460, y: 85 },
    { x: 180, y: 85 },
  ];
  function resetSquare() {
    sq.edge = 0; sq.phase = "drive"; sq.progress = 0;
    sq.x = SQ_CORNERS[0].x; sq.y = SQ_CORNERS[0].y;
    sq.heading = 0; sq.totalDistM = 0; sq.trail = [{ x: sq.x, y: sq.y }];
  }
  resetSquare();

  // --- SIM 2 STATE: 360° YDLidar & Obstacle Avoidance ---
  const lid = {
    x: 120, y: 190, heading: 0.15, speed: 1.75, wheelPhase: 0,
    obstacles: [
      { x: 265, y: 120, r: 34 },
      { x: 430, y: 245, r: 38 },
      { x: 380, y: 95, r: 28 },
    ],
    frontM: 2.0, leftM: 2.0, rightM: 2.0, stateText: "Cruising Clear",
  };
  function resetLidar() {
    lid.x = 120; lid.y = 190; lid.heading = 0.15;
    lid.obstacles = [
      { x: 265, y: 120, r: 34 },
      { x: 430, y: 245, r: 38 },
      { x: 380, y: 95, r: 28 },
    ];
  }

  // --- SIM 3 STATE: SLAM Room Mapping & Tap-to-Go ---
  const GRID_W = 64, GRID_H = 38;
  const slam = {
    grid: new Uint8Array(GRID_W * GRID_H), // 0 unknown, 1 free, 2 wall
    x: 105, y: 270, heading: -0.35,
    goal: { x: 520, y: 105 },
    phase: "mapping", // mapping | navigate
    mapPct: 0,
    waypoints: [
      { x: 110, y: 270 }, { x: 240, y: 270 }, { x: 320, y: 190 },
      { x: 260, y: 105 }, { x: 480, y: 105 }, { x: 515, y: 265 }, { x: 350, y: 265 },
    ],
    wpIdx: 1,
    walls: [
      { x: 185, y: 140, w: 80, h: 48 },
      { x: 380, y: 175, w: 96, h: 52 },
    ],
    wheelPhase: 0,
  };
  function resetSlam() {
    slam.grid.fill(0);
    slam.x = 105; slam.y = 270; slam.heading = -0.2;
    slam.phase = "mapping"; slam.wpIdx = 1; slam.mapPct = 0;
    slam.goal = { x: 520, y: 105 };
  }

  // --- SIM 4 STATE: VMX-pi GPIO & Safety E-Stop ---
  const gpio = {
    greenLed: true,
    redLed: false,
    buttonPressed: false,
    estopEngaged: false,
    motorDuty: 0.35,
    pulses: [],
    wheelPhase: 0,
  };
  function spawnPulse(fromX, fromY, toX, toY, color, label) {
    gpio.pulses.push({ x1: fromX, y1: fromY, x2: toX, y2: toY, p: 0, color, label });
  }

  // --- Raycast Helper for Sim 2 & Sim 3 ---
  function raycastCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx, fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return Infinity;
    const t = (-b - Math.sqrt(disc)) / 2;
    return t > 0 ? t : Infinity;
  }

  function raycastBox(ox, oy, dx, dy, bx, by, bw, bh) {
    const invX = dx !== 0 ? 1 / dx : 1e9;
    const invY = dy !== 0 ? 1 / dy : 1e9;
    const t1 = (bx - ox) * invX, t2 = (bx + bw - ox) * invX;
    const t3 = (by - oy) * invY, t4 = (by + bh - oy) * invY;
    const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));
    if (tmax < 0 || tmin > tmax) return Infinity;
    return tmin > 0 ? tmin : Infinity;
  }

  function raycastArenaBounds(ox, oy, dx, dy, pad, W, H) {
    let best = Infinity;
    if (dx < -1e-5) best = Math.min(best, (pad - ox) / dx);
    if (dx > 1e-5) best = Math.min(best, (W - pad - ox) / dx);
    if (dy < -1e-5) best = Math.min(best, (pad - oy) / dy);
    if (dy > 1e-5) best = Math.min(best, (H - pad - oy) / dy);
    return best > 0 ? best : Infinity;
  }

  // ==================== SIMULATOR RENDERERS ====================
  function stepAndDrawSquare(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    // Floor grid
    ctx.strokeStyle = "rgba(56,189,248,0.08)";
    ctx.lineWidth = 1;
    for (let x = 20; x < W; x += 35) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 20; y < H; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Reference 1m x 1m square outline
    ctx.strokeStyle = "rgba(148,163,184,0.28)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(180, 85, 280, 210);
    ctx.setLineDash([]);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 12px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("1.00 m Edge (460 Titan Encoder Ticks)", 320, 72);

    if (!paused) {
      const a = SQ_CORNERS[sq.edge];
      const b = SQ_CORNERS[(sq.edge + 1) % 4];
      const targetAngles = [0, -Math.PI / 2, Math.PI, Math.PI / 2];

      if (sq.driveMode === "mecanum") {
        // Mecanum keeps heading = 0° while strafing every edge!
        sq.heading = 0;
        sq.progress += 0.0085 * simSpeed;
        sq.wheelPhase += 1.4 * simSpeed;
        sq.totalDistM += 0.0085 * simSpeed;
        if (sq.progress >= 1) {
          sq.progress = 0;
          sq.edge = (sq.edge + 1) % 4;
        }
        const ca = SQ_CORNERS[sq.edge];
        const cb = SQ_CORNERS[(sq.edge + 1) % 4];
        sq.x = ca.x + (cb.x - ca.x) * sq.progress;
        sq.y = ca.y + (cb.y - ca.y) * sq.progress;
        sq.trail.push({ x: sq.x, y: sq.y });
      } else if (sq.phase === "drive") {
        sq.heading = targetAngles[sq.edge];
        sq.progress += 0.0085 * simSpeed;
        sq.wheelPhase += 1.4 * simSpeed;
        sq.totalDistM += 0.0085 * simSpeed;
        sq.x = a.x + (b.x - a.x) * Math.min(1, sq.progress);
        sq.y = a.y + (b.y - a.y) * Math.min(1, sq.progress);
        sq.trail.push({ x: sq.x, y: sq.y });
        if (sq.progress >= 1) {
          sq.progress = 0;
          sq.phase = "turn";
        }
      } else {
        // Smooth 90-degree CCW turn
        const startA = targetAngles[sq.edge];
        sq.progress += 0.018 * simSpeed;
        sq.wheelPhase += 0.8 * simSpeed;
        sq.heading = startA - (Math.PI / 2) * Math.min(1, sq.progress);
        if (sq.progress >= 1) {
          sq.progress = 0;
          sq.phase = "drive";
          sq.edge = (sq.edge + 1) % 4;
        }
      }
      if (sq.trail.length > 360) sq.trail.shift();
    }

    // Glowing trail
    if (sq.trail.length > 1) {
      ctx.strokeStyle = sq.driveMode === "mecanum" ? "#f59e0b" : "#22c55e";
      ctx.lineWidth = 4;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(sq.trail[0].x, sq.trail[0].y);
      for (const p of sq.trail) ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    drawStudicaRobot(ctx, sq.x, sq.y, sq.heading, {
      mecanum: sq.driveMode === "mecanum",
      wheelPhase: sq.wheelPhase,
    });

    // Live KPI readouts
    const deg = (((-sq.heading * 180) / Math.PI) % 360 + 360) % 360;
    const ticks = Math.round(sq.totalDistM / 0.0006830601);
    $("sim-kpi-1-lbl").textContent = "Encoder Distance";
    $("sim-kpi-1-val").textContent = `${sq.totalDistM.toFixed(2)} m`;
    $("sim-kpi-2-lbl").textContent = "Titan Ticks";
    $("sim-kpi-2-val").textContent = `${ticks}`;
    $("sim-kpi-3-lbl").textContent = "IMU Heading";
    $("sim-kpi-3-val").textContent = `${deg.toFixed(0)}°`;
  }

  function stepAndDrawLidar(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    const pad = 24;
    // Arena walls
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

    // Draw obstacles
    for (const ob of lid.obstacles) {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fdba74";
      ctx.font = "bold 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("BOX", ob.x, ob.y + 4);
    }

    // Cast 72 laser rays (360 degrees)
    let minFront = 999, minLeft = 999, minRight = 999;
    const rays = 72;
    for (let i = 0; i < rays; i++) {
      const rel = (i / rays) * Math.PI * 2 - Math.PI;
      const ang = lid.heading + rel;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      let d = raycastArenaBounds(lid.x, lid.y, dx, dy, pad, W, H);
      for (const ob of lid.obstacles) {
        d = Math.min(d, raycastCircle(lid.x, lid.y, dx, dy, ob.x, ob.y, ob.r));
      }
      const dMeters = d / 95;
      const relDeg = (rel * 180) / Math.PI;
      if (relDeg >= -35 && relDeg <= 35) minFront = Math.min(minFront, dMeters);
      else if (relDeg < -35 && relDeg >= -110) minLeft = Math.min(minLeft, dMeters);
      else if (relDeg > 35 && relDeg <= 110) minRight = Math.min(minRight, dMeters);

      const hx = lid.x + dx * d;
      const hy = lid.y + dy * d;
      const close = dMeters < 0.72;
      ctx.strokeStyle = close ? "rgba(239,68,68,0.42)" : "rgba(56,189,248,0.22)";
      ctx.lineWidth = close ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(lid.x, lid.y); ctx.lineTo(hx, hy); ctx.stroke();

      ctx.fillStyle = close ? "#ef4444" : "#38bdf8";
      ctx.beginPath(); ctx.arc(hx, hy, close ? 3 : 2.1, 0, Math.PI * 2); ctx.fill();
    }

    if (!paused) {
      if (minFront < 0.85) {
        lid.stateText = minLeft > minRight ? "Steering Left" : "Steering Right";
        lid.heading += (minLeft > minRight ? -0.055 : 0.055) * simSpeed;
        lid.wheelPhase += 0.6 * simSpeed;
      } else {
        lid.stateText = "Path Clear — Forward";
        lid.x += Math.cos(lid.heading) * lid.speed * simSpeed;
        lid.y += Math.sin(lid.heading) * lid.speed * simSpeed;
        lid.wheelPhase += 1.4 * simSpeed;
      }
      // Keep safely inside arena bounds
      lid.x = Math.max(pad + 26, Math.min(W - pad - 26, lid.x));
      lid.y = Math.max(pad + 26, Math.min(H - pad - 26, lid.y));
    }

    drawStudicaRobot(ctx, lid.x, lid.y, lid.heading, {
      wheelPhase: lid.wheelPhase,
      greenLed: minFront >= 0.85,
      redLed: minFront < 0.85,
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 11.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("💡 Click anywhere inside the arena to place a new obstacle!", 34, H - 34);

    $("sim-kpi-1-lbl").textContent = "Front Clear";
    $("sim-kpi-1-val").textContent = `${minFront.toFixed(2)} m`;
    $("sim-kpi-2-lbl").textContent = "Left / Right";
    $("sim-kpi-2-val").textContent = `${minLeft.toFixed(1)} / ${minRight.toFixed(1)}m`;
    $("sim-kpi-3-lbl").textContent = "AI Decision";
    $("sim-kpi-3-val").textContent = minFront < 0.85 ? "DODGE" : "GO";
  }

  function stepAndDrawSlam(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    const cellW = W / GRID_W, cellH = H / GRID_H;
    const pad = 22;

    // 1. Cast 48 LiDAR beams to reveal Occupancy Grid!
    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      let d = raycastArenaBounds(slam.x, slam.y, dx, dy, pad, W, H);
      for (const b of slam.walls) {
        d = Math.min(d, raycastBox(slam.x, slam.y, dx, dy, b.x, b.y, b.w, b.h));
      }
      const maxRay = Math.min(d, 195);
      for (let s = 8; s < maxRay; s += 8) {
        const gx = Math.floor((slam.x + dx * s) / cellW);
        const gy = Math.floor((slam.y + dy * s) / cellH);
        if (gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H) {
          slam.grid[gy * GRID_W + gx] = 1;
        }
      }
      if (d <= 200) {
        const wx = Math.floor((slam.x + dx * d) / cellW);
        const wy = Math.floor((slam.y + dy * d) / cellH);
        if (wx >= 0 && wx < GRID_W && wy >= 0 && wy < GRID_H) {
          slam.grid[wy * GRID_W + wx] = 2;
        }
      }
    }

    // Draw Occupancy Grid (Dark Unknown -> Slate Free -> Bright Cyan Walls)
    let known = 0;
    for (let gy = 0; gy < GRID_H; gy++) {
      for (let gx = 0; gx < GRID_W; gx++) {
        const v = slam.grid[gy * GRID_W + gx];
        if (v === 0) continue;
        known++;
        ctx.fillStyle = v === 2 ? "#38bdf8" : "#15263d";
        ctx.fillRect(gx * cellW, gy * cellH, cellW + 0.5, cellH + 0.5);
      }
    }
    slam.mapPct = Math.min(100, Math.round((known / (GRID_W * GRID_H * 0.78)) * 100));

    // Faint ghost outline of room furniture
    ctx.strokeStyle = "rgba(148,163,184,0.22)";
    ctx.lineWidth = 1.5;
    for (const b of slam.walls) ctx.strokeRect(b.x, b.y, b.w, b.h);

    // Move robot toward waypoint or Goal Pin
    const target = slam.phase === "navigate" ? slam.goal : slam.waypoints[slam.wpIdx];
    if (!paused && target) {
      const dx = target.x - slam.x, dy = target.y - slam.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        const desired = Math.atan2(dy, dx);
        let diff = desired - slam.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        slam.heading += Math.max(-0.08, Math.min(0.08, diff)) * simSpeed;
        slam.x += Math.cos(slam.heading) * 1.6 * simSpeed;
        slam.y += Math.sin(slam.heading) * 1.6 * simSpeed;
        slam.wheelPhase += 1.3 * simSpeed;
      } else if (slam.phase === "mapping") {
        slam.wpIdx = (slam.wpIdx + 1) % slam.waypoints.length;
      }
    }

    // Planned Nav2 curved path to Goal Pin
    if (slam.phase === "navigate") {
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.moveTo(slam.x, slam.y);
      ctx.quadraticCurveTo((slam.x + slam.goal.x) / 2, Math.min(slam.y, slam.goal.y) - 35, slam.goal.x, slam.goal.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Goal Pin
      ctx.fillStyle = "rgba(34,197,94,0.25)";
      ctx.beginPath(); ctx.arc(slam.goal.x, slam.goal.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.arc(slam.goal.x, slam.goal.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("GOAL PIN", slam.goal.x, slam.goal.y - 20);
    }

    drawStudicaRobot(ctx, slam.x, slam.y, slam.heading, { wheelPhase: slam.wheelPhase });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 11.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("💡 Click anywhere in the room to drop a Goal Pin & switch to Autonomous Nav2!", 28, H - 14);

    $("sim-kpi-1-lbl").textContent = "Room Mapped";
    $("sim-kpi-1-val").textContent = `${slam.mapPct}%`;
    $("sim-kpi-2-lbl").textContent = "Mode";
    $("sim-kpi-2-val").textContent = slam.phase === "navigate" ? "NAV2 GO" : "SLAM MAP";
    $("sim-kpi-3-lbl").textContent = "Robot Pose";
    $("sim-kpi-3-val").textContent = `${(slam.x / 100).toFixed(1)},${(slam.y / 100).toFixed(1)}m`;
  }

  function stepAndDrawGpio(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    const drawBox = (x, y, w, h, title, sub, stroke, fill = "#0f1c30") => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(title, x + w / 2, y + 26);
      ctx.fillStyle = "#94a3b8"; ctx.font = "11px ui-monospace, monospace";
      ctx.fillText(sub, x + w / 2, y + 45);
    };

    // Wires
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(175, 110); ctx.lineTo(250, 110); ctx.stroke(); // Laptop -> VMX
    ctx.beginPath(); ctx.moveTo(410, 110); ctx.lineTo(475, 110); ctx.stroke(); // VMX -> Titan
    ctx.beginPath(); ctx.moveTo(330, 150); ctx.lineTo(330, 225); ctx.stroke(); // VMX -> DIO Panel

    drawBox(25, 70, 150, 80, "Student Laptop", "Dashboard / ROS 2", "#a855f7");
    drawBox(250, 70, 160, 80, "Studica VMX-pi", "ROS 2 Humble HAL", "#38bdf8");
    drawBox(475, 70, 145, 80, "Titan Quad", gpio.estopEngaged ? "DISABLED (0.00)" : `M0/M1: ${gpio.motorDuty}`, gpio.estopEngaged ? "#ef4444" : "#22c55e");

    // Interactive DIO Board at bottom
    ctx.fillStyle = "#111e33";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(85, 225, 470, 125, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 12px ui-monospace, monospace"; ctx.textAlign = "center";
    ctx.fillText("CLICK ANY COMPONENT ON THE STUDICA DIO PANEL", 320, 248);

    // 4 Clickable GPIO Widgets
    // 1. Green LED (Ch 20)
    ctx.fillStyle = gpio.greenLed ? "#22c55e" : "#14532d";
    if (gpio.greenLed) { ctx.shadowColor = "#22c55e"; ctx.shadowBlur = 18; }
    ctx.beginPath(); ctx.arc(155, 290, 20, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px system-ui"; ctx.fillText("Green LED", 155, 326);
    ctx.fillStyle = "#94a3b8"; ctx.font = "10.5px ui-monospace"; ctx.fillText("Ch 20 Out", 155, 340);

    // 2. Red LED (Ch 21)
    ctx.fillStyle = gpio.redLed ? "#ef4444" : "#450a0a";
    if (gpio.redLed) { ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 18; }
    ctx.beginPath(); ctx.arc(265, 290, 20, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px system-ui"; ctx.fillText("Red LED", 265, 326);
    ctx.fillStyle = "#94a3b8"; ctx.font = "10.5px ui-monospace"; ctx.fillText("Ch 21 Out", 265, 340);

    // 3. Push Button (Ch 11)
    ctx.fillStyle = gpio.buttonPressed ? "#f59e0b" : "#334155";
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(345, 270, 60, 40, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 11px ui-monospace"; ctx.fillText(gpio.buttonPressed ? "DOWN" : "PUSH", 375, 294);
    ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px system-ui"; ctx.fillText("Button", 375, 326);
    ctx.fillStyle = "#94a3b8"; ctx.font = "10.5px ui-monospace"; ctx.fillText("Ch 11 In", 375, 340);

    // 4. E-Stop (Ch 8 Signal)
    ctx.fillStyle = gpio.estopEngaged ? "#dc2626" : "#7f1d1d";
    ctx.strokeStyle = "#fca5a5"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(485, 290, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 10px ui-monospace"; ctx.fillText(gpio.estopEngaged ? "STOPPED" : "E-STOP", 485, 294);
    ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px system-ui"; ctx.fillText("E-Stop Interlock", 485, 326);
    ctx.fillStyle = "#94a3b8"; ctx.font = "10.5px ui-monospace"; ctx.fillText("Ch 8 Signal", 485, 340);

    // Animate traveling ROS 2 / CAN signal pulses
    for (let i = gpio.pulses.length - 1; i >= 0; i--) {
      const pl = gpio.pulses[i];
      pl.p += 0.032 * simSpeed;
      if (pl.p >= 1) { gpio.pulses.splice(i, 1); continue; }
      const px = pl.x1 + (pl.x2 - pl.x1) * pl.p;
      const py = pl.y1 + (pl.y2 - pl.y1) * pl.p;
      ctx.fillStyle = pl.color;
      ctx.shadowColor = pl.color;
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    $("sim-kpi-1-lbl").textContent = "Green / Red LED";
    $("sim-kpi-1-val").textContent = `${gpio.greenLed ? "ON" : "OFF"} / ${gpio.redLed ? "ON" : "OFF"}`;
    $("sim-kpi-2-lbl").textContent = "Ch 8 E-Stop";
    $("sim-kpi-2-val").textContent = gpio.estopEngaged ? "ENGAGED" : "CLEAR";
    $("sim-kpi-3-lbl").textContent = "Titan Motors";
    $("sim-kpi-3-val").textContent = gpio.estopEngaged ? "0.00 (LOCK)" : "ACTIVE";
  }

  // ==================== SIMULATOR UI WIRING ====================
  const SIM_INFO = {
    square: {
      title: "1. Square Drive & Wheel Kinematics",
      desc: "Watch how the Studica AMR measures distance with Titan wheel encoders (460 ticks per 100mm wheel revolution = 0.000683 m/tick) and turns accurately with the NavX IMU. Toggle 2WD Diff vs 4WD Mecanum to see sideways holonomic strafing!",
      extraHtml: `<div style="display:flex; gap:8px; margin-bottom:10px;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-sq-diff">2WD Differential</button>
        <button type="button" class="btn btn-sm" id="btn-sq-mec">4WD Mecanum (Strafe)</button>
      </div>`,
      code: `from rdms_api import StudicaRobot\nwith StudicaRobot() as robot:\n    for side in range(4):\n        robot.drive.forward(speed=0.25, duration=4.0)\n        robot.drive.turn_left(speed=0.6, duration=2.6)`,
    },
    lidar: {
      title: "2. 360° YDLidar X2 Laser Scan & Obstacle Avoidance",
      desc: "The YDLidar X2 spins 360° at 11.6 Hz, measuring distances to walls and boxes. Click anywhere inside the dark arena to drop new obstacles — watch the laser rays turn red and the robot automatically steer into open space!",
      extraHtml: `<div style="display:flex; gap:8px; margin-bottom:10px;">
        <button type="button" class="btn btn-sm" id="btn-lid-clear">Clear Extra Obstacles</button>
      </div>`,
      code: `scan = robot.lidar.latest()\nif scan.front_min_m < 0.65:\n    turn = +0.6 if scan.left_min_m > scan.right_min_m else -0.6\n    robot.drive.velocity(vx=0.0, wz=turn)\nelse:\n    robot.drive.velocity(vx=0.22, wz=0.0)`,
    },
    slam: {
      title: "3. SLAM Room Mapping & Tap-to-Go Autonomous Navigation",
      desc: "As the robot drives, SLAM Toolbox turns live LiDAR rays into a permanent 2D Occupancy Grid map (bright cyan walls + dark free space). Click anywhere inside the room to drop a Goal Pin and watch Nav2 plan a path!",
      extraHtml: `<div style="display:flex; gap:8px; margin-bottom:10px;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-slam-map">Mode: Draw Map</button>
        <button type="button" class="btn btn-sm btn-ok" id="btn-slam-nav">Mode: Tap to Go (Nav2)</button>
      </div>`,
      code: `robot.slam.start_mapping()\n# Drive around room to build map...\nrobot.slam.save_map("classroom_map")\nrobot.nav.start("classroom_map")\nrobot.nav.go_to(x=2.4, y=1.1, yaw_deg=0, confirmed=True)`,
    },
    gpio: {
      title: "4. VMX-pi GPIO Panel & Safety E-Stop Interlock",
      desc: "Click the Green LED (Ch 20), Red LED (Ch 21), Push Button (Ch 11), or E-Stop button (Ch 8) on the canvas to watch live ROS 2 & CAN signal packets travel between the Laptop, VMX-pi, and Titan Quad motor controller!",
      extraHtml: `<div style="display:flex; gap:8px; margin-bottom:10px;">
        <button type="button" class="btn btn-sm btn-ok" id="btn-gpio-autotest">▶ Run Full GPIO Auto-Test</button>
      </div>`,
      code: `robot.io.set_output("green_led", True)   # VMX Ch 20\nrobot.io.set_output("red_led", False)    # VMX Ch 21\nif not robot.io.estop_clear():\n    robot.estop()  # Immediately locks Titan M0-M3 to 0.0`,
    },
  };

  function renderSimSidebar() {
    const info = SIM_INFO[activeSim];
    $("sim-title").textContent = info.title;
    $("sim-desc").textContent = info.desc;
    $("sim-extra").innerHTML = info.extraHtml;
    $("sim-code").textContent = info.code;

    if (activeSim === "square") {
      const b1 = $("btn-sq-diff"), b2 = $("btn-sq-mec");
      b1.classList.toggle("btn-primary", sq.driveMode === "diff2wd");
      b2.classList.toggle("btn-primary", sq.driveMode === "mecanum");
      b1.onclick = () => { sq.driveMode = "diff2wd"; resetSquare(); renderSimSidebar(); };
      b2.onclick = () => { sq.driveMode = "mecanum"; resetSquare(); renderSimSidebar(); };
    } else if (activeSim === "lidar") {
      $("btn-lid-clear").onclick = () => { lid.obstacles = []; };
    } else if (activeSim === "slam") {
      $("btn-slam-map").onclick = () => { slam.phase = "mapping"; };
      $("btn-slam-nav").onclick = () => { slam.phase = "navigate"; };
    } else if (activeSim === "gpio") {
      $("btn-gpio-autotest").onclick = () => {
        gpio.greenLed = true; gpio.redLed = false;
        spawnPulse(175, 110, 250, 110, "#22c55e");
        spawnPulse(330, 150, 330, 225, "#22c55e");
        setTimeout(() => {
          gpio.greenLed = false; gpio.redLed = true;
          spawnPulse(175, 110, 250, 110, "#ef4444");
          spawnPulse(330, 150, 330, 225, "#ef4444");
        }, 650);
        setTimeout(() => { gpio.greenLed = true; gpio.redLed = false; }, 1350);
      };
    }
  }

  function initSimulator() {
    const canvas = $("sim-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    document.querySelectorAll(".sim-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSim = btn.dataset.sim;
        document.querySelectorAll(".sim-tab").forEach((b) => b.classList.toggle("active", b === btn));
        renderSimSidebar();
      });
    });

    $("btn-sim-play")?.addEventListener("click", (e) => {
      paused = !paused;
      e.currentTarget.textContent = paused ? "▶ Resume" : "⏸ Pause";
    });
    $("btn-sim-reset")?.addEventListener("click", () => {
      if (activeSim === "square") resetSquare();
      else if (activeSim === "lidar") resetLidar();
      else if (activeSim === "slam") resetSlam();
      else { gpio.greenLed = true; gpio.redLed = false; gpio.estopEngaged = false; gpio.buttonPressed = false; }
    });
    $("rng-sim-speed")?.addEventListener("input", (e) => {
      simSpeed = Number(e.target.value);
      $("lbl-sim-speed").textContent = `${simSpeed.toFixed(1)}×`;
    });

    canvas.addEventListener("click", (e) => {
      const r = canvas.getBoundingClientRect();
      const cx = (e.clientX - r.left) * (canvas.width / r.width);
      const cy = (e.clientY - r.top) * (canvas.height / r.height);

      if (activeSim === "lidar") {
        if (Math.hypot(cx - lid.x, cy - lid.y) > 45) {
          lid.obstacles.push({ x: cx, y: cy, r: 26 });
        }
      } else if (activeSim === "slam") {
        slam.goal = { x: Math.max(36, Math.min(canvas.width - 36, cx)), y: Math.max(36, Math.min(canvas.height - 36, cy)) };
        slam.phase = "navigate";
      } else if (activeSim === "gpio") {
        if (Math.hypot(cx - 155, cy - 290) < 32) {
          gpio.greenLed = !gpio.greenLed;
          spawnPulse(175, 110, 250, 110, "#22c55e");
          spawnPulse(330, 150, 330, 225, "#22c55e");
        } else if (Math.hypot(cx - 265, cy - 290) < 32) {
          gpio.redLed = !gpio.redLed;
          spawnPulse(175, 110, 250, 110, "#ef4444");
          spawnPulse(330, 150, 330, 225, "#ef4444");
        } else if (cx >= 340 && cx <= 410 && cy >= 265 && cy <= 315) {
          gpio.buttonPressed = !gpio.buttonPressed;
          spawnPulse(330, 225, 330, 150, "#f59e0b");
          spawnPulse(250, 110, 175, 110, "#f59e0b");
        } else if (Math.hypot(cx - 485, cy - 290) < 34) {
          gpio.estopEngaged = !gpio.estopEngaged;
          gpio.redLed = gpio.estopEngaged;
          gpio.greenLed = !gpio.estopEngaged;
          spawnPulse(330, 225, 330, 150, "#ef4444");
          spawnPulse(410, 110, 475, 110, "#ef4444");
        }
      }
    });

    renderSimSidebar();

    function loop() {
      if (activeSim === "square") stepAndDrawSquare(ctx, canvas.width, canvas.height);
      else if (activeSim === "lidar") stepAndDrawLidar(ctx, canvas.width, canvas.height);
      else if (activeSim === "slam") stepAndDrawSlam(ctx, canvas.width, canvas.height);
      else stepAndDrawGpio(ctx, canvas.width, canvas.height);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // ==================== FIRST-TIME SETUP STEPPER ====================
  const SETUP_STEPS = {
    1: {
      title: "Step 1 — Pick Your Edition (v1.1.0 Standalone vs v1.7.0 VS Code Studio)",
      body: "Both editions include the exact same Grade 10–11 Beginner Cockpit, Advanced 9-Tab Pro Console, live YDLidar & Orbbec 3D monitor, Full GPIO Tester, and zero-internet robot deployment. Choose <strong>v1.7.0</strong> if students will also write Python missions in VS Code.",
      cmd: "# Download from GitHub Releases:\n# v1.7.0 (VS Code + Python SDK): RDMS_v1.7_Offline.zip (or .deb)\n# v1.1.0 (Standalone Dashboard): RDMS_v1.1_Offline.zip (or .deb)",
      tip: "Tip: Always download the Offline .zip or .deb before traveling to a WorldSkills competition venue so zero internet is needed!",
    },
    2: {
      title: "Step 2 — Install on the Student Ubuntu 22.04 Laptop",
      body: "Run one command on the student Ubuntu laptop. It automatically sets up Python, ROS 2 environment, CycloneDDS networking, and creates Ubuntu Desktop shortcuts.",
      cmd: "unzip RDMS_v1.7_Offline.zip -d ~/rdms_install\nbash ~/rdms_install/installers/common/deploy_student_laptop.sh --mode offline --workspace-action preserve",
      tip: "Already installed before? Workspace Guard automatically backs up ~/RDMS_Workspace and preserves student code!",
    },
    3: {
      title: "Step 3 — Connect the Student Laptop to Your Studica AMR",
      body: "<strong>Development Mode (Lab):</strong> Plug an Ethernet cable directly between the student laptop and the Studica VMX-pi (default IP <code>172.22.11.2</code>, username <code>vmx</code>).<br><strong>Competition Mode (Arena):</strong> Connect the laptop's Wi-Fi to the robot's hotspot and switch the profile in Coach Setup.",
      cmd: "# Optional quick check from laptop terminal:\nping -c 2 172.22.11.2\nssh vmx@172.22.11.2 'hostname && ros2 --version'",
      tip: "The robot NEVER needs internet access — the student laptop transfers all required packages over SSH.",
    },
    4: {
      title: "Step 4 — Launch the Beginner Cockpit & Wake Up All Systems",
      body: "Double-click <strong>RDMS Studica AMR Dashboard</strong> on the Ubuntu Desktop. It opens directly into the clean <strong>Beginner Student Cockpit</strong> with a 3-Step Ready Checklist. Click <strong>⚡ Wake Up All Systems</strong> to start Titan motors, YDLidar X2, and Orbbec 3D Camera in one click!",
      cmd: "# Or launch from terminal anytime:\n~/RDMS_Workspace/bin/launch_rdms_dashboard.sh",
      tip: "Need full engineering controls? Click '⚙️ Advanced' in the top bar anytime. Robot setup & config overwrites are safely protected by your Coach password!",
    },
    5: {
      title: "Step 5 — Run Your First Safe Tests & Missions!",
      body: "1. On <strong>🤖 My Robot</strong>, tap the Green/Red LEDs to blink them.<br>2. Lift wheels off the table and tap <strong>Left Wheel (M0)</strong> for a gentle 1s test.<br>3. Open <strong>🎮 Drive</strong> in <code>🐢 Turtle</code> mode and drive with <code>W A S D</code>.<br>4. Open <strong>🚀 Missions</strong> to run <em>Square Drive</em> or <em>LiDAR Obstacle Dodger</em>!",
      cmd: "# Run Mission 1 (Drive in a 1m x 1m Square) from laptop:\n~/RDMS_Workspace/.venv/bin/python ~/RDMS_Workspace/app/rdms_api/examples/05_move_in_square.py",
      tip: "Safety First: Keep one hand near the red E-STOP button during every motion test!",
    },
  };

  function initSetupStepper() {
    const tabs = document.querySelectorAll(".step-tab");
    if (!tabs.length) return;
    function show(stepNum) {
      const s = SETUP_STEPS[stepNum];
      tabs.forEach((b) => b.classList.toggle("active", b.dataset.step === String(stepNum)));
      $("setup-step-title").textContent = s.title;
      $("setup-step-body").innerHTML = s.body;
      $("setup-step-cmd").textContent = s.cmd;
      $("setup-step-tip").textContent = s.tip;
    }
    tabs.forEach((b) => b.addEventListener("click", () => show(b.dataset.step)));
    $("btn-copy-setup")?.addEventListener("click", () => {
      navigator.clipboard?.writeText($("setup-step-cmd").textContent || "");
      $("btn-copy-setup").textContent = "Copied!";
      setTimeout(() => { $("btn-copy-setup").textContent = "Copy"; }, 1400);
    });
    show(1);
  }

  // ==================== THEME TOGGLE ====================
  function initTheme() {
    const btn = $("btn-site-theme");
    if (!btn) return;
    const saved = localStorage.getItem("rdms-docs-theme") || "dark";
    document.documentElement.dataset.theme = saved;
    btn.textContent = saved === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
    btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("rdms-docs-theme", next);
      btn.textContent = next === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
    });
  }

  initTheme();
  initHeroAnimation();
  initSetupStepper();
  initSimulator();
})();
