# 🤖 RDMS — Studica WorldSkills AMR Platform

**Robotics Deployment, Management & Control System (`RDMS_Studica_WorldSkills`)**  
**Active Synchronized Releases: `v1.1.0` (Standalone Desktop) & `v1.7.0` (VS Code Robotics Studio + Python SDK)**

[![Interactive Smart Home & Simulator](https://img.shields.io/badge/Smart%20Home%20%26%20Animated%20Simulator-Open%20Live%20Site-0ea5e9?style=for-the-badge)](https://momar82.github.io/RDMS_Studica_WorldSkills/)
[![Download v1.7.0](https://img.shields.io/badge/Release-v1.7.0%20VS%20Code%20%2B%20SDK-22c55e?style=for-the-badge)](https://github.com/momar82/RDMS_Studica_WorldSkills/releases/tag/v1.7.0)
[![Download v1.1.0](https://img.shields.io/badge/Release-v1.1.0%20Standalone-6366f1?style=for-the-badge)](https://github.com/momar82/RDMS_Studica_WorldSkills/releases/tag/v1.1.0)

> **🌐 Interactive Smart Home Page & 60 FPS Robotics Simulation Tutorial:**  
> 👉 **[https://momar82.github.io/RDMS_Studica_WorldSkills/](https://momar82.github.io/RDMS_Studica_WorldSkills/)**  
> Includes interactive animated simulations for **Square Drive & Kinematics (2WD vs Mecanum)**, **360° YDLidar Obstacle Avoidance (click to drop obstacles)**, **SLAM Mapping & Tap-to-Go Navigation**, and **VMX-pi GPIO & Safety E-Stop** — plus a 5-step first-time onboarding guide!

---

## ✨ Key Highlights

- **🎓 Default Grade 10–11 Beginner Cockpit + 1-Click Advanced 9-Tab Pro Mode:**
  - Opens in a clean **Beginner Digital Twin Cockpit** (*My Robot* clickable hardware twin, *Drive* with `🐢 Turtle / 🚶 Normal / 🐇 Fast`, *Map & Go*, *Guided Missions*, and *🔒 Coach Setup*).
  - Click **`⚙️ Advanced`** in the top bar anytime to unlock the full **9-Tab WorldSkills Engineering Console**.
- **🔒 Supervisor Password Guard:** Server-side PBKDF2-SHA256 verification protects robot setup, Fresh Install Wizard, and all configuration overwrites across every tab (while keeping E-Stop instant).
- **📸 Genuine Studica Part Photos Offline:** All 16 `?` parameter help popups bundle official Studica wheels, Maverick 12V motor, gears, Titan Quad, VMX-pi, YDLidar X2, and Orbbec Gemini photos locally (zero internet needed).
- **📡 Verified Live Hardware Stack:** Official `studica_control` (VMX-pi + Titan CAN ID 42), YDLidar X2 (`115200` baud, `11.6 Hz`), Orbbec Gemini E (live RGB + Depth + 3D PointCloud), Full VMX GPIO Hardware Test Suite, 2D `slam_toolbox` + Nav2, and offloaded 3D RTAB-Map VSLAM.
- **✈️ 100% Zero-Internet Competition Architecture:** Separate `x86_64` laptop wheels and `aarch64` robot wheels, Workspace Guard backups, and Development Ethernet ↔ Competition Wi-Fi Hotspot switching.

---

## 🚀 First-Time Setup (5 Minutes on Student Ubuntu 22.04 Laptop)

1. **Download your edition** from **[GitHub Releases](https://github.com/momar82/RDMS_Studica_WorldSkills/releases)**:
   - **`v1.7.0` (Recommended — VS Code + Python SDK + Dashboard):** `RDMS_v1.7_Offline.zip` (or `RDMS_v1.7_Online.zip`)
   - **`v1.1.0` (Standalone Dashboard only):** `RDMS_v1.1_Offline.zip` (or `RDMS_v1.1_Online.zip`)
2. **Install on the Student Ubuntu Laptop:**
   ```bash
   # Offline (Zero Internet on Laptop & Robot):
   unzip RDMS_v1.7_Offline.zip -d ~/rdms_install
   bash ~/rdms_install/installers/common/deploy_student_laptop.sh --mode offline --workspace-action preserve --deploy-robot

   # Or Ubuntu .deb package (when built on Ubuntu):
   sudo apt install ./rdms-studica-dashboard_1.7.0_amd64.deb
   rdms-vscode-setup   # v1.7 only: VS Code + Copilot + ROS + C/C++ + RDMS Extension
   ```
3. **Connect to the Studica Robot:** Plug Ethernet between the student laptop and VMX-pi (`172.22.11.2`, user `vmx`) or join the robot's competition Wi-Fi hotspot.
4. **Launch:** Double-click **`RDMS Studica AMR Dashboard`** on your Ubuntu Desktop (opens in **Beginner Mode** by default) and click **⚡ Wake Up All Systems**!
5. **Run Guided Missions:** Open **🚀 Missions** inside the cockpit to launch *Drive in a Square*, *LiDAR Obstacle Dodger*, *Lights & Buttons GPIO Lab*, *Autonomous Room Explorer*, or *RViz2 All-Sensors View*.

---

## 📚 Complete Documentation & Tutorials

| Guide | Description |
| :--- | :--- |
| **[🌐 Smart Home & Animated Simulator](https://momar82.github.io/RDMS_Studica_WorldSkills/)** | Interactive web homepage with 5-step onboarding & 4 live 60 FPS robotics simulations (`docs/index.html`) |
| **[TUTORIAL_STANDALONE_DASHBOARD.md](TUTORIAL_STANDALONE_DASHBOARD.md)** | Full-screen 2-step-per-screen click tutorial (10 screens, 20 steps with mouse pointers) + Square, LiDAR, SLAM & RViz2 |
| **[TUTORIAL_VSCODE_AND_PYTHON_API.md](TUTORIAL_VSCODE_AND_PYTHON_API.md)** | Full-screen 2-step-per-screen click tutorial for VS Code Studio + `rdms_api` Python SDK |
| **[INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md)** | Fresh Ubuntu 22.04 laptop prerequisites, `.deb` / `.zip` installation & desktop shortcuts |
| **[OFFLINE_INSTALLATION_GUIDE.md](OFFLINE_INSTALLATION_GUIDE.md)** | Air-gapped `x86_64` + `aarch64` setup, SHA-256 verification & Workspace Guard |
| **[ROBOT_DEPLOYMENT_GUIDE.md](ROBOT_DEPLOYMENT_GUIDE.md)** | Robot Clean & Fresh Setup Wizard, SSH package transfer & `rdms_robot_ctl.sh` |
| **[DASHBOARD_USER_GUIDE.md](DASHBOARD_USER_GUIDE.md)** | Complete visual dashboard reference with labeled screenshots & HD demo videos |
| **[docs/software/PYTHON_API_GUIDE.md](docs/software/PYTHON_API_GUIDE.md)** | Complete `rdms_api` Python SDK guide (Config, Drive, Sensors, GPIO, SLAM, Nav2, VSLAM) |
| **[docs/dashboard/VSCODE_EXTENSION_GUIDE.md](docs/dashboard/VSCODE_EXTENSION_GUIDE.md)** | VS Code Extension (`rdms-studica-amr-1.7.0.vsix`), Copilot, ROS & C/C++ setup |
| **[NETWORK_CONFIGURATION.md](NETWORK_CONFIGURATION.md)** | Development Ethernet vs. Competition Hotspot, CycloneDDS & MacBook Git sync |
| **[HARDWARE_CONFIGURATION.md](HARDWARE_CONFIGURATION.md)** | `mechanical.yaml`, `sensors.yaml`, `hardware_io.yaml` & Ch 8 E-Stop safety interlock |
| **[SLAM_GUIDE.md](SLAM_GUIDE.md)** & **[VSLAM_GUIDE.md](VSLAM_GUIDE.md)** | 2D `slam_toolbox` + Nav2 and offloaded Orbbec Gemini E + RTAB-Map 3D VSLAM |
| **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** | Field-tested fixes for CycloneDDS, TF2 clock sync, YDLidar X2 115200 baud & USB permissions |
| **[TEST_REPORT.md](TEST_REPORT.md)** & **[CHANGELOG.md](CHANGELOG.md)** | Automated & hardware test results and full release history |

---

## 🔄 Dual-Version Release Policy
Every update to this repository is automatically applied, tested, and packaged into **both**:
- **`v1.1.0`** — Standalone Desktop Dashboard Edition (`release/v1.1/`)
- **`v1.7.0`** — VS Code Robotics Studio + Python SDK Edition (`release/v1.7/`)
