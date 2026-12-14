# RDMS — Studica WorldSkills AMR Platform

**Robotics Deployment, Management & Control System (`RDMS_Studica_WorldSkills`)**  
A modular, offline-capable robotics deployment, configuration, diagnostics, SLAM, and VSLAM platform built specifically for the **Studica WorldSkills Autonomous Mobile Robot (VMX-pi + Titan + ROS 2 Humble)**.

---

## Platform Overview

RDMS coordinates three machines cleanly:
1. **MacBook (Master Development Host):** Master Git repository, source development, documentation, online (`RDMS_Online.zip`) and offline (`RDMS_Offline.zip`) release generation, and Git sync to the student laptop.
2. **Student Ubuntu Laptop (`x86_64`, Ubuntu 22.04, ROS 2 Humble):** Runs the offline-first RDMS Dashboard, stores installers, deploys packages to the robot over SSH without requiring robot internet access, handles USB/wireless RC controller input, and runs heavy 3D VSLAM (RTAB-Map) offloaded from the robot.
3. **Studica WorldSkills AMR (`vmx`, Raspberry Pi 4B + VMX-pi, `aarch64`, Ubuntu 22.04 RT, ROS 2 Humble):** Runs the preserved official Studica `studica_control` HAL, YDLidar 2D scanner, Orbbec Gemini E 3D camera, RDMS kinematics/odometry/safety overlay (`~/RDMS_Workspace/`), 2D SLAM Toolbox, and Nav2.

## Architectural Guarantees

- **Zero Destruction of Official Studica Software:** Preserves the VMX Ubuntu 22.04 PREEMPT_RT image, VMX HAL (`/usr/local/lib/vmxpi/`), and built `~/studica_ws` (`be11123`), `~/ydlidar_ros2_ws`, and `~/orbbec_ws` workspaces. All RDMS configs and nodes deploy into an isolated overlay (`~/RDMS_Workspace/`).
- **Strict Separation of Mechanical Geometry vs. Sensor Extrinsics:** `robot/configuration/mechanical.yaml` defines drive kinematics and chassis geometry; `robot/configuration/sensors.yaml` defines REP-103 sensor mounting transforms (`base_link -> laser_frame / camera_link / imu_link`).
- **Offline-First & Disconnected Usability:** The dashboard operates with zero internet access and remains useful even when the robot is disconnected (editing geometry, controller mappings, reviewing saved maps, and building deployment packages).
- **Honest Operational Safety:** VMX DIO Channel 8 is a **signal-only E-Stop** (it does not physically cut 12V battery power to Titan). RDMS enforces an automatic robot-side software safety interlock (Channel 8 trigger or comms timeout immediately disables Titan and zeroes `/cmd_vel`) and clearly distinguishes this from a certified hardware power cutoff.

## Repository Layout

| Directory | Purpose |
| :--- | :--- |
| `application/` | Core backend services, network/controller config schemas, logging, security/keyring |
| `dashboard/` | Offline-first local web dashboard (FastAPI backend + modular SPA frontend + themes) |
| `robot/` | Versioned robot YAML configs, ROS 2 overlay nodes, launch files, safety interlocks |
| `dependencies/` | Architecture-split manifests (`laptop/` `x86_64` vs `robot/` `aarch64`) |
| `installers/` | Online (`RDMS_Online.zip`) & Offline (`RDMS_Offline.zip`) installer scripts & builders |
| `deployment/` | SSH, SFTP transfer, mDNS/ARP/scoped discovery, verification, workspace backup/rollback |
| `docs/` | Technical architecture, hardware baseline, networking, deployment, SLAM/VSLAM guides |
| `tests/` | Unit, integration, networking, and hardware verification suites |

## Documentation Index

- [Phase 1 Discovery Report](DISCOVERY_REPORT.md)
- [System & Software Architecture](docs/software/ARCHITECTURE.md)
- [Hardware Baseline & Safety](docs/hardware/HARDWARE_BASELINE.md)
- [Deployment & Installer Architecture](docs/installation/DEPLOYMENT_ARCHITECTURE.md)
- [Network & CycloneDDS Architecture](docs/networking/NETWORK_ARCHITECTURE.md)
- [Dashboard Architecture](docs/dashboard/ARCHITECTURE.md)
- [Changelog](CHANGELOG.md)
