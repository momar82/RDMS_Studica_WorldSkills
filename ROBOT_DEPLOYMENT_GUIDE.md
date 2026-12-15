# Robot Deployment Guide (Studica VMX-pi / Raspberry Pi 4)

**Target:** `vmx@172.22.11.2` (Development Ethernet) or `vmx@10.12.34.2` (Competition Hotspot `vmx-1234`)  
**Policy:** Zero destruction of official Studica OS, PREEMPT_RT kernel (`5.15.92-rt57-rt+`), VMX HAL (`/usr/local/lib/vmxpi/`), `~/studica_ws`, `~/ydlidar_ros2_ws`, or `~/orbbec_ws`.

---

## 1. Using the Tab 1 "Robot Clean & Fresh Setup Wizard" (GUI)

1. Open the RDMS Dashboard on the student laptop (`RDMS Studica AMR Dashboard` Desktop icon).
2. In **Tab 1 — Setup**, click **Robot Clean & Fresh Setup Wizard...**.
3. Configure:
   - **Robot IP Address** (`172.22.11.2` for Ethernet, `10.12.34.2` for `vmx-1234` hotspot) and **SSH Username** (`vmx`).
   - **Package Source Mode:** `Offline ARM64 Bundle` (uses wheels cached locally in `~/RDMS_Workspace/packages/robot_aarch64/wheels` or `/opt/rdms-studica/packages/robot_aarch64/wheels` — zero internet needed!).
   - **Robot Workspace Action:** Choose **Option A — Clear & Fresh Install (Backup First)** to wipe & rebuild `/home/vmx/RDMS_Workspace` cleanly after a timestamped backup, or **Option B — Preserve Student Configs & Update**.
4. Check the mandatory confirmation box (plus optional **Auto UTC Clock Sync** and **Push Generated ROS 2 Configs**), then click **Start Robot Setup**.
5. Watch live `[ROBOT]` progress logs stream in Tab 1. **No robot motors are ever started during installation.**

![Robot Clean & Fresh Setup Wizard](docs/media/screenshots/01b_robot_fresh_wizard_labeled.png)

---

## 2. CLI Robot Deployment (Alternative)

```bash
bash ~/RDMS_Workspace/app/installers/common/install_rdms.sh \
  --mode offline \
  --target robot \
  --workspace-action clean \
  --confirm-clean \
  --robot-ip 172.22.11.2 \
  --robot-user vmx \
  --skip-apt
```

---

## 3. Managing the Robot ROS 2 Stack (`rdms_robot_ctl.sh`)

On the robot, RDMS provides `/home/vmx/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh` (also triggered safely from Dashboard Tabs 2, 7, and 8):

| Command | Action |
| :--- | :--- |
| `rdms_robot_ctl.sh start-core` | Generates configs, launches official `studica_launch.py params_file:=~/RDMS_Workspace/config/generated/studica_params.yaml`, starts `rdms_tf_publisher.py` & `rdms_drive_bridge.py` (with Ch 8 E-Stop interlock) |
| `rdms_robot_ctl.sh start-lidar` | Starts `ydlidar_ros2_driver_node` using `/dev/ydlidar` & `ydlidar_params.yaml` (no duplicate hardcoded TF) |
| `rdms_robot_ctl.sh start-slam` | Starts `slam_toolbox` (blocked automatically if Orbbec 3D camera is active) |
| `rdms_robot_ctl.sh start-nav2` | Starts `nav2_bringup` using mechanical footprint & sensor frames |
| `rdms_robot_ctl.sh start-camera` | Starts `orbbec_camera gemini_e.launch.py` (blocked automatically if 2D SLAM is active) |
| `rdms_robot_ctl.sh estop` | Engages software-interlocked E-Stop (`/rdms/software_estop=true`, zero `/cmd_vel`, `/titan0/titan_cmd disable`) |
| `rdms_robot_ctl.sh stop-all` | Engages E-Stop and stops all RDMS/ROS 2 nodes cleanly |
