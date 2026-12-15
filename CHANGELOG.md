# Changelog

All notable changes to `RDMS_Studica_WorldSkills` are documented in this file.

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
