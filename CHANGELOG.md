# Changelog

All notable changes to `RDMS_Studica_WorldSkills` are documented in this file.

## [1.6.0] - 2026-12-15

### Added (v1.6 — VS Code Robotics Studio, Embedded Dashboard Extension & Python SDK)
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
