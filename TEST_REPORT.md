# RDMS Automated & Hardware Test Report

**Version:** `1.6.0`  
**Test Date:** `2026-12-15`  
**Environments Tested:**
- **MacBook (Dev Host):** macOS 26.5.1 (`x86_64`), Python 3.13.7, Node v25.6.1, Google Chrome + Playwright
- **Student Laptop:** `qstss1-Latitude-5530`, Ubuntu 22.04.5 LTS (`x86_64`), ROS 2 Humble, Python 3.10.12
- **Robot:** `vmx` (`172.22.11.2`), Raspberry Pi 4 Model B Rev 1.5 (`aarch64`), Ubuntu 22.04.4 LTS (`5.15.92-rt57-rt+`), ROS 2 Humble

---

## 1. Passed Software & Integration Tests (23 / 23 Pytest Passed on Ubuntu 22.04 + ROS 2 Humble)

Executed via `~/RDMS_Workspace/bin/rdms-python -m pytest -v tests/unit tests/integration` (`23 passed`, 0 skipped):

| Test Case | Suite | Status |
| :--- | :--- | :---: |
| `test_redact_secrets_strips_passwords_and_keys` | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_target_logger_tags_and_redacts_file_output` | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_credential_manager_ephemeral_and_forget` | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_cancel_makes_no_changes` (Workspace Guard Option C) | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_clean_requires_confirmation_and_creates_backup` (Option A) | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_preserve_keeps_student_config_and_reports_conflict` (Option B) | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_install_manifest_roundtrip` | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_dirty_student_changes_never_overwritten` (Git Sync) | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_offline_remote_reports_gracefully` (Git Sync Offline) | Unit (`test_phase3_deployment.py`) | **PASSED** |
| `test_config_mechanical_and_sensors_separation_and_generation` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_config_rejects_invalid_drive_and_dimensions` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_context_manager_guarantees_stop_on_exception` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_safety_confirmations_and_estop_interlock` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_velocity_clamping_and_holonomic_vs_differential` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_lidar_sector_clearance_and_unwired_dio_guard` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_slam_and_vslam_mutual_exclusion` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_vsix_package_integrity_if_built` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_lidar_obstacle_avoidance_decision_logic_and_rviz_preset` | Unit (`test_rdms_api.py`) | **PASSED** |
| `test_root_serves_offline_html_with_all_nine_tabs` | Integration (`test_dashboard_api.py`) | **PASSED** |
| `test_health_and_estop_safety_interlock` (blocks motor test without confirmation & under E-Stop) | Integration (`test_dashboard_api.py`) | **PASSED** |
| `test_mechanical_and_sensor_separation_and_ros_generation` (validates & rejects invalid drive type, generates 5 ROS 2 files) | Integration (`test_dashboard_api.py`) | **PASSED** |
| `test_network_profile_requires_confirmation_before_apply` (CycloneDDS preview & guard) | Integration (`test_dashboard_api.py`) | **PASSED** |
| `test_remaining_tabs_endpoints_respond_cleanly` (all 9 tab APIs + diagnostics JSON export) | Integration (`test_dashboard_api.py`) | **PASSED** |

---

## 2. Passed Live Target & Hardware-Connected Tests (Non-Motion)

| Test | Target | Verified Result |
| :--- | :--- | :--- |
| **Isolated Offline Laptop Install (`RDMS_Offline.zip`)** | Student Laptop (`x86_64`) | **PASSED** — `SHA256SUMS` verified, 50 `cp310` wheels installed `--no-index`, `rclpy` + `fastapi` + `paramiko` + `evdev` + `keyring` + `zeroconf` verified, `verify_install.py` passed. |
| **Isolated Offline Robot Install via SSH Transfer** | VMX Pi 4 (`aarch64`) | **PASSED (Zero Robot Internet)** — automatic `py_libs` overlay handled missing `python3.10-venv`; verified `numpy==1.26.4` + `cv_bridge` + `rclpy`; official VMX HAL (`/usr/local/lib/vmxpi/`) & `~/studica_ws` preserved untouched. |
| **Workspace Guard Option B Preserve Backup (Live)** | Student Laptop (`~/RDMS_Workspace`) | **PASSED** — timestamped archive created in `~/RDMS_Backups/`, 5 user YAMLs preserved with 0 overwrites. |
| **Ubuntu `.deb` Package Build & Inspection** | Ubuntu 22.04 `amd64` | **PASSED** — `rdms-studica-dashboard_1.6.0_amd64.deb` (45 MB) built cleanly via `dpkg-deb` with control metadata, `postinst`, bundled `x86_64` + `aarch64` wheels, `rdms-studica-amr-1.6.0.vsix`, `/usr/bin/rdms-dashboard`, `/usr/bin/rdms-setup`, `/usr/bin/rdms-vscode-setup`, and SHA-256 checksum. |
| **Desktop Shortcuts & VS Code Extension Install** | Student Laptop (`~/Desktop/` + VS Code `1.149.0`) | **PASSED** — Created `RDMS_Studica_Dashboard.desktop`, `RDMS_VSCode_Studio.desktop`, `RDMS_Workspace.desktop`, and `~/RDMS_Workspace/RDMS_Studica.code-workspace`; verified `qstss-robotics.rdms-studica-amr@1.6.0`, `ms-iot.vscode-ros@0.9.2`, `ms-vscode.cpptools@1.35.6`, `ms-python.python@2026.10.0`, and built-in `github.copilot-chat@0.77.0`. |
| **Live `rdms_api` Python SDK (Laptop & Robot)** | Laptop (`hybrid`) & VMX Pi 4 (`local_robot`, zero internet) | **PASSED** — Verified `StudicaRobot` context manager, `health()` (`version='1.6.0'`), schema validation, SLAM/VSLAM package detection, `numpy==1.26.4` + `cv_bridge` + `rclpy` compatibility, and clean exit code `0` on both architectures. |
| **Live Non-Intrusive Robot Discovery & SSH Inspect** | Laptop → `vmx@172.22.11.2` | **PASSED** — Discovered `vmx` via mDNS, verified `Raspberry Pi 4 Model B Rev 1.5`, `Ubuntu 22.04.4 LTS`, `VMX HAL`, `studica_ws`, YDLidar (`10c4:ea60`), Orbbec Gemini E (`2bc5:055c`/`065c`), live CPU/RAM/Temp (`45.3°C`), and clock drift detection. |
| **Live Native ROS 2 Bridge Startup** | Student Laptop (`ros2_running: true`) | **PASSED** — FastAPI server booted cleanly with native `rclpy` node running alongside WebSocket heartbeat stream. |

---

## 3. Passed Live 9-Tab Browser UI & Video Verification (`pageErrors = 0`)

Automated Playwright headless Chrome tests drove the live Student Laptop dashboard (`http://192.168.100.55:8765`) at `1440×900` with **0 JavaScript/page errors** across every tab, producing 12 labeled screenshots (`docs/media/screenshots/`) and 10 H.264 `.mp4` videos (`docs/media/videos/`):
- `tab01_setup.mp4` (SSH connect, mDNS Auto-Detect, Robot Inspect, **Robot Clean & Fresh Setup Wizard** modal, Dark ↔ Light theme toggle)
- `tab02_robot_status.mp4` (Live CPU/RAM/Temp metrics, ROS 2 Topics & Nodes queries)
- `tab03_motor_mechanical.mp4` (Live 2WD → 4WD Mecanum → 3WD Omni → 2WD 2D kinematic canvas redraw)
- `tab04_rc_controller.mp4` (Linux input scan & live SVG gamepad renderer)
- `tab05_gpio_actuators.mp4` (Verified VMX Ch 21/20/11/8 pinouts & honest pending badges)
- `tab06_sensors_3d.mp4` (USB sensor detection table & interactive drag-to-orbit 3D sensor TF canvas)
- `tab07_slam_navigation.mp4` (SLAM readiness checklist & click-to-place Nav2 goal on map canvas)
- `tab08_vslam.mp4` (Orbbec Gemini E & distributed laptop RTAB-Map architecture panel)
- `tab09_diagnostics_ros2.mp4` (Live ROS 2 graph refresh & audit logs)
- `rdms_full_9tab_walkthrough.mp4` (Combined end-to-end video walkthrough)

---

## 4. Pending Supervised Hardware Tests (Not Executed Unattended for Safety)

Per Strict Rule #11 and #12, the following physical-motion / physical-input tests were **intentionally NOT simulated or claimed passed** while unattended and should be run under operator supervision with the chassis elevated:
1. **Supervised Titan M0/M1 Bench Spin Test (Tab 3):** Elevate robot wheels off the ground, start `studica_control`, verify encoder distance & RPM direction on M0 (Left) and M1 (Right).
2. **Physical VMX DIO Ch 8 E-Stop & Ch 11 Push Button Press + Ch 20/21 LED Toggle (Tab 5):** Start `studica_control` + `rdms_drive_bridge.py`, press physical Ch 8 E-Stop, and confirm immediate `/titan0/titan_cmd disable` latch and Red LED activation.
3. **Physical USB / Wireless Gamepad Hotplug & Dead-Man Teleop Test (Tab 4):** Add `qstss1` to `input` group (`sudo usermod -aG input qstss1`), plug in a USB gamepad, verify live axes/buttons, hold `LB` dead-man to drive, and unplug mid-drive to confirm instant zero-velocity stop.
4. **Live Arena 2D SLAM Mapping & Nav2 Waypoint Run (Tab 7):** Sync robot clock, drive arena to build `/map`, save map, and verify Nav2 goal execution.
5. **Live Orbbec Gemini E + Laptop RTAB-Map VSLAM Run (Tab 8):** Verify real-time RGB-D streaming and RTAB-Map loop closure over Ethernet.
6. **Competition Hotspot (`vmx-1234`) Live Profile Switch Test:** Connect student laptop Wi-Fi to `vmx-1234`, switch Tab 1 profile to `competition`, and verify ROS 2 discovery over `10.12.34.2`.

---

## 5. Known Limitations

- **VMX DIO Ch 8 E-Stop is signal-only:** Software interlock disables Titan over CAN; it does not physically sever 12V battery power. Always keep the physical 40A master battery disconnect accessible during bench and arena testing.
- **Laptop `input` group:** On `qstss1-Latitude-5530`, user `qstss1` is not yet in the `input` group (flagged automatically by `verify_install.py` and Tab 1). Run `sudo usermod -aG input qstss1` and re-login to unlock `evdev` gamepad permissions.
- **Unwired Peripherals:** Servos, Elevator, Gripper, Ultrasonic, Sharp IR, Cobra, Buzzer, and Light Tower are modeled in `hardware_io.yaml` with `installed: false` and marked `Pending HW` until physically attached.
- **Base ROS 2 Humble `.deb`s:** `RDMS_Offline.zip` and `.deb` bundle all RDMS Python wheels (`x86_64` + `aarch64`); provisioning a completely blank Ubuntu 22.04 laptop without ROS 2 Humble offline still uses the existing `~/Documents/ROS2_TRANSFER_PACKAGE` (`amd64` `.deb`s) as a prerequisite.
