# RDMS v1.6 Complete Tutorial — VS Code Robotics Studio, Python API (`rdms_api`) & RViz2

**Format:** Full-screen (`1440×900`) click-by-click guide with **strictly 2 steps per screen** and exact mouse pointer locations.  
**Includes:** VS Code + GitHub Copilot + ROS + C/C++ setup, Embedded 9-Tab RDMS Extension, and complete **Robot ROS 2 + Student Laptop** examples for **Square Motion**, **YDLidar Obstacle Avoidance**, **2D SLAM Mapping + Nav2 Navigation**, and **RViz2 Showing Every Sensor**.

---

## One-Time Setup on Student Ubuntu 22.04 Laptop

```bash
# 1. Install RDMS v1.6 (.deb includes offline wheels, rdms_api & rdms-studica-amr-1.6.0.vsix):
sudo apt install ./rdms-studica-dashboard_1.6.0_amd64.deb

# 2. Install VS Code (if missing) + GitHub Copilot + ROS + C/C++ + Python + RDMS Extension:
rdms-vscode-setup
```

Then double-click **`RDMS VS Code Robotics Studio`** on the Ubuntu Desktop (or run `code ~/RDMS_Workspace/RDMS_Studica.code-workspace`).

---

## Screen 1 of 8 — Sign In to GitHub Copilot & Open RDMS Sidebar (Steps 1 & 2)

![VS Code Screen 1 — Steps 1 & 2](docs/media/tutorials/vscode/vs_01_steps_01_02.png)

- **Step 1:** Click the **Accounts** icon (bottom-left) → **Sign in with GitHub** with your verified GitHub account to enable **GitHub Copilot & Copilot Chat**. *(When you switch to the robot's offline `vmx-1234` hotspot, the RDMS Extension, Pylance, and `rdms_api` continue working 100% offline.)*
- **Step 2:** Click the **`RDMS Studica AMR`** robot icon in the left Activity Bar to open live Robot Telemetry, Dashboard Controls, YAML Configs, and Python Examples.

---

## Screen 2 of 8 — Embedded 9-Tab Dashboard & Persistent E-STOP (Steps 3 & 4)

![VS Code Screen 2 — Steps 3 & 4](docs/media/tutorials/vscode/vs_02_steps_03_04.png)

- **Step 3:** Click **`Open 9-Tab Dashboard`** in the RDMS Sidebar. The extension auto-starts the local FastAPI + ROS 2 backend (`http://127.0.0.1:8765`) and renders the complete 9-tab dashboard directly inside a VS Code tab.
- **Step 4:** Notice the red **`RDMS E-STOP`** button pinned in the bottom-left VS Code Status Bar — click it from anywhere in VS Code to immediately stop `/cmd_vel` and disable Titan (Ch 8 signal-only interlock).

---

## Screen 3 of 8 — Edit YAML Configs & Generate/Push ROS 2 Files (Steps 5 & 6)

![VS Code Screen 3 — Steps 5 & 6](docs/media/tutorials/vscode/vs_03_steps_05_06.png)

- **Step 5:** Under **ROBOT CONFIGS (YAML)**, click **`mechanical.yaml`** (or **`sensors.yaml`**) to edit physical drive geometry and sensor extrinsics directly in VS Code with full syntax highlighting.
- **Step 6:** Click the **`Generate` (Gear)** button to validate schemas, regenerate `studica_params.yaml`, `ydlidar_params.yaml`, `slam_toolbox.yaml`, `nav2_params.yaml`, `robot.urdf`, and push them over SSH to `vmx@172.22.11.2`.

---

## Screen 4 of 8 — Example 1: Move Robot in a Square (Steps 7 & 8)

**Script:** [`rdms_api/examples/05_move_in_square.py`](rdms_api/examples/05_move_in_square.py) (also copied into `~/RDMS_Workspace/missions/examples/`).

![VS Code Screen 4 — Steps 7 & 8](docs/media/tutorials/vscode/vs_04_steps_07_08.png)

- **Step 7 (Robot ROS 2 — Terminal 1):** Start the Studica core stack on the robot (`ssh vmx@172.22.11.2` or Sidebar → **Control Robot ROS 2 Stack... → Start Core**):
  ```bash
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-core
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-lidar
  ```
- **Step 8 (Laptop Python — Editor Play Button / Terminal 2):** Click **`Run in RDMS Environment`** (top-right) to dry-run safely, or run with `--execute` in a clear `1.5 m × 1.5 m` floor area:
  ```bash
  source /opt/ros/humble/setup.bash
  export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp
  export CYCLONEDDS_URI="file://${HOME}/RDMS_Workspace/config/generated/cyclonedds.xml"
  ~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/05_move_in_square.py --execute --side 0.60
  ```

---

## Screen 5 of 8 — Example 2: Avoid Obstacles Using YDLidar (Steps 9 & 10)

**Script:** [`rdms_api/examples/06_lidar_obstacle_avoidance.py`](rdms_api/examples/06_lidar_obstacle_avoidance.py) — 10 Hz reactive 3-sector avoidance (**Front `-35°..+35°`**, **Left `+35°..+105°`**, **Right `-105°..-35°`**).

![VS Code Screen 5 — Steps 9 & 10](docs/media/tutorials/vscode/vs_05_steps_09_10.png)

- **Step 9 (Robot ROS 2 — Terminal 1):** Start Core + YDLidar on the robot and verify `/scan`:
  ```bash
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-core
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-lidar
  ros2 topic hz /scan
  ```
- **Step 10 (Laptop Python — Editor Play Button / Terminal 2):** Click **`Run in RDMS Environment`** to watch live sector distances first, then run supervised avoidance:
  ```bash
  ~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/06_lidar_obstacle_avoidance.py --execute --clearance 0.55 --duration 30
  ```

---

## Screen 6 of 8 — Example 3A: 2D SLAM Mapping (Steps 11 & 12)

**Script:** [`rdms_api/examples/07_slam_mapping_and_navigation.py`](rdms_api/examples/07_slam_mapping_and_navigation.py) (`--phase map`).

![VS Code Screen 6 — Steps 11 & 12](docs/media/tutorials/vscode/vs_06_steps_11_12.png)

- **Step 11 (Robot ROS 2 — Terminal 1):** Start Core, YDLidar, and 2D `slam_toolbox` *(automatically enforces mutual exclusion with Orbbec camera to protect Pi 4's 3.7 GiB RAM)*:
  ```bash
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh stop-camera
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-core
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-lidar
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-slam
  ```
- **Step 12 (Laptop Python — Terminal 2):** Launch mapping, drive slowly around the arena with the RC Controller while watching `/map`, and press **Enter** to save `~/RDMS_Workspace/maps/arena_map.yaml` + `.pgm`:
  ```bash
  ~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/07_slam_mapping_and_navigation.py --phase map --map-name arena_map
  ```

---

## Screen 7 of 8 — Example 3B: Nav2 Autonomous Navigation (Steps 13 & 14)

**Script:** [`rdms_api/examples/07_slam_mapping_and_navigation.py`](rdms_api/examples/07_slam_mapping_and_navigation.py) (`--phase navigate`).

![VS Code Screen 7 — Steps 13 & 14](docs/media/tutorials/vscode/vs_07_steps_13_14.png)

- **Step 13 (Robot ROS 2 — Sidebar Stack Control / Terminal 1):** Click **`Control Robot ROS 2 Stack...`** (or run over SSH) to stop SLAM and launch Nav2 using your RDMS-generated `nav2_params.yaml`:
  ```bash
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh stop-slam
  bash ~/RDMS_Workspace/app/robot/scripts/rdms_robot_ctl.sh start-nav2
  ```
- **Step 14 (Laptop Python — Editor Play Button / Terminal 2):** Click **`Run in RDMS Environment`** or run supervised autonomous waypoints:
  ```bash
  ~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/07_slam_mapping_and_navigation.py --phase navigate --execute
  ```

---

## Screen 8 of 8 — Example 4: Run RViz2 Showing EVERY Sensor (Steps 15 & 16)

**Launcher & Preset:** [`rdms_api/examples/08_launch_rviz_all_sensors.sh`](rdms_api/examples/08_launch_rviz_all_sensors.sh) + [`robot/configuration/rdms_all_sensors.rviz`](robot/configuration/rdms_all_sensors.rviz).

![VS Code Screen 8 — Steps 15 & 16](docs/media/tutorials/vscode/vs_08_steps_15_16.png)

- **Step 15 (Robot ROS 2 + Laptop Launch):** Run the one-command launcher in the VS Code terminal — it starts the Robot ROS 2 stack over SSH, configures `CYCLONEDDS_URI` on the laptop, and launches RViz2:
  ```bash
  # Show TF + RobotModel + YDLidar /scan + /odom + Orbbec RGB + Depth + 3D PointCloud2:
  bash ~/RDMS_Workspace/app/rdms_api/examples/08_launch_rviz_all_sensors.sh --start-robot --mode camera

  # OR show TF + RobotModel + YDLidar /scan + /odom + 2D SLAM /map + Nav2 /plan:
  bash ~/RDMS_Workspace/app/rdms_api/examples/08_launch_rviz_all_sensors.sh --start-robot --mode slam
  ```
- **Step 16 (RViz2 Displays Panel):** Inspect or toggle every confirmed sensor in the left **Displays** panel:
  | RViz2 Display | ROS 2 Topic / Source | Sensor Hardware |
  | :--- | :--- | :--- |
  | **TF Tree** | `/tf`, `/tf_static` | `map → odom → base_link → laser_frame, camera_link, imu_link` |
  | **RobotModel** | `/robot_description` | RDMS-generated `robot.urdf` |
  | **YDLidar 360° Scan** | `/scan` (Best Effort) | Studica YDLidar (`10c4:ea60`, `/dev/ydlidar`) |
  | **Wheel Odometry** | `/odom` | Titan M0/M1 encoders + NavX 9-axis IMU |
  | **SLAM Occupancy Map** | `/map` | `slam_toolbox` 2D occupancy grid |
  | **Nav2 Plan & Costmap** | `/plan`, `/local_costmap/costmap` | Nav2 global planner & local obstacle inflation |
  | **Orbbec 3D PointCloud2** | `/camera/depth/points` | Orbbec Gemini E (`2bc5:055c` / `065c`) |
  | **Orbbec RGB & Depth** | `/camera/color/image_raw`, `/camera/depth/image_raw` | Orbbec Gemini E live color & depth panels |

---

### Running Your Python Mission Directly on the Robot (Autonomous Competition Mode)
Any `rdms_api` script you write in VS Code can also be copied to the robot (`scp my_mission.py vmx@172.22.11.2:~/RDMS_Workspace/missions/`) and executed autonomously on the Pi 4 with **zero laptop and zero internet**:
```bash
ssh vmx@172.22.11.2
source /opt/ros/humble/setup.bash
~/RDMS_Workspace/bin/rdms-python ~/RDMS_Workspace/missions/examples/05_move_in_square.py --host 127.0.0.1 --execute
```
