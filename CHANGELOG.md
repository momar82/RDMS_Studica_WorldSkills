# Changelog

All notable changes to `RDMS_Studica_WorldSkills` are documented in this file.

## [0.1.0] - 2026-12-15

### Added (Phase 1 & Phase 2)
- Completed read-only Phase 1 discovery across MacBook, Student Ubuntu Laptop (`qstss1-Latitude-5530`), Studica VMX-pi Robot (`vmx`), `~/Documents/` inventory, and official Studica ROS 2 repositories (`DISCOVERY_REPORT.md`).
- Initialized master Git repository and full project directory hierarchy (`RDMS_Studica_WorldSkills/`) with strict secret/artifact `.gitignore`.
- Created architecture-split dependency manifests for Student Laptop (`x86_64`) and Robot (`aarch64`) with NumPy `<2.0` ABI protection for ROS 2 Humble `cv_bridge`.
- Defined versioned YAML configuration schemas separating Mechanical Geometry (`robot/configuration/mechanical.yaml`), Sensor Extrinsics (`robot/configuration/sensors.yaml`), Hardware I/O (`robot/configuration/hardware_io.yaml`), Network Profiles (`application/configuration/network_profiles.yaml`), and RC Controller Profiles (`application/configuration/controller_profiles.yaml`).
- Authored Phase 2 technical architecture specifications under `docs/`.
