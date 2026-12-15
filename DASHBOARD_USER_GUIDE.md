# RDMS Dashboard User Guide (All 9 Tabs — Labeled Screenshots & Demo Videos)

The RDMS Dashboard runs locally at `http://127.0.0.1:8765` with **zero internet access required** and remains fully useful even when the robot is disconnected (editing geometry, sensor extrinsics, controller profiles, viewing saved maps, and preparing offline deployments).

- **Full Combined 9-Tab Video Walkthrough:** [rdms_full_9tab_walkthrough.mp4](docs/media/videos/rdms_full_9tab_walkthrough.mp4)

---

## Persistent Safety & Status Bar + Themes

Present at the top of every tab:
- **Status Pills:** Robot SSH Connection, Active Network Profile (`development` / `competition`), Motion State (`STOPPED` / `MOVING` / `LOCKED_ESTOP`), **E-Stop (Ch 8 Signal)** state, ROS 2 Bridge state, and Active Error Counter.
- **Theme Switcher:** Toggle between **Dark Industrial** and **Light Professional** themes (remembered automatically).
- **E-STOP (SW INTERLOCK):** Immediately zeroes `/cmd_vel`, zeroes all Titan channels, calls `/titan0/titan_cmd disable`, and disables teleoperation. *(Note: VMX DIO Ch 8 is signal-only; this is a software-interlocked stop, not a certified hardware 12V power disconnect.)*

![Light Professional Theme](docs/media/screenshots/01c_setup_light_theme_labeled.png)

---

## Tab 1 — Setup
**Demo Video:** [tab01_setup.mp4](docs/media/videos/tab01_setup.mp4)

1. View live Student Laptop OS, architecture, ROS 2 Humble/RMW status, network interfaces, disk space, and `input` group check.
2. Connect to the robot via SSH (key auth or OS keyring/session password — never plaintext) or click **Auto-Detect Robot** (mDNS + ARP + scoped subnet, never spinning motors).
3. Click **Inspect Robot** to verify Raspberry Pi 4B hardware, VMX HAL, `studica_ws`, USB sensors, and **Sync Robot Clock (UTC)** if drift is detected.
4. Preview and switch between **Development** and **Competition** CycloneDDS network profiles, check **MacBook Git Sync**, or launch the **Robot Clean & Fresh Setup Wizard...**.

![Tab 1 Setup](docs/media/screenshots/01_setup_dark_labeled.png)

---

## Tab 2 — Robot Status
**Demo Video:** [tab02_robot_status.mp4](docs/media/videos/tab02_robot_status.mp4)

Monitor live robot CPU load, RAM usage, SoC temperature, VMX 12V NiMH battery voltage & percentage (`/battery_state`), disk space, odometry pose, NavX IMU yaw, and LiDAR closest obstacle. Use the inspection buttons (`Refresh Status`, `Show Running ROS 2 Nodes`, `Read ROS 2 Status`, `Show ROS 2 Topics`, `Show ROS 2 Services`, `View Logs`) and core stack Start/Stop buttons. Errors automatically raise a red timestamped alert banner with the affected component until recovery is verified.

![Tab 2 Robot Status](docs/media/screenshots/02_robot_status_labeled.png)

---

## Tab 3 — Motor & Mechanical Configuration
**Demo Video:** [tab03_motor_mechanical.mp4](docs/media/videos/tab03_motor_mechanical.mp4)

- **Group A (Studica Titan Motor Control):** Select Titan channel M0–M3, set bounded speed (`≤ 0.60`) and duration (`≤ 3.0s`), confirm **"Wheels Elevated"** in the safety modal before running Forward/Reverse pulses, and monitor live encoder distance & RPM. Unwired auxiliary channels/servos/elevator/gripper are clearly marked `Pending HW`.
- **Group B (Mechanical Geometry — Separated from Sensors):** Choose `2WD Diff`, `4WD Diff`, `4WD Mecanum`, or `3WD Omni`; switch display units (`mm`, `cm`, `m`); edit wheel diameter, track width, wheelbase/omni radius, chassis dimensions, gear ratio, encoder distance-per-tick, and chain/belt/rack lengths; preview updates live on the **2D Top-View Kinematics Canvas**; validate and save to `mechanical.yaml`.

![Tab 3 Motor and 2WD Geometry](docs/media/screenshots/03_motor_mechanical_2wd_labeled.png)

![Tab 3 Dynamic Mecanum Geometry](docs/media/screenshots/03b_motor_mechanical_mecanum_labeled.png)

---

## Tab 4 — RC Controller
**Demo Video:** [tab04_rc_controller.mp4](docs/media/videos/tab04_rc_controller.mp4)

Automatically discovers USB and wireless-dongle controllers via Linux `evdev` / `/dev/input/js*` with live connect/disconnect/reconnect handling, SVG visual stick & button indicator, configurable deadzone, normal/turbo/slow speeds, axis/button indices, and YAML profile persistence. **Safety rule:** Discovery never moves the robot; you must explicitly click **Enable Teleoperation** and hold the dead-man button (`LB`), and unplugging the controller immediately publishes zero velocity.

![Tab 4 RC Controller](docs/media/screenshots/04_rc_controller_labeled.png)

---

## Tab 5 — GPIO & Actuators
**Demo Video:** [tab05_gpio_actuators.mp4](docs/media/videos/tab05_gpio_actuators.mp4)

Displays verified Studica VMX-pi HAL assignments organized into **Digital Outputs** (Red LED Ch 21, Green LED Ch 20), **Digital Inputs** (Push Button Ch 11, Signal-Only E-Stop Ch 8), and **Actuators** (Wired 2WD Titan motors M0/M1 vs. pending Servos, Elevator, Gripper, Light Tower, Ultrasonic, Sharp IR, Cobra). Toggle outputs directly when connected to `studica_control`.

![Tab 5 GPIO and Actuators](docs/media/screenshots/05_gpio_actuators_labeled.png)

---

## Tab 6 — Sensors & Sensor Positioning
**Demo Video:** [tab06_sensors_3d.mp4](docs/media/videos/tab06_sensors_3d.mp4)

Lists detected USB/onboard sensors (YDLidar 360°, Orbbec Gemini E 3D Depth Camera, VMX NavX 9-Axis IMU) with drivers, TF frames, and ROS 2 topics. Edit each sensor's physical **REP-103 mounting extrinsics** (`X, Y, Z, Roll, Pitch, Yaw` relative to `base_link` — strictly separate from mechanical geometry and intrinsic calibration) while dragging to orbit the live **3D Robot & Sensor Frame Visualizer**.

![Tab 6 Sensors and 3D Positioning](docs/media/screenshots/06_sensors_positioning_3d_labeled.png)

---

## Tab 7 — SLAM, Mapping & Navigation
**Demo Video:** [tab07_slam_navigation.mp4](docs/media/videos/tab07_slam_navigation.mp4)

Organized into **A. SLAM Readiness** (packages, `/scan`, `/odom`, VSLAM mutual exclusion, Start/Stop `slam_toolbox`), **B. Live 2D OccupancyGrid & LiDAR Canvas**, **C. Localization** (pose X/Y/Yaw), **D. Navigation** (click map to set goal + mandatory confirmation modal before autonomous motion + Cancel/Stop Nav2), and **E. Motion Planner & Saved Maps Manager** (`~/RDMS_Workspace/maps`).

![Tab 7 SLAM and Navigation](docs/media/screenshots/07_slam_navigation_labeled.png)

---

## Tab 8 — VSLAM
**Demo Video:** [tab08_vslam.mp4](docs/media/videos/tab08_vslam.mp4)

Uses the detected **Orbbec Gemini E** RGB-D camera (`orbbec_camera gemini_e.launch.py`) on the VMX Pi 4 while offloading compute-heavy **RTAB-Map** (`rtabmap_slam` + `rtabmap_odom`) onto the 15 GiB i7-1265U student laptop. Enforces mutual exclusion with 2D LiDAR SLAM to protect Pi 4 memory.

![Tab 8 VSLAM](docs/media/screenshots/08_vslam_labeled.png)

---

## Tab 9 — Diagnostics & ROS 2 Monitor
**Demo Video:** [tab09_diagnostics_ros2.mp4](docs/media/videos/tab09_diagnostics_ros2.mp4)

Inspect live ROS 2 nodes, topics + message types, services, actions, installed packages, and target-tagged (`[LAPTOP]` / `[ROBOT]`) secret-redacted audit logs. Click **Export Complete Diagnostics Report** to download a complete JSON bundle covering laptop specs, robot inspection, ROS 2 graph, telemetry, network profiles, and install manifest.

![Tab 9 Diagnostics and ROS 2 Monitor](docs/media/screenshots/09_diagnostics_ros2_labeled.png)
