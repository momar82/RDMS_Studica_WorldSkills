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

| Visual Preview | Guide | Description |
| :---: | :--- | :--- |
| <a href="https://momar82.github.io/RDMS_Studica_WorldSkills/"><img src="docs/media/screenshots/00_smart_home_simulator.png" width="210" alt="Smart Home & Animated Robotics Simulator"></a> | **[🌐 Smart Home & Animated Simulator](https://momar82.github.io/RDMS_Studica_WorldSkills/)** | Interactive web homepage with 5-step first-time setup & 4 live 60 FPS robotics simulations (`docs/index.html`) |
| <a href="DASHBOARD_USER_GUIDE.md"><img src="docs/media/screenshots/00_beginner_cockpit.png" width="210" alt="Default Beginner Student Cockpit"></a> | **[🎓 Beginner Cockpit & Dashboard Guide](DASHBOARD_USER_GUIDE.md)** | Default Grade 10–11 Digital Twin Cockpit, 1-click Advanced 9-Tab Pro console, labeled screenshots & HD demo videos |
| <a href="TUTORIAL_STANDALONE_DASHBOARD.md"><img src="docs/media/tutorials/standalone/sa_01_steps_01_02.png" width="210" alt="Standalone Click Tutorial"></a> | **[🖥️ Standalone Click Tutorial (v1.1)](TUTORIAL_STANDALONE_DASHBOARD.md)** | Full-screen 2-step-per-screen click tutorial (10 screens, 20 steps with mouse pointers) + Square, LiDAR, SLAM & RViz2 |
| <a href="TUTORIAL_VSCODE_AND_PYTHON_API.md"><img src="docs/media/tutorials/vscode/vs_01_steps_01_02.png" width="210" alt="VS Code and Python API Click Tutorial"></a> | **[💻 VS Code & Python SDK Tutorial (v1.7)](TUTORIAL_VSCODE_AND_PYTHON_API.md)** | Full-screen 2-step-per-screen click tutorial for VS Code Studio, GitHub Copilot, ROS 2 launch & `rdms_api` missions |
| <a href="INSTALLATION_GUIDE.md"><img src="docs/media/screenshots/01_setup_dark_labeled.png" width="210" alt="Tab 1 Setup and Installation"></a> | **[📦 Complete Installation Guide](INSTALLATION_GUIDE.md)** | Fresh Ubuntu 22.04 student laptop prerequisites, `.deb` / `.zip` installation & automatic Desktop shortcuts |
| <a href="OFFLINE_INSTALLATION_GUIDE.md"><img src="docs/media/screenshots/01c_setup_light_theme_labeled.png" width="210" alt="Offline Installation & Workspace Guard"></a> | **[✈️ Offline Installation Guide](OFFLINE_INSTALLATION_GUIDE.md)** | Air-gapped `x86_64` + `aarch64` setup, SHA-256 verification & safe Workspace Guard backups |
| <a href="ROBOT_DEPLOYMENT_GUIDE.md"><img src="docs/media/screenshots/01b_robot_fresh_wizard_labeled.png" width="210" alt="Robot Clean and Fresh Setup Wizard"></a> | **[🤖 Zero-Internet Robot Deployment](ROBOT_DEPLOYMENT_GUIDE.md)** | Robot Clean & Fresh Setup Wizard, SSH package transfer & `rdms_robot_ctl.sh` preserving official Studica HAL |
| <a href="docs/software/PYTHON_API_GUIDE.md"><img src="docs/media/tutorials/vscode/vs_05_steps_09_10.png" width="210" alt="Python SDK Missions"></a> | **[🐍 Python API Reference (`rdms_api`)](docs/software/PYTHON_API_GUIDE.md)** | Programmatic robot config, safe drive, motor testing, YDLidar, IMU, Orbbec camera, VMX GPIO, 2D SLAM, Nav2 & VSLAM |
| <a href="docs/dashboard/VSCODE_EXTENSION_GUIDE.md"><img src="docs/media/tutorials/vscode/vs_02_steps_03_04.png" width="210" alt="VS Code Extension Panel"></a> | **[🧩 VS Code Extension Guide](docs/dashboard/VSCODE_EXTENSION_GUIDE.md)** | Embedded RDMS Dashboard inside VS Code (`rdms-studica-amr-1.7.0.vsix`), Copilot, ROS & C/C++ setup |
| <a href="NETWORK_CONFIGURATION.md"><img src="docs/media/screenshots/02_robot_status_labeled.png" width="210" alt="Robot Status and Networking"></a> | **[🌐 Network Configuration](NETWORK_CONFIGURATION.md)** | Development Ethernet (`172.22.11.2`) vs. Competition Hotspot, CycloneDDS & MacBook Git sync |
| <a href="HARDWARE_CONFIGURATION.md"><img src="docs/media/screenshots/03_motor_mechanical_2wd_labeled.png" width="210" alt="Motor, Wheels, Gears and Mechanical Configuration"></a> | **[⚙️ Hardware & Mechanical Configuration](HARDWARE_CONFIGURATION.md)** | `mechanical.yaml` (2WD/4WD/Mecanum/3WD Omni, Studica wheels & gears), `sensors.yaml`, `hardware_io.yaml` & E-Stop |
| <a href="SLAM_GUIDE.md"><img src="docs/media/screenshots/07_slam_navigation_labeled.png" width="210" alt="2D SLAM Mapping and Nav2"></a> | **[🗺️ 2D SLAM & Navigation Guide](SLAM_GUIDE.md)** | Live `slam_toolbox` mapping, map management, AMCL localization & Nav2 autonomous navigation |
| <a href="VSLAM_GUIDE.md"><img src="docs/media/screenshots/08_vslam_labeled.png" width="210" alt="3D Visual SLAM with Orbbec Gemini E"></a> | **[👁️ 3D Visual SLAM Guide](VSLAM_GUIDE.md)** | Distributed offload architecture: Orbbec Gemini E on Pi 4 + RTAB-Map 3D VSLAM on student laptop |
| <a href="TROUBLESHOOTING.md"><img src="docs/media/screenshots/09_diagnostics_ros2_labeled.png" width="210" alt="Diagnostics and ROS 2 Monitor"></a> | **[🛠️ Troubleshooting](TROUBLESHOOTING.md) & [✅ Test Report](TEST_REPORT.md)** | Field-tested fixes for CycloneDDS, TF2 clock sync, YDLidar X2 `115200` baud, automated & hardware test results, and [CHANGELOG.md](CHANGELOG.md) |

---

## 🔄 Dual-Version Release Policy
Every update to this repository is automatically applied, tested, and packaged into **both**:
- **`v1.1.0`** — Standalone Desktop Dashboard Edition (`release/v1.1/`)
- **`v1.7.0`** — VS Code Robotics Studio + Python SDK Edition (`release/v1.7/`)
