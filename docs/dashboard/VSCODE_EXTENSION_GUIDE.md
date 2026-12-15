# RDMS v1.6 — VS Code Robotics Studio & Extension Guide

RDMS v1.6 turns **Visual Studio Code** on the student Ubuntu 22.04 laptop into an all-in-one Robotics Development & Control Studio combining:
- **Official VS Code** (`sudo apt install ./code_*.deb`)
- **Core Extensions**: GitHub Copilot (`GitHub.copilot`), GitHub Copilot Chat (`GitHub.copilot-chat`), ROS (`ms-iot.vscode-ros`), C/C++ (`ms-vscode.cpptools`), and Python (`ms-python.python`)
- **RDMS Studica AMR Extension (`rdms-studica-amr-1.6.0.vsix`)**: Embedded 9-Tab Robotics Dashboard, Activity Bar Telemetry & Config Explorer, Persistent Status Bar + Software-Interlocked E-STOP, Robot Clean & Fresh Setup Wizard, and `rdms_api` Python snippets/runner.

---

## 1. Automated Installation (Ubuntu 22.04 Student Laptop)

### Option A — Via the `.deb` Installer (Recommended)
```bash
sudo apt install ./rdms-studica-dashboard_1.6.0_amd64.deb
rdms-vscode-setup
```
- The `.deb` automatically installs the RDMS workspace (`~/RDMS_Workspace`), creates Desktop shortcuts, and installs `rdms-studica-amr-1.6.0.vsix` offline if VS Code is already installed.
- Running `rdms-vscode-setup` (with internet access) installs VS Code if missing (`code_*.deb`), installs GitHub Copilot, Copilot Chat, ROS, C/C++, Python, and configures `~/RDMS_Workspace/RDMS_Studica.code-workspace` + the **RDMS VS Code Robotics Studio** desktop shortcut.

### Option B — From `RDMS_Online.zip` or `RDMS_Offline.zip`
```bash
bash installers/common/deploy_student_laptop.sh --mode online --with-vscode
```

### Option C — Air-Gapped Classroom USB Cache
On an internet-connected machine, run:
```bash
bash installers/offline/cache_vscode_offline.sh ./vscode_offline
```
Place `vscode_offline/` next to `RDMS_Offline.zip` on the USB stick; `install_vscode_suite.sh --mode offline` will install VS Code from the cached `.deb` and install our bundled `rdms-studica-amr-1.6.0.vsix` with zero internet.

---

## 2. Signing In to GitHub Copilot (One-Time Interactive Step)

1. Double-click **RDMS VS Code Robotics Studio** on the Ubuntu Desktop (or run `code ~/RDMS_Workspace/RDMS_Studica.code-workspace`).
2. Click the **Accounts** icon in the bottom-left corner of VS Code → **Sign in with GitHub**.
3. Authorize with your verified GitHub account (GitHub Education / Student Developer Pack gives free Copilot access).
4. **Offline Competition Note:** When switching the student laptop Wi-Fi to the robot's `vmx-1234` hotspot (no internet), GitHub Copilot automatically goes standby while the **RDMS Extension, Embedded 9-Tab Dashboard, Pylance IntelliSense, and `rdms_api`** continue running 100% offline.

---

## 3. Using the RDMS VS Code Extension

1. **Activity Bar (`RDMS Studica AMR` robot icon):**
   - **Robot & Live Telemetry:** Live SSH connection, active network profile, ROS 2 status, E-Stop state, Battery V/%, and NavX IMU yaw.
   - **Dashboard & Robot Controls:** Open the full 9-Tab Dashboard inside VS Code, launch the **Robot Clean & Fresh Setup Wizard**, connect/discover the robot, control Core/LiDAR/SLAM/Nav2/VSLAM stacks, create a new Python mission script, or engage E-STOP.
   - **Robot Configurations (YAML):** Click `mechanical.yaml`, `sensors.yaml`, `hardware_io.yaml`, or `network_profiles.yaml` to edit directly in VS Code, then click the gear icon (**Validate & Generate ROS 2 Files**) to push to the robot.
   - **Saved Maps & Python Examples:** Quick-open saved SLAM maps and `rdms_api` example scripts.
2. **Persistent Bottom Status Bar:**
   - Left indicator shows live Robot IP & Battery voltage (clicking opens the 9-Tab Dashboard).
   - Red **`RDMS E-STOP`** button triggers Software-Interlocked E-STOP from anywhere inside VS Code.
3. **Python Snippets & One-Click Runner:**
   - Type `rdms-init`, `rdms-config`, `rdms-drive`, `rdms-slam`, `rdms-vslam`, or `rdms-nav` in any `.py` file.
   - Click the **Play (Run Active Python Script in RDMS Environment)** icon in the top-right editor toolbar to execute the script with ROS 2 Humble + `~/RDMS_Workspace/bin/rdms-python`.
