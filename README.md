# RDMS — Studica WorldSkills AMR Platform

**Robotics Deployment, Management & Control System (`RDMS_Studica_WorldSkills`) — v1.6.0**  
A complete, offline-first robotics deployment, configuration, diagnostics, 2D SLAM, offloaded 3D VSLAM, **VS Code Extension**, and **Python SDK (`rdms_api`)** platform for the **Studica WorldSkills Autonomous Mobile Robot (VMX-pi + Titan + ROS 2 Humble)**.

---

## Quick Install (Student Ubuntu 22.04 Laptop)

- **Option 1 — Ubuntu `.deb` Package (Recommended, 100% Offline-Capable):**
  ```bash
  sudo apt install ./release/rdms-studica-dashboard_1.6.0_amd64.deb
  rdms-vscode-setup   # Installs VS Code (if missing), Copilot, ROS, C/C++, Python & RDMS Extension
  ```
- **Option 2 — Offline `.zip` Bundle (Zero Internet on Laptop & Robot):**
  ```bash
  unzip release/RDMS_Offline.zip -d ~/rdms_install
  bash ~/rdms_install/installers/common/deploy_student_laptop.sh --mode offline --workspace-action preserve --deploy-robot
  ```
- **Option 3 — Online `.zip` Bundle (Includes VS Code + Core Extensions):**
  ```bash
  unzip release/RDMS_Online.zip -d ~/rdms_install
  bash ~/rdms_install/installers/common/deploy_student_laptop.sh --mode online --with-vscode --workspace-action preserve --deploy-robot
  ```

Setup automatically creates **three Ubuntu Desktop shortcuts**:
1. **`RDMS Studica AMR Dashboard`** — launches the offline-first 9-tab dashboard.
2. **`RDMS VS Code Robotics Studio`** — opens `~/RDMS_Workspace/RDMS_Studica.code-workspace` in VS Code with the embedded 9-tab RDMS extension, `rdms_api` IntelliSense, ROS, C/C++, and GitHub Copilot.
3. **`RDMS Workspace Folder`** — opens `~/RDMS_Workspace/` (missions, user YAML configs, saved maps, generated ROS 2 configs, logs).

---

## Documentation & Tutorials

| Guide | Purpose |
| :--- | :--- |
| [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md) | Complete step-by-step setup tutorial (`.deb`, `.zip`, fresh laptop prerequisites, desktop shortcuts) |
| [OFFLINE_INSTALLATION_GUIDE.md](OFFLINE_INSTALLATION_GUIDE.md) | Air-gapped `x86_64` + `aarch64` installation, SHA-256 verification & Workspace Guard |
| [ROBOT_DEPLOYMENT_GUIDE.md](ROBOT_DEPLOYMENT_GUIDE.md) | Tab 1 **Robot Clean & Fresh Setup Wizard**, CLI SSH transfer, `rdms_robot_ctl.sh` |
| [TUTORIAL_STANDALONE_DASHBOARD.md](TUTORIAL_STANDALONE_DASHBOARD.md) | **Full-Screen 2-Step-Per-Screen Click Tutorial (Standalone Edition):** 10 screens (20 steps) with mouse pointers + Square, LiDAR Avoidance, SLAM/Nav2 & RViz2 examples |
| [TUTORIAL_VSCODE_AND_PYTHON_API.md](TUTORIAL_VSCODE_AND_PYTHON_API.md) | **Full-Screen 2-Step-Per-Screen Click Tutorial (VS Code + `rdms_api` Edition):** 8 screens (16 steps) with mouse pointers + Robot & Laptop ROS 2 workflows |
| [DASHBOARD_USER_GUIDE.md](DASHBOARD_USER_GUIDE.md) | Complete 9-tab visual reference with **12 labeled screenshots** & **10 HD MP4 demo videos** |
| [docs/dashboard/VSCODE_EXTENSION_GUIDE.md](docs/dashboard/VSCODE_EXTENSION_GUIDE.md) | **v1.6:** VS Code Robotics Studio, Copilot + ROS + C/C++ setup, and embedded RDMS `.vsix` extension |
| [docs/software/PYTHON_API_GUIDE.md](docs/software/PYTHON_API_GUIDE.md) | **v1.6:** Complete `rdms_api` Python SDK guide (Config, Drive, Sensors, 2D SLAM, Nav2 & 3D VSLAM) |
| [NETWORK_CONFIGURATION.md](NETWORK_CONFIGURATION.md) | Development Ethernet vs. Competition `vmx-1234` Hotspot, CycloneDDS & MacBook Git sync |
| [HARDWARE_CONFIGURATION.md](HARDWARE_CONFIGURATION.md) | Separated `mechanical.yaml` vs. `sensors.yaml` vs. `hardware_io.yaml` & Ch 8 E-Stop safety |
| [SLAM_GUIDE.md](SLAM_GUIDE.md) | 2D `slam_toolbox` mapping, map saving/loading, AMCL localization & Nav2 |
| [VSLAM_GUIDE.md](VSLAM_GUIDE.md) | Orbbec Gemini E + Student Laptop offloaded RTAB-Map 3D VSLAM |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Verified solutions for clock drift, CycloneDDS, NumPy/cv_bridge ABI, `input` group & more |
| [TEST_REPORT.md](TEST_REPORT.md) | Full automated, live target, UI video & pending supervised hardware test results |
| [DISCOVERY_REPORT.md](DISCOVERY_REPORT.md) | Complete Phase 1 read-only hardware/software discovery & `~/Documents/` inventory |
| [CHANGELOG.md](CHANGELOG.md) | Release history |

---

## Media & Test Evidence
- **Labeled HD Screenshots (12):** `docs/media/screenshots/`
- **Tab-by-Tab HD MP4 Demo Videos (9 + Combined Walkthrough):** `docs/media/videos/rdms_full_9tab_walkthrough.mp4`
- **Architecture Specifications:** `docs/{software,hardware,installation,networking,dashboard}/`
