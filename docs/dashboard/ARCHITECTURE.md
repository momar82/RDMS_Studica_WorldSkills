# Dashboard Architecture — Local Offline-First Web App (with Standalone App-Window Mode)

**Version:** 0.1.0 (Phase 2 Architecture)

---

## 1. Architectural Choice: Local Web App + Desktop App-Window Launcher

RDMS uses a **modular local web architecture** served on `http://127.0.0.1:8765` by a Python FastAPI backend on the student Ubuntu laptop, paired with an Ubuntu Desktop Launcher (`.desktop`) that opens the dashboard in **Chromium/Chrome `--app=http://127.0.0.1:8765` mode** (giving students a clean, standalone desktop application window with zero browser chrome while preserving full browser accessibility).

### Why Local Web App Over Pure PyQt5 Desktop App
1. **Master Prompt Alignment:** Explicitly specifies a modular local web architecture accessible through a local browser with zero internet access during operation.
2. **Richer Robotics Visualization:** Native HTML5 Canvas / SVG (2D top-view robot geometry, live occupancy grid + LiDAR scan + Nav2 paths, interactive gamepad tester) and bundled Three.js/WebGL (3D sensor extrinsics visualization in Tab 6) without fragile Qt/OpenGL/Wayland driver conflicts on Ubuntu laptops.
3. **Clean Process Isolation & Real-Time Streaming:** FastAPI + WebSockets decouples heavy SSH/installer/ROS 2 background loops from UI rendering, preventing UI freezes that commonly plague single-process PyQt5 ROS GUIs.
4. **Zero Internet Dependencies:** All CSS, JS, icons, and fonts are vendored locally inside `dashboard/frontend/vendor/` — never loaded from external CDNs.
5. **Best of Both Worlds:** Double-clicking the Ubuntu desktop icon launches a frameless standalone window (`--app` mode), while developers/instructors can also open the exact same dashboard in any browser tab.

---

## 2. Backend & Frontend Module Map

- **Backend (`dashboard/backend/` + `application/`):**
  - `application/main.py` — Unified CLI & FastAPI server entry point (`uvicorn`, graceful shutdown, ROS 2 lifecycle).
  - `application/security/credentials.py` — OS keyring (`gnome-keyring`) + ephemeral session store + SSH key discovery.
  - `application/networking/` — Interface inspector, mDNS/ARP/scoped discovery, CycloneDDS profile generator, clock drift checker.
  - `application/core/` — Config schema loader/validator (`mechanical.yaml`, `sensors.yaml`, `hardware_io.yaml`), ROS 2 `rclpy` bridge, process/log supervisor, safety interlock client.
  - `dashboard/backend/api/` — Versioned REST endpoints (`/api/v1/setup`, `/status`, `/motors`, `/mechanics`, `/controller`, `/gpio`, `/sensors`, `/slam`, `/vslam`, `/diagnostics`, `/estop`) + WebSocket streams (`/ws/logs`, `/ws/telemetry`, `/ws/map`, `/ws/controller`).
- **Frontend (`dashboard/frontend/`):**
  - Persistent Top **Safety & Status Bar**: Robot connection badge, active Network Profile (`Development` / `Competition`), Motion State, **Software-Interlocked E-Stop** control & Ch 8 status, ROS 2 status, error counter, and **Dark Industrial / Light Professional** theme toggle (persisted in `localStorage` + backend user preferences).
  - **9 Modular Tabs** (implemented incrementally, starting with **Tab 1 — Setup** in Phase 4):
    1. Setup
    2. Robot Status
    3. Motor & Mechanical Configuration
    4. RC Controller
    5. GPIO & Actuators
    6. Sensors & Positioning
    7. SLAM, Mapping & Navigation
    8. VSLAM (Orbbec Gemini E + Offloaded RTAB-Map)
    9. Diagnostics & ROS 2 Monitor
