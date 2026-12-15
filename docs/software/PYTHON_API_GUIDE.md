# RDMS v1.6 Python API Guide (`rdms_api`)

The **`rdms_api`** SDK provides a single, strongly typed, GitHub Copilot- and Pylance-friendly Python interface to configure, monitor, drive, map (2D SLAM), navigate (Nav2), and run 3D VSLAM on the **Studica WorldSkills Autonomous Mobile Robot (AMR)**.

The **exact same script** runs:
- **On the Student Ubuntu Laptop** (inside VS Code using `~/RDMS_Workspace/bin/rdms-python`, over ROS 2 CycloneDDS and/or the local RDMS FastAPI backend at `http://127.0.0.1:8765`),
- **Directly on the Studica VMX Raspberry Pi 4** (using `/home/vmx/RDMS_Workspace/bin/rdms-python` in autonomous competition mode with zero internet), and
- **Offline (no robot connected)** for editing mechanical geometry, sensor extrinsics, validating schemas, generating ROS 2 parameter files, and browsing saved maps.

---

## 1. Quick Start

```python
from rdms_api import StudicaRobot

with StudicaRobot(host="172.22.11.2") as robot:
    print("Health:", robot.health())
    print("Battery:", robot.battery.voltage, "V")
    print("IMU Yaw:", robot.imu.yaw_deg, "deg")
    print("Front LiDAR min distance:", robot.lidar.min_distance(-30, 30), "m")
```

> **Safety Guarantee:** Using `with StudicaRobot(...) as robot:` guarantees that `robot.drive.stop()` is called automatically when the block exits, even on an exception or `Ctrl+C`.

---

## 2. Full Robot Setup & Configuration (`robot.config`)

Mechanical geometry (`mechanical.yaml`) and sensor mounting extrinsics (`sensors.yaml`) are strictly separated and validated before generating ROS 2 files.

```python
from rdms_api import StudicaRobot

with StudicaRobot(host="172.22.11.2") as robot:
    # 1. Mechanical geometry (2wd_diff | 4wd_diff | 4wd_mecanum | 3wd_omni)
    robot.config.set_drive_type(
        "2wd_diff",
        wheel_diameter_mm=100.0,
        track_width_mm=235.0,
        gear_ratio=60.0,
        dist_per_tick_m=0.0006830601,
    ).set_chassis(length_mm=340.0, width_mm=280.0, height_mm=220.0)

    # 2. Sensor mounting extrinsics relative to base_link (REP-103)
    robot.config.set_sensor_mount("lidar_main", x_m=0.08, y_m=0.0, z_m=0.18, yaw_deg=0.0)
    robot.config.set_sensor_mount("depth_camera_front", x_m=0.14, y_m=0.0, z_m=0.14)

    # 3. Network profile ("development" for Ethernet 172.22.11.2 | "competition" for Hotspot 10.12.34.2)
    robot.config.set_network_profile("development")

    # 4. Validate & generate studica_params.yaml, ydlidar_params.yaml, slam_toolbox.yaml, nav2_params.yaml, robot.urdf, cyclonedds.xml
    gen = robot.config.save_and_generate()
    print("Generated:", gen["generated_files"])

    # 5. Push to robot over SSH & sync UTC clock (never touches official ~/studica_ws or VMX HAL)
    robot.apply_and_sync_config(sync_clock=True, restart_core=False)
```

---

## 3. Safe Motion & Titan Motor Bench Testing (`robot.drive`, `robot.motors`)

- **Velocity clamping:** `robot.drive.set_velocity(vx, vy, wz)` clamps velocities to `mechanical.yaml` limits and automatically zeroes `vy` on non-holonomic drives (`2wd_diff`, `4wd_diff`).
- **Explicit safety confirmation:** Closed-loop `move_distance()`, `turn_angle()`, `motors.test_channel()`, and `nav.go_to()` raise `SafetyConfirmationError` unless `confirmed=True` (or `confirm_wheels_elevated=True`) is explicitly passed.
- **E-Stop interlock:** `robot.estop()` latches a software-interlocked stop (zeroes `/cmd_vel`, disables Titan via `/titan0/titan_cmd`) and causes all motion commands to raise `EStopEngagedError` until cleared with `robot.reset_estop()`.

> **Safety Notice:** Studica VMX DIO Channel 8 E-Stop is **signal-only** — it does not physically cut 12 V battery power. Always supervise physical motion.

```python
if robot.lidar.is_path_clear(min_clearance_m=0.55):
    robot.drive.move_distance(0.50, speed=0.20, confirmed=True)
    robot.drive.turn_angle(90.0, angular_speed=0.45, confirmed=True)
```

---

## 4. Sensors & VMX Digital I/O (`robot.lidar`, `robot.imu`, `robot.battery`, `robot.io`, `robot.camera`)

| Sub-Controller | Key Methods & Properties | Hardware Source |
|---|---|---|
| `robot.lidar` | `.snapshot()`, `.min_distance(a_min, a_max)`, `.is_path_clear(min_clearance_m)` | YDLidar 360° (`/scan`) |
| `robot.imu` | `.reading()`, `.roll_deg`, `.pitch_deg`, `.yaw_deg` | VMX NavX 9-axis (`/imu`) |
| `robot.battery` | `.reading()`, `.voltage`, `.percentage`, `.is_low(11.0)` | VMX Power Monitor (`/battery_state`) |
| `robot.io` | `.status()`, `.set_red_led(bool)`, `.set_green_led(bool)`, `.push_button_pressed`, `.estop_triggered` | VMX DIO (Ch 21, 20, 11, 8) |
| `robot.camera` | `.start()`, `.stop()`, `.status()` | Orbbec Gemini E (USB `2bc5:055c`/`065c`) |

Unwired peripherals (servos, gripper, elevator, buzzer, ultrasonic) raise `HardwareUnavailableError` instead of simulating success.

---

## 5. 2D SLAM, Nav2 & 3D VSLAM (`robot.slam`, `robot.nav`, `robot.vslam`)

- **Strict Mutual Exclusion:** Because the Raspberry Pi 4 has **3.7 GiB RAM**, `rdms_api` raises `MutualExclusionError` if you try to run 2D `slam_toolbox` and 3D VSLAM simultaneously, or if you attempt to run RTAB-Map locally on the Pi (`offload_on_laptop=False`).

```python
# 2D LiDAR SLAM + Nav2
robot.start_core()
robot.start_lidar()
robot.slam.start_mapping()
# After mapping with RC controller:
robot.slam.save_map("worldskills_arena")
robot.slam.stop()
robot.nav.start()
robot.nav.go_to(1.2, 0.5, yaw_deg=90.0, confirmed=True)

# 3D VSLAM (Orbbec Gemini E on Robot -> RTAB-Map offloaded to i7 Student Laptop)
robot.slam.stop()
robot.vslam.start(offload_on_laptop=True, start_camera=True)
```

---

## 6. Ready-to-Run Examples

Installed automatically into `~/RDMS_Workspace/missions/examples/` (and `rdms_api/examples/`):
1. `01_setup_and_config.py` — Mechanical + Sensor configuration + ROS 2 file generation & SSH push.
2. `02_safe_drive_and_sensors.py` — Live Battery/IMU/DIO/LiDAR reading and safe closed-loop driving.
3. `03_2d_slam_and_nav2.py` — 2D SLAM mapping, map saving, and Nav2 waypoint following.
4. `04_3d_vslam_orbbec.py` — Distributed Orbbec Gemini E + offloaded laptop RTAB-Map 3D VSLAM.
