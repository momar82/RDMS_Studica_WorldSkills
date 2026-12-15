# Changelog

All notable changes to `RDMS_Studica_WorldSkills` are documented in this file.

## [1.7.0] & [1.1.0] - 2026-12-15

### Synchronized Across BOTH `v1.1.0` (Standalone Dashboard) and `v1.7.0` (VS Code Studio + Python SDK)
- **Permanent Dual-Version Release Rule (`.agent/rules/dual-version-releases.md` & `installers/build_all_releases.py`):** Every update is automatically built and packaged into BOTH `v1.1.0` (Standalone) and `v1.7.0` (VS Code Robotics Studio + Python SDK + `rdms-studica-amr-1.7.0.vsix`).
- **New Default Beginner Student Cockpit (`🎓 Beginner` ↔ `⚙️ Advanced` Switcher):**
  - Opens by default in **Simple / Beginner Mode** designed for Grade 10 & 11 first-time robotics students, with a 1-click header toggle to switch instantly into **Advanced (9-Tab WorldSkills Pro)** mode anytime.
  - **🤖 My Robot (Interactive Clickable Digital Twin):** Click directly on the LiDAR, 3D Camera, Left/Right Wheels (M0/M1), VMX-pi Brain, or LEDs/Buttons panel to inspect live telemetry or run safe quick tests, paired with a **3-Step Ready Checklist** and 1-click **⚡ Wake Up All Systems** (`POST /api/v1/robot/wake-all`).
  - **🎮 Drive Cockpit:** Speed mode pills (`🐢 Turtle` / `🚶 Normal` / `🐇 Fast`), hold-to-drive D-Pad + `W A S D` keyboard driving + USB Gamepad toggle, live Orbbec RGB camera feed, and color-coded Left/Front/Right LiDAR obstacle shield.
  - **🗺️ Map & Go Studio:** Unified 3-step **Draw Map → Tap to Go → 3D Vision (VSLAM)** workspace with click-to-place Goal Pin.
  - **🚀 Guided Missions (`GET /api/v1/missions`, `POST /api/v1/missions/open`):** 5 Grade 10–11 hands-on labs (*Square Drive*, *LiDAR Obstacle Dodger*, *Lights & Buttons GPIO Lab*, *Autonomous Room Explorer*, *3D RViz2 All-Sensors View*) opening directly in VS Code (`v1.7`) or showing copyable code + run commands (`v1.1`).
  - **🔒 Coach Setup:** Protected behind the supervisor password (`qstss`), giving coaches fast access to Wheels/Gears, Sensors/GPIO, Robot Fresh Install Wizard, Pi Power, and Full 9-Tab Pro Console.
- **Included Previous Enhancements Rolled into v1.1.0 & v1.7.0:**
  - Studica Motor Gearbox & External Gear/Pulley/Sprocket presets (`Maverick 60:1`, `NeveRest`, `#76219-2`, `#76500/#76501`, `#76451–#76454`, `#76226–#76229`).
  - Safe Raspberry Pi Reboot & Shutdown controls (`POST /api/v1/robot/power`) in Tab 2.
  - Tab 5 **Full VMX GPIO Hardware Test Suite** modal (`POST /api/v1/gpio/test-all`) with automated HIGH→LOW VMX readback verification and live 10 Hz input edge detection.
  - Server-side salted PBKDF2-SHA256 **Supervisor Password Guard** (`application/security/admin_guard.py`) protecting robot setup and all configuration overwrites across every tab.
  - **19 genuine offline Studica Robotics, YDLidar X2, Orbbec Gemini, and VMX-pi part photos** embedded into all 16 `?` parameter help popups.

## [1.6.0] & [1.0.0] - 2026-12-15

### Synchronized Across BOTH `v1.0.0` (Standalone Dashboard) and `v1.6.0` (VS Code Studio + Python SDK)
- **Unified Dual-Version Release Builder (`installers/build_all_releases.py`):** Every update now automatically builds both `release/v1.0/` (`rdms-studica-dashboard_1.0.0_amd64.deb`, `RDMS_v1.0_Offline.zip`, `RDMS_v1.0_Online.zip`) and `release/v1.6/` (`rdms-studica-dashboard_1.6.0_amd64.deb`, `RDMS_v1.6_Offline.zip`, `RDMS_v1.6_Online.zip`, `rdms-studica-amr-1.6.0.vsix`) from the exact same verified codebase.
- **Tab 3 — Live Motor Testing, Titan Port/Direction Mapping, Studica Standard Wheels & Visual `?` Help:** Fixed `rdms_robot_ctl.sh` `set -u` ROS sourcing crash and `rdms_drive_bridge.py` 30 Hz zero-overwrite; added 20 Hz sustained motor pulses with real subscriber verification; added dynamic Wheel-to-Titan Port (`M0–M3`) & CW/CCW direction assignment with 1-click *Save, Apply to Robot & Restart Core*; added official Studica Standard Wheel catalog presets (100mm Drive/Omni/Mecanum, 75mm, 125mm, 38mm) with auto-calculated `dist_per_tick`; added 20 clickable `?` help icons opening visual SVG engineering diagrams.
- **Tab 4 — Keyboard Teleoperation Console:** Added `Open Keyboard Teleop` button and interactive safe hold-to-drive console (`W/A/S/D`, Arrows, `Q/E` strafe, `SPACE` instant stop, live `/cmd_vel`, `E-STOP`).
- **Tab 5 — Full Live VMX GPIO Manager:** Added inline VMX channel (`0–21`) configuration, custom pin assignment, duplicate-channel validation, *Save & Apply GPIO to Robot*, `ON`/`OFF`/`Toggle`/`Pulse 1s` output controls (verified live on physical Green LED Ch 20), and real-time 10 Hz WebSocket pin monitoring.
- **Tab 6 — Live Multi-Sensor Monitor & Verified YDLidar X2 Config:** Added live YDLidar 360° polar radar (`/scan` @ 11.6 Hz, verified `115200` baud single-channel X2 hardware), live Orbbec Gemini E RGB MJPEG stream (`640×360`), colorized 3D Depth heatmap with center distance, drag-to-orbit 3D PointCloud2 viewer, and live NavX IMU readout.
- **Full-Screen 2-Step Click Tutorials & New Examples:** Authored `TUTORIAL_STANDALONE_DASHBOARD.md` (10 screens, 20 steps) and `TUTORIAL_VSCODE_AND_PYTHON_API.md` (8 screens, 16 steps) with mouse pointer click guides, plus runnable Robot+Laptop examples `05_move_in_square.py`, `06_lidar_obstacle_avoidance.py`, `07_slam_mapping_and_navigation.py`, and `08_launch_rviz_all_sensors.sh` + `rdms_all_sensors.rviz`.

### Added (v1.6.0 Exclusive — VS Code Robotics Studio & Python SDK)
- **Full-Featured Python API (`rdms_api/`):** Added strongly typed, Copilot/Pylance-friendly SDK (`from rdms_api import StudicaRobot`) supporting full programmatic robot configuration (`robot.config`: 4 drive types, separated sensor extrinsics, schema validation, ROS 2 file generation, SSH push & clock sync), safe motion & motor testing (`robot.drive`, `robot.motors` with context-manager auto-stop, velocity clamping, non-holonomic `vy` guard, mandatory safety confirmations, and Ch 8 E-Stop interlock), sensors & VMX DIO (`robot.lidar`, `robot.imu`, `robot.camera`, `robot.battery`, `robot.io`), 2D SLAM & Nav2 (`robot.slam`, `robot.nav`), and offloaded 3D VSLAM (`robot.vslam` with strict mutual exclusion). Runs identically on both Student Laptop (`hybrid`/`http`/`ros2`) and directly on the Studica VMX Robot (`local_robot`, zero internet). Includes 4 ready-to-run examples under `rdms_api/examples/`.
- **RDMS Dashboard VS Code Extension (`vscode-extension/` → `release/rdms-studica-amr-1.6.0.vsix`):** Built a zero-runtime-dependency TypeScript VS Code extension featuring an Activity Bar sidebar (Live Telemetry, Quick Actions, YAML Configs, Saved Maps & Examples), embedded full **9-Tab Robotics Dashboard** Webview panel (with deep-link support for **Robot Clean & Fresh Setup Wizard**), persistent Status Bar Robot/Battery indicator + clickable red **E-STOP**, Python `rdms_api` snippets, and one-click script runner.
- **Automated VS Code & Core Extensions Setup (`installers/common/install_vscode_suite.sh`, `installers/offline/cache_vscode_offline.sh`):** Integrated official VS Code `.deb` installation, core extensions (`GitHub.copilot`, `GitHub.copilot-chat`, `ms-iot.vscode-ros`, `ms-vscode.cpptools`, `ms-python.python`), offline-bundled `rdms-studica-amr-1.6.0.vsix`, pre-configured `~/RDMS_Workspace/RDMS_Studica.code-workspace`, `/usr/bin/rdms-vscode-setup` inside `rdms-studica-dashboard_1.6.0_amd64.deb`, and the third desktop shortcut (`RDMS_VSCode_Studio.desktop`).
- **Backend & Safety Improvements:** Added `POST /api/v1/drive/cmd_vel` with E-Stop interlock; fixed thread-safe `rclpy` node teardown in `ROS2Bridge.stop()` (eliminating C++ `std::terminate` on process exit); added 8 new unit tests in `tests/unit/test_rdms_api.py` (**22/22 pytest tests passing** on Ubuntu 22.04 + ROS 2 Humble); authored `docs/software/PYTHON_API_GUIDE.md` and `docs/dashboard/VSCODE_EXTENSION_GUIDE.md`.

## [0.1.0] - 2026-12-15

### Added (Phases 4–10 — Complete Platform, `.deb`, Desktop Shortcuts, Media & Docs)
- **Robot ROS 2 Overlay (`robot/`):** Implemented `rdms_drive_bridge.py` (2WD/4WD/Mecanum/3WD Omni kinematics, odometry, watchdog & Ch 8 signal-only E-Stop software interlock), `rdms_tf_publisher.py` (REP-103 static TF from `sensors.yaml`), `rdms_robot_ctl.sh` (mutual exclusion between 2D SLAM & 3D VSLAM), and `config_generator.py` (`studica_params.yaml`, `ydlidar_params.yaml`, `slam_toolbox.yaml`, `nav2_params.yaml`, `robot.urdf`).
- **Offline-First 9-Tab Web Dashboard (`dashboard/` + `application/`):** Implemented FastAPI + WebSocket backend, native ROS 2 Humble `rclpy` bridge, Linux `evdev` gamepad manager, non-blocking headless GNOME Keyring guard, Dark Industrial / Light Professional themes, persistent safety/status bar, and **Tab 1 Robot Clean & Fresh Installation Wizard** modal.
- **Ubuntu Packaging & Shortcuts:** Built `deploy_student_laptop.sh` creating **both** `RDMS_Studica_Dashboard.desktop` and `RDMS_Workspace.desktop` shortcuts, plus `installers/offline/build_deb_package.sh` producing verified `release/rdms-studica-dashboard_0.1.0_amd64.deb` (41 MB, 100% offline-capable).
- **Verification, Media & Documentation:** Passed 14/14 unit & integration tests on Ubuntu 22.04 + ROS 2 Humble, deployed & verified live on both student laptop and VMX Pi 4 robot, recorded 12 labeled HD screenshots and 10 H.264 MP4 tab demo videos (`pageErrors = 0`), and authored the complete 11-document tutorial & reference suite (`INSTALLATION_GUIDE.md` through `TEST_REPORT.md`).

### Added (Phase 3 — Deployment System)
- Implemented structured target-tagged secret-redacting logging, OS keyring credential manager, Workspace Guard (Options A/B/C + backups + `install_manifest.json`), non-intrusive mDNS/ARP/scoped discovery, SSH/SFTP inspector, offline-resilient Git sync, post-install verifier, unified `install_rdms.sh` (with zero-apt robot `py_libs` fallback), and `RDMS_Online.zip` / `RDMS_Offline.zip` release builders.

### Added (Phase 1 & Phase 2)
- Completed read-only Phase 1 discovery across MacBook, Student Ubuntu Laptop, Studica VMX-pi Robot, `~/Documents/`, and official Studica ROS 2 repos (`DISCOVERY_REPORT.md`).
- Scaffolded `RDMS_Studica_WorldSkills/` repository, architecture-split dependency manifests (`x86_64` & `aarch64`), separated v1.0 YAML schemas, and Phase 2 architecture docs.
