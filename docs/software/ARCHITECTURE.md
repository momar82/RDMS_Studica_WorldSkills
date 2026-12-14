# System & Software Architecture — RDMS Platform

**Version:** 0.1.0 (Phase 2 Architecture)

---

## 1. Three-Node System Topology

```
+-------------------------------------------------------------------+
|  MacBook (Master Development Host — macOS x86_64)                 |
|  - Master Git Repository: RDMS_Studica_WorldSkills/               |
|  - Builds RDMS_Online.zip & RDMS_Offline.zip                      |
|  - Git Push/Pull Sync to Student Laptop (when on shared Wi-Fi)    |
+----------------------------------+--------------------------------+
                                   | Wi-Fi (Dev Mode only; optional/intermittent)
+----------------------------------v--------------------------------+
|  Student Ubuntu Laptop (Ubuntu 22.04 x86_64, i7-1265U, 15GB RAM)  |
|  - Overlay Workspace: ~/RDMS_Workspace/                           |
|  - FastAPI + WebSocket Backend (venv w/ --system-site-packages)   |
|  - Local Web Dashboard (Browser OR Standalone App Window Mode)    |
|  - Native ROS 2 Humble Bridge (rclpy + CycloneDDS)                |
|  - USB / Wireless Gamepad Driver (evdev -> dead-man -> /cmd_vel)  |
|  - Offloaded 3D VSLAM Engine (RTAB-Map SLAM + Visual Odometry)    |
|  - SSH/SFTP Deployment & Robot Discovery Engine                   |
+----------------------------------+--------------------------------+
                                   | Dev: Ethernet 172.22.11.0/24
                                   | Comp: Wi-Fi AP vmx-1234 (10.12.34.0/24)
+----------------------------------v--------------------------------+
|  Studica WorldSkills AMR (RPi 4B + VMX-pi, aarch64, 3.7GB RAM)    |
|  - Preserved Official Workspaces:                                 |
|      ~/studica_ws (studica_control @ be11123)                     |
|      ~/ydlidar_ros2_ws (ydlidar_ros2_driver)                      |
|      ~/orbbec_ws (OrbbecSDK_ROS2 — Gemini E)                      |
|  - RDMS Overlay Workspace: ~/RDMS_Workspace/                      |
|      * Generated studica_params.yaml (passed via params_file:=)   |
|      * rdms_drive_bridge (2WD/4WD/Mecanum/3WD Omni + Odometry)    |
|      * rdms_safety_interlock (Ch 8 E-Stop + watchdog -> Titan)    |
|      * rdms_tf_publisher (base_link -> sensors from sensors.yaml) |
|      * 2D SLAM Toolbox & Nav2 (mutually exclusive with 3D VSLAM)  |
+-------------------------------------------------------------------+
```

---

## 2. Zero-Destruction Overlay Workspace Design

To satisfy the strict requirement of preserving Studica's official OS image, VMX HAL (`/usr/local/lib/vmxpi/`), and existing compiled ROS 2 workspaces:
- RDMS **never overwrites** `~/studica_ws/src/...`, `~/ydlidar_ros2_ws/src/...`, or `~/orbbec_ws/src/...`.
- Instead, RDMS installs into `~/RDMS_Workspace/`:
  ```
  ~/RDMS_Workspace/
  ├── install_manifest.json          # Installed version, date, arch, packages, status
  ├── .venv/                         # Python venv (--system-site-packages for rclpy)
  ├── repo/                          # Working Git checkout (laptop) or deployed runtime (robot)
  ├── config/
  │   ├── user/                      # Student-edited versioned YAML configs (preserved on update)
  │   │   ├── mechanical.yaml
  │   │   ├── sensors.yaml
  │   │   ├── hardware_io.yaml
  │   │   ├── network_profiles.yaml
  │   │   └── controller_profiles.yaml
  │   └── generated/                 # Auto-generated ROS 2 runtime artifacts
  │       ├── studica_params.yaml    # Passed via params_file:= to studica_launch.py
  │       ├── ydlidar_params.yaml    # Uses /dev/ydlidar symlink, no hardcoded TF
  │       ├── slam_toolbox.yaml
  │       ├── nav2_params.yaml
  │       ├── robot.urdf             # Generated from mechanical.yaml + sensors.yaml
  │       └── cyclonedds.xml         # Profile-bound interface XML
  ├── maps/                          # Saved 2D occupancy grids (.pgm/.yaml) & 3D RTAB-Map (.db)
  ├── logs/                          # Structured JSONL & per-node runtime logs
  └── backups/                       # Pre-clean-install & pre-sync timestamped snapshots
  ```

---

## 3. Configuration Rendering Pipeline (Strict Separation)

1. **`mechanical.yaml`** (Chassis, Drive Type, Wheel Geometry, Motor Assignments, Gear Ratios, Encoders)
   - Feeds `rdms_drive_bridge` kinematics & odometry (`/cmd_vel -> /titan0/m_N/cmd`, `/titan0/m_N/encoder -> /odom` + TF `odom -> base_link`).
   - Feeds `studica_params.yaml` Titan channel config (`dist_per_tick`, `invert_*`, `encoder_mode`).
   - Feeds `nav2_params.yaml` (`robot_radius` / `footprint`, velocity & acceleration limits).
2. **`sensors.yaml`** (REP-103 `x, y, z, roll, pitch, yaw` Mounting Extrinsics & Frame IDs)
   - Feeds `rdms_tf_publisher` / `robot_state_publisher` (`base_link -> laser_frame`, `base_link -> camera_link`, `base_link -> imu_link`).
   - Feeds `ydlidar_params.yaml` and `orbbec_camera` launch arguments (`frame_id`).
   - Consumed automatically by SLAM Toolbox, Nav2 costmaps, and RTAB-Map VSLAM.
3. **`hardware_io.yaml`** (VMX Power, Titan CAN ID, DIO Channels, Optional Servos/Sensors)
   - Feeds `studica_params.yaml` (`power`, `titan`, `imu`, `dio`, and enabled optional components).
   - Controls which hardware controls are active vs. marked *"Pending Hardware Integration"* in the Dashboard.

All YAML files are validated via Pydantic schemas **before** saving or regenerating ROS 2 files.

---

## 4. Operational Safety & Software-Interlocked E-Stop Architecture

Discovery confirmed that VMX DIO Channel 8 (`/estop/state`, active-low `False` = pressed) is a **signal-only E-Stop** and does not physically cut 12V battery power to the Titan controller. Therefore:

1. **Honest Labeling:** The Dashboard persistent safety bar explicitly labels this control **"Software-Interlocked E-Stop (Ch 8 Signal + Titan Disable)"** and never represents it as a certified hardware power cutoff.
2. **Robot-Side Autonomous Safety Interlock (`rdms_safety_interlock`):**
   - Runs directly on the robot so safety still triggers if Wi-Fi/Ethernet disconnects.
   - Subscribes to `/estop/state` (`std_msgs/Bool`) and monitors heartbeat/command freshness.
   - On Ch 8 active (`False`), dashboard E-Stop command, or teleop timeout/disconnect:
     1. Immediately publishes zero `Twist` to `/cmd_vel` and zero duty to `/titan0/m_{0..3}/cmd`.
     2. Calls `/titan0/titan_cmd` with `params="disable"` (cuts motor output inside Titan).
     3. Cancels any active Nav2 `NavigateToPose` action goals.
     4. Sets Red LED (`/red_led/cmd = true`) and clears Green LED (`/green_led/cmd = false`).
   - **Latched Recovery:** Motors remain locked out until Ch 8 returns `True` (released) **and** the operator explicitly confirms reset in the Dashboard.
3. **Motor Bench Test Safeguards:** Every motor/actuator test requires explicit confirmation ("wheels elevated"), enforces bounded duration/speed limits, and provides an immediate Stop button.
4. **Zero Motion During Discovery/Install:** Automated discovery and installation scripts never invoke motor commands.

---

## 5. Offline-First & Disconnected Robot Mode

The Dashboard backend separates **Local State** (always available) from **Live Robot State** (active when SSH and/or ROS 2 discovery is healthy):
- **When Robot is Disconnected:** Students can still edit/validate `mechanical.yaml` (with live 2D top-view visualization), edit `sensors.yaml` (with 3D coordinate visualization), test and map USB/wireless gamepads, browse previously saved 2D/3D maps, inspect historical diagnostics/logs, and prepare/verify deployment packages.
- **When Robot Reconnects:** Live telemetry (`/battery_state`, `/imu`, `/odom`, `/scan`, CPU/RAM/temp, ROS 2 nodes/topics), motor testing, DIO testing, SLAM, and VSLAM controls automatically become available after explicit enablement.
