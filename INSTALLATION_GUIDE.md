# RDMS Installation & Setup Guide (Complete Step-by-Step Tutorial)

**Platform:** Studica WorldSkills Autonomous Mobile Robot (AMR)  
**Supported OS:** Ubuntu 22.04 LTS (`x86_64` Student Laptop & `aarch64` VMX-pi Robot)  
**ROS 2 Version:** ROS 2 Humble Hawksbill (`rmw_cyclonedds_cpp`)

---

## 1. Choose Your Installation Package

RDMS v1.6 provides **four** verified release artifacts under `release/`:

| Release Artifact | Best For | Internet Required? |
| :--- | :--- | :--- |
| **`rdms-studica-dashboard_1.6.0_amd64.deb`** (45 MB) | **Easiest 1-click Ubuntu Student Laptop install** (includes bundled `x86_64` + `aarch64` wheels, `rdms-studica-amr-1.6.0.vsix`, `/usr/bin/rdms-dashboard`, `/usr/bin/rdms-setup`, `/usr/bin/rdms-vscode-setup`, and Desktop shortcuts) | **No** for RDMS & `.vsix` (internet only for optional `rdms-vscode-setup` Copilot/VS Code download) |
| **`RDMS_Offline.zip`** (48 MB) | Air-gapped classroom/competition USB deployment without requiring `sudo apt` | **No** (zero internet on laptop and robot) |
| **`RDMS_Online.zip`** (7.0 MB) | Lightweight distribution when the student laptop has internet access | Laptop: Yes / **Robot: Never** |
| **`rdms-studica-amr-1.6.0.vsix`** (20 KB) | Standalone VS Code extension package (`code --install-extension rdms-studica-amr-1.6.0.vsix`) | **No** (100% offline) |

---

## 2. Fresh Student Laptop Prerequisites (One-Time)

1. Install **Ubuntu 22.04 LTS (`x86_64`)** and **ROS 2 Humble** (`ros-humble-desktop`, `ros-humble-rmw-cyclonedds-cpp`, `ros-humble-slam-toolbox`, `ros-humble-navigation2`, `ros-humble-rtabmap-ros`).
   - *Offline tip:* If provisioning a completely blank laptop with no internet, install your team's `ROS2_TRANSFER_PACKAGE` (`amd64` `.deb`s) first.
2. Add the student user to the `input`, `dialout`, and `video` groups (required for USB gamepads via `evdev`, LiDAR serial, and cameras), then log out and back in:
   ```bash
   sudo usermod -aG input,dialout,video $USER
   ```
3. Configure **Ethernet** (Development Mode) with static IP `172.22.11.247/24` (netmask `255.255.255.0`, no gateway) to talk to the robot at `172.22.11.2` while keeping Wi-Fi free for MacBook sync/internet.
4. *(Recommended)* Set up passwordless SSH key authentication to the robot (`vmx` lowercase):
   ```bash
   ssh-keygen -t ed25519
   ssh-copy-id vmx@172.22.11.2
   ```

---

## 3. Method A: Installing via Ubuntu `.deb` Package (Recommended)

Copy `rdms-studica-dashboard_1.6.0_amd64.deb` onto the student laptop and run:

```bash
sha256sum -c rdms-studica-dashboard_1.6.0_amd64.deb.sha256
sudo apt install ./rdms-studica-dashboard_1.6.0_amd64.deb
# Optional (with internet): install VS Code (if missing) + GitHub Copilot + ROS + C/C++ + Python + RDMS Extension:
rdms-vscode-setup
```

What happens automatically:
1. Installs the complete RDMS platform, `rdms_api` Python SDK, bundled `x86_64` laptop wheels, bundled `aarch64` robot wheels, and `rdms-studica-amr-1.6.0.vsix` into `/opt/rdms-studica/`.
2. Installs CLI commands `/usr/bin/rdms-dashboard`, `/usr/bin/rdms-setup`, and `/usr/bin/rdms-vscode-setup`.
3. Initializes `~/RDMS_Workspace/` (preserving any existing student files!) and generates validated ROS 2 configs under `~/RDMS_Workspace/config/generated/`.
4. Creates **Desktop Shortcuts** on `~/Desktop/`:
   - **`RDMS Studica AMR Dashboard`** — starts the local FastAPI + ROS 2 backend and opens the standalone 9-tab dashboard window.
   - **`RDMS VS Code Robotics Studio`** — opens `~/RDMS_Workspace/RDMS_Studica.code-workspace` in VS Code with the embedded 9-tab RDMS extension, `rdms_api` IntelliSense, and GitHub Copilot (sign in once with your verified GitHub account in VS Code).
   - **`RDMS Workspace Folder`** — opens `~/RDMS_Workspace/` directly in the Ubuntu file manager (missions, configs, saved maps, logs, backups).

> See [docs/dashboard/VSCODE_EXTENSION_GUIDE.md](docs/dashboard/VSCODE_EXTENSION_GUIDE.md) and [docs/software/PYTHON_API_GUIDE.md](docs/software/PYTHON_API_GUIDE.md) for VS Code, GitHub Copilot sign-in, and Python SDK tutorials.

---

## 4. Method B: Installing via `RDMS_Offline.zip` or `RDMS_Online.zip`

```bash
unzip RDMS_Offline.zip -d ~/rdms_install
bash ~/rdms_install/installers/common/deploy_student_laptop.sh \
  --mode offline \
  --workspace-action preserve \
  --deploy-robot \
  --robot-ip 172.22.11.2 \
  --robot-user vmx
```

*(For Online mode, replace `RDMS_Offline.zip` with `RDMS_Online.zip` and `--mode offline` with `--mode online`.)*

---

## 5. First Launch & Verification

1. Double-click **`RDMS Studica AMR Dashboard`** on your Ubuntu Desktop (or run `rdms-dashboard` in a terminal).
2. In **Tab 1 — Setup**, verify your laptop network interfaces and click **Test & Connect SSH** → **Inspect Robot**.
3. If a clock drift warning appears (normal for offline Raspberry Pi 4 robots), click **Sync Robot Clock (UTC)** so ROS 2 TF2 transforms align cleanly.

![Tab 1 Setup Overview](docs/media/screenshots/01_setup_dark_labeled.png)

4. To perform a clean or fresh robot installation directly from the UI, click **Robot Clean & Fresh Setup Wizard...** in Tab 1 (see [ROBOT_DEPLOYMENT_GUIDE.md](ROBOT_DEPLOYMENT_GUIDE.md)).
