/* ============================================================================
 * RDMS Pure Offline Visualizers (Zero external libraries)
 *   1. drawMechanicalTopView()   — Tab 3 Top-View Robot Kinematics Canvas
 *   2. Sensor3DViewer            — Tab 6 Interactive Drag-to-Orbit 3D Sensor Extrinsics
 *   3. renderGamepadSVG()        — Tab 4 Live Dual-Stick Controller Diagram
 *   4. drawSlamMapCanvas()       — Tab 7 Live OccupancyGrid + LiDAR Scan + Pose + Goal
 * ============================================================================ */

window.RDMSViz = (() => {
  function drawMechanicalTopView(canvas, mech) {
    if (!canvas || !mech) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#080e18";
    ctx.fillRect(0, 0, W, H);

    // Subtle metric grid
    ctx.strokeStyle = "rgba(56,189,248,0.12)";
    ctx.lineWidth = 1;
    for (let x = 20; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 20; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const cx = W / 2, cy = H / 2;
    const ch = mech.chassis || { length_m: 0.36, width_m: 0.28 };
    const maxDim = Math.max(ch.length_m || 0.36, ch.width_m || 0.28, 0.35);
    const scale = (Math.min(W, H) * 0.52) / maxDim; // px per meter

    // Note: Screen right = +X (forward), Screen up = +Y (left)
    const boxL = (ch.length_m || 0.36) * scale;
    const boxW = (ch.width_m || 0.28) * scale;

    // Chassis body
    ctx.fillStyle = "rgba(30, 58, 95, 0.55)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - boxL / 2, cy - boxW / 2, boxL, boxW, 10);
    ctx.fill();
    ctx.stroke();

    // Forward nose indicator (+X)
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(cx + boxL / 2 + 16, cy);
    ctx.lineTo(cx + boxL / 2 + 2, cy - 9);
    ctx.lineTo(cx + boxL / 2 + 2, cy + 9);
    ctx.closePath();
    ctx.fill();

    // Coordinate axes at base_link
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 42, cy); ctx.stroke();
    ctx.fillStyle = "#ef4444"; ctx.font = "bold 11px monospace"; ctx.fillText("+X (FWD)", cx + 45, cy + 4);

    ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 42); ctx.stroke();
    ctx.fillStyle = "#22c55e"; ctx.fillText("+Y (LEFT)", cx - 24, cy - 47);

    // Draw wheels based on drive_type
    const dt = mech.drive_type || "2wd_diff";
    const geom = (mech.drive_geometry || {})[dt] || {};
    const wd = ((mech.drivetrain || {}).wheel_diameter_m || 0.1) * scale;
    const ww = Math.max(10, ((mech.drivetrain || {}).wheel_width_m || 0.03) * scale);

    const drawWheel = (xm, ym, angRad, label, isMecanum) => {
      const px = cx + xm * scale;
      const py = cy - ym * scale;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-angRad);
      ctx.fillStyle = isMecanum ? "#a855f7" : "#38bdf8";
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-wd / 2, -ww / 2, wd, ww, 3);
      ctx.fill();
      ctx.stroke();
      if (isMecanum) {
        ctx.strokeStyle = "#0f172a";
        for (let k = -wd / 3; k <= wd / 3; k += wd / 4) {
          ctx.beginPath(); ctx.moveTo(k - 4, -ww / 2); ctx.lineTo(k + 4, ww / 2); ctx.stroke();
        }
      }
      ctx.restore();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "11px monospace";
      ctx.fillText(label, px - 14, py + (ym >= 0 ? -ww / 2 - 6 : ww / 2 + 14));
    };

    const wheels = geom.wheels || {};
    if (dt === "3wd_omni") {
      const r = geom.wheel_radius_from_center_m || 0.16;
      Object.entries(wheels).forEach(([k, w]) => {
        const a = (w.angle_deg || 0) * Math.PI / 180;
        drawWheel(r * Math.cos(a), r * Math.sin(a), a + Math.PI / 2, `M${w.motor_channel}`, false);
      });
    } else {
      Object.entries(wheels).forEach(([k, w]) => {
        drawWheel(w.x_m || 0, w.y_m || 0, 0, `${k.replace("_", " ").toUpperCase()} (M${w.motor_channel})`, dt === "4wd_mecanum");
      });
    }

    // Legend overlay
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px monospace";
    ctx.fillText(`Drive: ${dt.toUpperCase()} | Wheel: ${((mech.drivetrain?.wheel_diameter_m || 0.1) * 1000).toFixed(0)}mm | Chassis: ${(ch.length_m*1000).toFixed(0)}x${(ch.width_m*1000).toFixed(0)}mm`, 12, H - 12);
  }

  class Sensor3DViewer {
    constructor(canvas) {
      this.canvas = canvas;
      this.yaw = -0.65;
      this.pitch = 0.45;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.mech = null;
      this.sensors = null;
      this.selectedKey = "lidar_main";

      if (canvas) {
        canvas.addEventListener("pointerdown", (e) => {
          this.dragging = true; this.lastX = e.clientX; this.lastY = e.clientY;
          canvas.setPointerCapture(e.pointerId);
        });
        canvas.addEventListener("pointermove", (e) => {
          if (!this.dragging) return;
          this.yaw += (e.clientX - this.lastX) * 0.01;
          this.pitch = Math.max(-1.2, Math.min(1.4, this.pitch + (e.clientY - this.lastY) * 0.01));
          this.lastX = e.clientX; this.lastY = e.clientY;
          this.render();
        });
        canvas.addEventListener("pointerup", () => { this.dragging = false; });
      }
    }

    project(x, y, z) {
      // Rotate REP-103 (X fwd, Y left, Z up) into camera space
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const x1 = x * cy - y * sy;
      const y1 = x * sy + y * cy;
      const z1 = z;
      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;
      const scale = 420;
      const dist = 1.15;
      const persp = scale / (dist + y2 * 0.65 + 0.5);
      return [this.canvas.width / 2 + x1 * persp, this.canvas.height / 2 - z2 * persp + 25];
    }

    line3d(ctx, a, b, color, width = 1.5) {
      const p1 = this.project(...a), p2 = this.project(...b);
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }

    render() {
      if (!this.canvas) return;
      const ctx = this.canvas.getContext("2d");
      const W = this.canvas.width, H = this.canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#080e18";
      ctx.fillRect(0, 0, W, H);

      // Ground plane grid
      for (let i = -3; i <= 3; i++) {
        const g = i * 0.1;
        this.line3d(ctx, [-0.3, g, -0.05], [0.3, g, -0.05], "rgba(148,163,184,0.16)", 1);
        this.line3d(ctx, [g, -0.3, -0.05], [g, 0.3, -0.05], "rgba(148,163,184,0.16)", 1);
      }

      // Wireframe chassis box
      const ch = this.mech?.chassis || { length_m: 0.36, width_m: 0.28, height_m: 0.16 };
      const hx = (ch.length_m || 0.36) / 2, hy = (ch.width_m || 0.28) / 2, hz = Math.min(ch.height_m || 0.2, 0.18);
      const pts = [
        [-hx, -hy, 0], [hx, -hy, 0], [hx, hy, 0], [-hx, hy, 0],
        [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz],
      ];
      const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      edges.forEach(([i, j]) => this.line3d(ctx, pts[i], pts[j], "rgba(56,189,248,0.6)", 1.5));

      // base_link RGB axes
      this.line3d(ctx, [0,0,0], [0.16,0,0], "#ef4444", 2.5);
      this.line3d(ctx, [0,0,0], [0,0.16,0], "#22c55e", 2.5);
      this.line3d(ctx, [0,0,0], [0,0,0.16], "#3b82f6", 2.5);

      // Sensors
      const palette = { lidar_main: "#22c55e", depth_camera_front: "#f59e0b", imu_onboard: "#a855f7" };
      const sensObj = this.sensors?.sensors || {};
      Object.entries(sensObj).forEach(([key, s]) => {
        if (!s.installed) return;
        const e = s.extrinsics || { x_m: 0, y_m: 0, z_m: 0 };
        const p = [Number(e.x_m) || 0, Number(e.y_m) || 0, Number(e.z_m) || 0];
        const col = palette[key] || "#38bdf8";
        const isSel = key === this.selectedKey;
        this.line3d(ctx, [0, 0, 0], p, isSel ? col : "rgba(148,163,184,0.45)", isSel ? 2.5 : 1);
        const [sx, sy] = this.project(...p);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sx, sy, isSel ? 8 : 5.5, 0, Math.PI * 2);
        ctx.fill();
        if (isSel) {
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.fillStyle = "#e2e8f0";
        ctx.font = isSel ? "bold 12px monospace" : "11px monospace";
        ctx.fillText(`${s.frame_id} (${p[0].toFixed(2)}, ${p[1].toFixed(2)}, ${p[2].toFixed(2)})`, sx + 10, sy + 4);
      });

      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText("REP-103: Red=+X(Fwd)  Green=+Y(Left)  Blue=+Z(Up)", 12, H - 10);
    }
  }

  function renderGamepadSVG(container, state) {
    if (!container) return;
    const ax = state.axes || {};
    const btns = state.buttons || {};
    const lx = (Number(ax[0] || 0) * 18).toFixed(1);
    const ly = (Number(ax[1] || 0) * 18).toFixed(1);
    const rx = (Number(ax[2] || 0) * 18).toFixed(1);
    const ry = (Number(ax[3] || 0) * 18).toFixed(1);
    const btnCol = (i) => (btns[i] ? "#22c55e" : "#334155");
    container.innerHTML = `
      <svg viewBox="0 0 420 190" width="100%" style="max-height:190px;background:#080e18;border:1px solid var(--border);border-radius:8px;">
        <rect x="40" y="25" width="340" height="140" rx="55" fill="#152133" stroke="#38bdf8" stroke-width="2"/>
        <!-- LB / RB Bumpers -->
        <rect x="75" y="12" width="75" height="16" rx="6" fill="${btnCol(4)}" stroke="#94a3b8"/>
        <text x="112" y="24" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace">LB(DM)</text>
        <rect x="270" y="12" width="75" height="16" rx="6" fill="${btnCol(5)}" stroke="#94a3b8"/>
        <text x="307" y="24" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace">RB(TRB)</text>
        <!-- Left Stick -->
        <circle cx="135" cy="98" r="30" fill="#0b111b" stroke="#475569" stroke-width="2"/>
        <circle cx="${135 + Number(lx)}" cy="${98 + Number(ly)}" r="12" fill="#38bdf8"/>
        <text x="135" y="146" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">L-STICK (AX0/1)</text>
        <!-- Right Stick -->
        <circle cx="240" cy="112" r="24" fill="#0b111b" stroke="#475569" stroke-width="2"/>
        <circle cx="${240 + Number(rx)}" cy="${112 + Number(ry)}" r="10" fill="#38bdf8"/>
        <!-- ABXY Buttons -->
        <circle cx="322" cy="112" r="11" fill="${btnCol(0)}" stroke="#94a3b8"/><text x="322" y="116" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace">A</text>
        <circle cx="348" cy="90" r="11" fill="${btns[1] ? "#ef4444" : "#7f1d1d"}" stroke="#fca5a5"/><text x="348" y="94" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace">B</text>
        <circle cx="296" cy="90" r="11" fill="${btnCol(2)}" stroke="#94a3b8"/><text x="296" y="94" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace">X</text>
        <circle cx="322" cy="68" r="11" fill="${btnCol(3)}" stroke="#94a3b8"/><text x="322" y="72" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace">Y</text>
        <text x="210" y="182" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="monospace">${state.connected ? state.device_name : "No USB / Wireless Controller Connected (Offline Preview)"}</text>
      </svg>`;
  }

  function drawSlamMapCanvas(canvas, slamState, goal) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = "#080e18";
    ctx.fillRect(0, 0, W, H);

    // Metric grid (1 cell = 0.5m)
    const ppm = 48; // pixels per meter
    const cx = W / 2, cy = H / 2;
    ctx.strokeStyle = "rgba(56,189,248,0.12)";
    ctx.lineWidth = 1;
    for (let x = cx % ppm; x < W; x += ppm) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = cy % ppm; y < H; y += ppm) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Render live OccupancyGrid if present
    const map = slamState?.map;
    if (map && map.available && map.cells_b64) {
      try {
        const raw = atob(map.cells_b64);
        const img = ctx.createImageData(map.width, map.height);
        for (let i = 0; i < raw.length; i++) {
          const v = raw.charCodeAt(i);
          const c = v === 255 ? 25 : (v > 50 ? 220 : 12);
          img.data[i * 4] = c;
          img.data[i * 4 + 1] = c;
          img.data[i * 4 + 2] = c + 12;
          img.data[i * 4 + 3] = 220;
        }
        const off = document.createElement("canvas");
        off.width = map.width; off.height = map.height;
        off.getContext("2d").putImageData(img, 0, 0);
        const drawW = map.width * map.resolution * ppm;
        const drawH = map.height * map.resolution * ppm;
        ctx.drawImage(off, cx + map.origin[0] * ppm, cy - map.origin[1] * ppm - drawH, drawW, drawH);
      } catch (_) {}
    } else {
      ctx.fillStyle = "#64748b";
      ctx.font = "13px monospace";
      ctx.fillText("No live /map OccupancyGrid active yet — Start LiDAR + 2D SLAM or load a saved map.", 18, 28);
    }

    // Live LiDAR scan points
    const pts = slamState?.lidar?.scan_points || [];
    const odom = slamState?.odom || { x: 0, y: 0, yaw_deg: 0 };
    const rx = cx + (odom.x || 0) * ppm;
    const ry = cy - (odom.y || 0) * ppm;
    if (pts.length) {
      ctx.fillStyle = "#22c55e";
      const th = ((odom.yaw_deg || 0) * Math.PI) / 180;
      const ct = Math.cos(th), st = Math.sin(th);
      for (const [px, py] of pts) {
        const wx = (odom.x || 0) + px * ct - py * st;
        const wy = (odom.y || 0) + px * st + py * ct;
        ctx.fillRect(cx + wx * ppm - 1.5, cy - wy * ppm - 1.5, 3, 3);
      }
    }

    // Navigation goal marker
    if (goal) {
      const gx = cx + goal.x * ppm, gy = cy - goal.y * ppm;
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx, gy, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#f59e0b"; ctx.font = "11px monospace";
      ctx.fillText(`GOAL (${goal.x.toFixed(1)}, ${goal.y.toFixed(1)})`, gx + 12, gy + 4);
    }

    // Robot pose marker
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(-((odom.yaw_deg || 0) * Math.PI) / 180);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-10, -8); ctx.lineTo(-6, 0); ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  return { drawMechanicalTopView, Sensor3DViewer, renderGamepadSVG, drawSlamMapCanvas };
})();
