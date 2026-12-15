# RDMS Installation & Setup Guide (Complete Step-by-Step Tutorial)

**Platform:** Studica WorldSkills Autonomous Mobile Robot (AMR)  
**Supported OS:** Ubuntu 22.04 LTS (`x86_64` Student Laptop & `aarch64` VMX-pi Robot)  
**ROS 2 Version:** ROS 2 Humble Hawksbill (`rmw_cyclonedds_cpp`)

---

## 1. Choose Your Installation Package

RDMS provides **three** verified release formats under `release/`:

| Release Artifact | Best For | Internet Required? |
| :--- | :--- | :--- |
| **`rdms-studica-dashboard_0.1.0_amd64.deb`** (41 MB) | **Easiest 1-click Ubuntu Student Laptop install** (includes bundled `x86_64` + `aarch64` wheels, `/usr/bin/rdms-dashboard`, `/usr/bin/rdms-setup`, App Menu icon, and both Desktop shortcuts) | **No** (100% offline-capable once base Ubuntu/ROS 2 deps exist) |
| **`RDMS_Offline.zip`** (41 MB) | Air-gapped classroom/competition USB deployment without requiring `sudo apt` | **No** (zero internet on laptop and robot) |
| **`RDMS_Online.zip`** (160 KB) | Lightweight distribution when the student laptop has internet access | Laptop: Yes / **Robot: Never** |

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

Copy `rdms-studica-dashboard_0.1.0_amd64.deb` onto the student laptop and run:

```bash
sha256sum -c rdms-studica-dashboard_0.1.0_amd64.deb.sha256
sudo apt install ./rdms-studica-dashboard_0.1.0_amd64.deb
```

What happens automatically:
1. Installs the complete RDMS platform + bundled `x86_64` laptop wheels + bundled `aarch64` robot wheels into `/opt/rdms-studica/`.
2. Installs CLI commands `/usr/bin/rdms-dashboard` and `/usr/bin/rdms-setup`.
3. Initializes `~/RDMS_Workspace/` (preserving any existing student files!) and generates validated ROS 2 configs under `~/RDMS_Workspace/config/generated/`.
4. Creates **two Desktop Shortcuts** on `~/Desktop/`:
   - **`RDMS Studica AMR Dashboard`** — starts the local FastAPI + ROS 2 backend and opens the dashboard window.
   - **`RDMS Workspace Folder`** — opens `~/RDMS_Workspace/` directly in the Ubuntu file manager (configs, saved maps, logs, backups).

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
