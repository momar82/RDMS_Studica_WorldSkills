# Changelog

All notable changes to `RDMS_Studica_WorldSkills` are documented in this file.

## [0.1.0] - 2026-12-15

### Added (Phase 3 — Deployment System)
- Implemented structured target-tagged logging with automatic secret redaction (`application/logging/logger.py`), OS keyring credential manager (`application/security/credentials.py`), and versioned YAML config validator (`application/core/config_loader.py`).
- Implemented Workspace Guard (`deployment/rollback/workspace_guard.py`) enforcing Option A (clean with timestamped backup + explicit confirmation), Option B (preserve student files + conflict reporting), Option C (cancel), and `install_manifest.json` generation.
- Implemented non-intrusive robot discovery (`deployment/discovery/robot_discovery.py`), key-first SSH/SFTP manager & robot inspector (`deployment/ssh/ssh_client.py`), offline-resilient MacBook ↔ Student Laptop Git sync (`deployment/transfer/git_sync.py`), and post-install verifier (`deployment/verification/verify_install.py`).
- Built unified online/offline installer (`installers/common/install_rdms.sh`) with automatic zero-apt isolated Python overlay fallback on air-gapped robots, plus release builders for `RDMS_Online.zip` and architecture-separated `RDMS_Offline.zip` (`x86_64` + `aarch64` `cp310` wheels + `SHA256SUMS` + `DEPENDENCY_MANIFEST.json`).
- Passed 9/9 unit tests and live isolated offline installation tests on both the `x86_64` student laptop and `aarch64` VMX Pi 4 robot (verified `rclpy` + `cv_bridge` + `numpy 1.26.4` + non-intrusive mDNS/SSH discovery).

### Added (Phase 1 & Phase 2)
- Completed read-only Phase 1 discovery across MacBook, Student Ubuntu Laptop (`qstss1-Latitude-5530`), Studica VMX-pi Robot (`vmx`), `~/Documents/` inventory, and official Studica ROS 2 repositories (`DISCOVERY_REPORT.md`).
- Initialized master Git repository and full project directory hierarchy (`RDMS_Studica_WorldSkills/`) with strict secret/artifact `.gitignore`.
- Created architecture-split dependency manifests for Student Laptop (`x86_64`) and Robot (`aarch64`) with NumPy `<2.0` ABI protection for ROS 2 Humble `cv_bridge`.
- Defined versioned YAML configuration schemas separating Mechanical Geometry (`robot/configuration/mechanical.yaml`), Sensor Extrinsics (`robot/configuration/sensors.yaml`), Hardware I/O (`robot/configuration/hardware_io.yaml`), Network Profiles (`application/configuration/network_profiles.yaml`), and RC Controller Profiles (`application/configuration/controller_profiles.yaml`).
- Authored Phase 2 technical architecture specifications under `docs/`.
