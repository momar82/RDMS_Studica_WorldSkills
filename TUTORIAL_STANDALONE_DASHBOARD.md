# RDMS Complete Tutorial — Standalone Desktop Dashboard Edition (v1.6.0)

**Format:** Full-screen (`1440×900`) click-by-click guide with **strictly 2 steps per screen** and exact mouse pointer locations.  
**Hardware:** Student Ubuntu 22.04 Laptop (`x86_64`) + Studica WorldSkills AMR (`vmx@172.22.11.2`, ROS 2 Humble, zero robot internet).

---

## Before You Start — Launch the Dashboard

Double-click **`RDMS Studica AMR Dashboard`** on the Ubuntu Desktop (or run `rdms-dashboard` in a terminal).  
*(Install from `sudo apt install ./rdms-studica-dashboard_1.6.0_amd64.deb` if not yet installed.)*

---

## Screen 1 of 10 — Connect to the Studica Robot (Steps 1 & 2)

![Standalone Screen 1 — Steps 1 & 2](docs/media/tutorials/standalone/sa_01_steps_01_02.png)

- **Step 1:** Click **`Auto-Detect Robot`** to find the Studica VMX automatically on Development Ethernet (`172.22.11.2`) or Competition Hotspot (`10.12.34.2`).
- **Step 2:** Click **`Test & Connect SSH`** to verify the SSH connection to username `vmx` (never starts robot motors).

---

## Screen 2 of 10 — Verify Robot Hardware & Sync Clock (Steps 3 & 4)

![Standalone Screen 2 — Steps 3 & 4](docs/media/tutorials/standalone/sa_02_steps_03_04.png)

- **Step 3:** Click **`Inspect Robot`** to verify the Raspberry Pi 4, VMX HAL, official `~/studica_ws`, YDLidar (`10c4:ea60`), and Orbbec Gemini E (`2bc5:055c`/`065c`).
- **Step 4:** Click **`Sync Robot Clock (UTC)`** so the offline Raspberry Pi clock matches the laptop clock (prevents ROS 2 TF2 extrapolation errors in SLAM & RViz2).

---

## Screen 3 of 10 — Robot Clean & Fresh Setup Wizard (Steps 5 & 6)

*(Open this window by clicking **`Robot Clean & Fresh Setup Wizard...`** at the bottom of Tab 1 whenever deploying to a new or reset robot.)*

![Standalone Screen 3 — Steps 5 & 6](docs/media/tutorials/standalone/sa_03_steps_05_06.png)

- **Step 5:** Choose **`Preserve Workspace`** (keeps student files) or **`Clean Fresh Install`** (auto-backs up `~/RDMS_Workspace` first; never touches official `~/studica_ws` or VMX HAL).
- **Step 6:** Click **`Start Robot Installation`** to transfer ARM64 packages over SSH with **zero internet required on the robot**.

---

## Screen 4 of 10 — Start Robot ROS 2 Core & Monitor Status (Steps 7 & 8)

![Standalone Screen 4 — Steps 7 & 8](docs/media/tutorials/standalone/sa_04_steps_07_08.png)

- **Step 7:** In **Tab 2 (Robot Status)**, click **`Start Core`** to start `studica_control`, `rdms_tf_publisher`, and `rdms_drive_bridge` on the robot.
- **Step 8:** Click **`Refresh Status`** to inspect live Pi 4 CPU/RAM/Temperature, Battery voltage, NavX IMU, and active ROS 2 nodes.

---

## Screen 5 of 10 — Mechanical Drive Configuration (Steps 9 & 10)

![Standalone Screen 5 — Steps 9 & 10](docs/media/tutorials/standalone/sa_05_steps_09_10.png)

- **Step 9:** In **Tab 3 (Motor & Mechanical)**, choose your **Drive Type** (`2WD Diff`, `4WD Diff`, `4WD Mecanum`, or `3WD Omni`) and enter wheel diameter, track width, wheelbase, and chassis dimensions.
- **Step 10:** Click **`Save Mechanical Config`** (then click **`Generate ROS 2 Configs & Push`** in Tab 1 to regenerate `studica_params.yaml`, `nav2_params.yaml`, and `robot.urdf`).

---

## Screen 6 of 10 — RC Controller & Dead-Man Teleop (Steps 11 & 12)

![Standalone Screen 6 — Steps 11 & 12](docs/media/tutorials/standalone/sa_06_steps_11_12.png)

- **Step 11:** In **Tab 4 (RC Controller)**, plug in your USB/wireless gamepad and click **`Scan USB Controllers`** to verify live stick axes and buttons on the SVG controller diagram.
- **Step 12:** Click **`Enable Teleoperation`** only when the floor area is clear. The robot moves **only while holding `LB` (dead-man switch)** and stops instantly if the gamepad disconnects.

---

## Screen 7 of 10 — 3D Sensor Positioning & TF Extrinsics (Steps 13 & 14)

![Standalone Screen 7 — Steps 13 & 14](docs/media/tutorials/standalone/sa_07_steps_13_14.png)

- **Step 13:** In **Tab 6 (Sensors & Positioning)**, select a sensor (`YDLidar 360°`, `Orbbec Gemini E`, or `NavX IMU`) and adjust its `X, Y, Z` (meters) and `Roll, Pitch, Yaw` (degrees) relative to `base_link`.
- **Step 14:** Click **`Save Sensor Extrinsics`** to update `sensors.yaml` (strictly separated from `mechanical.yaml`) for SLAM, VSLAM, Nav2, and RViz2.

---

## Screen 8 of 10 — 2D SLAM Mapping & Saving Maps (Steps 15 & 16)

![Standalone Screen 8 — Steps 15 & 16](docs/media/tutorials/standalone/sa_08_steps_15_16.png)

- **Step 15:** In **Tab 7 (SLAM & Navigation)**, click **`Start LiDAR`** then **`Start 2D SLAM`** (`slam_toolbox`), and drive slowly around the arena with your RC Controller while watching `/map` build live.
- **Step 16:** Type a map name (e.g., `worldskills_arena_01`) and click **`Save Map`** to save `.yaml` + `.pgm` into `~/RDMS_Workspace/maps/`.

---

## Screen 9 of 10 — Autonomous Nav2 Navigation (Steps 17 & 18)

![Standalone Screen 9 — Steps 17 & 18](docs/media/tutorials/standalone/sa_09_steps_17_18.png)

- **Step 17:** After clicking **`Stop SLAM`** and **`Start Nav2`**, click directly on the **2D Map Canvas** to choose your destination pose (`X, Y`).
- **Step 18:** Click **`Send Goal (Confirm)`** and approve the safety confirmation dialog to dispatch the autonomous `/goal_pose` path.

---

## Screen 10 of 10 — 3D VSLAM (Orbbec) & Persistent E-STOP (Steps 19 & 20)

![Standalone Screen 10 — Steps 19 & 20](docs/media/tutorials/standalone/sa_10_steps_19_20.png)

- **Step 19:** In **Tab 8 (VSLAM)**, ensure 2D SLAM is stopped, start the Orbbec Gemini E camera on the robot, and click **`Start Laptop RTAB-Map VSLAM`** (offloaded to the student laptop to protect the Pi 4's 3.7 GiB RAM).
- **Step 20:** Click the persistent red **`E-STOP (SW INTERLOCK)`** button in the top safety bar at any time to immediately zero `/cmd_vel` and disable Titan over CAN. *(Note: VMX DIO Ch 8 E-Stop is signal-only; keep the master battery disconnect accessible.)*

---

## Complete Hands-On Robotics Examples (Robot ROS 2 + Student Laptop)

Every example below shows **both** what runs on the **Robot (`vmx@172.22.11.2`)** and what runs on the **Student Laptop (`qstss1`)**.

### Common Laptop ROS 2 Environment (Run once in any Laptop Terminal)
```bash
source /opt/ros/humble/setup.bash
export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp
export ROS_DOMAIN_ID=0
export CYCLONEDDS_URI="file://${HOME}/RDMS_Workspace/config/generated/cyclonedds.xml"
```

---

### Example 1 — Move the Robot in a Closed-Loop Square (`05_move_in_square.py`)

**1. Start Robot ROS 2 (SSH `ssh vmx@172.22.11.2`, OR click `Start Core` in Tab 2):**
```bash
bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-core
bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-lidar   # optional safety clearance check
```

**2. Run on Student Laptop:**
```bash
# Dry-run preview (verifies connection, battery, IMU & odometry without moving wheels):
~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/05_move_in_square.py

# Supervised physical 0.60 m x 0.60 m square (ensure 1.5 m x 1.5 m clear floor & E-Stop ready!):
~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/05_move_in_square.py --execute --side 0.60 --speed 0.20
```

---

### Example 2 — Avoid Obstacles Using YDLidar (`06_lidar_obstacle_avoidance.py`)

**1. Start Robot ROS 2 (SSH `ssh vmx@172.22.11.2`, OR Tab 2 + Tab 7):**
```bash
bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-core
bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-lidar
ros2 topic hz /scan   # Confirm ~10 Hz LiDAR scans
```

**2. Run on Student Laptop:**
```bash
# Safe sensor monitor mode (prints Front / Left / Right clearance without moving wheels):
~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/06_lidar_obstacle_avoidance.py

# Supervised reactive obstacle avoidance (runs for 30 s; Ctrl+C or Ch 8 E-Stop halts instantly):
~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/06_lidar_obstacle_avoidance.py --execute --clearance 0.55 --duration 30
```

---

### Example 3 — 2D SLAM Mapping & Nav2 Autonomous Navigation (`07_slam_mapping_and_navigation.py`)

**Phase A — Mapping (Build & Save Arena Map):**
- **Robot ROS 2** *(started automatically by `--phase map`, or run manually over SSH)*:
  ```bash
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh stop-camera
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-core
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-lidar
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-slam
  ```
- **Student Laptop:**
  ```bash
  ~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/07_slam_mapping_and_navigation.py --phase map --map-name arena_map
  # Drive slowly with Tab 4 RC Controller while watching Tab 7 or RViz2, then press ENTER to save!
  ```

**Phase B — Autonomous Navigation (Nav2):**
- **Robot ROS 2** *(started automatically by `--phase navigate`, or run manually over SSH)*:
  ```bash
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh stop-slam
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-nav2
  ```
- **Student Laptop:**
  ```bash
  # Dry-run check (starts Nav2 and lists waypoints):
  ~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/07_slam_mapping_and_navigation.py --phase navigate

  # Supervised autonomous waypoint mission:
  ~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/07_slam_mapping_and_navigation.py --phase navigate --execute
  ```

---

### Example 4 — Launch RViz2 Showing EVERY Sensor (`08_launch_rviz_all_sensors.sh`)

Shows **TF Tree**, **Studica AMR RobotModel (`robot.urdf`)**, **YDLidar `/scan`**, **Wheel Odometry `/odom`**, **SLAM `/map`**, **Nav2 `/plan` & `/local_costmap/costmap`**, and **Orbbec Gemini E RGB + Depth + 3D PointCloud2** simultaneously in one pre-configured RViz2 layout (`robot/configuration/rdms_all_sensors.rviz`).

- **One-Command Launch (Starts Robot ROS 2 Over SSH + Opens RViz2 on Laptop):**
  ```bash
  # Mode A — Core + YDLidar + Orbbec Gemini E (RGB + Depth + 3D PointCloud2):
  bash ~/RDMS_Workspace/app/rdms_api/examples/08_launch_rviz_all_sensors.sh --start-robot --mode camera

  # Mode B — Core + YDLidar + 2D SLAM Map (mutually exclusive with Orbbec on 3.7 GiB Pi 4):
  bash ~/RDMS_Workspace/app/rdms_api/examples/08_launch_rviz_all_sensors.sh --start-robot --mode slam
  ```
- **Or Manual 2-Terminal Launch:**
  - *Robot Terminal (`ssh vmx@172.22.11.2`):*
    ```bash
    bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-core
    bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-lidar
    bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-camera   # or start-slam
    ```
  - *Laptop Terminal:*
    ```bash
    bash ~/RDMS_Workspace/app/rdms_api/examples/08_launch_rviz_all_sensors.sh
    ```
