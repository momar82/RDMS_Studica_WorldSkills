# Phase 1 Discovery Report — Studica WorldSkills AMR (RDMS Platform)

**Project:** `RDMS_Studica_WorldSkills`  
**Discovery Date:** 2026-12-14  
**Scope:** Non-destructive inspection of MacBook (dev host), Student Ubuntu Laptop (`qstss1-Latitude-5530`), Studica WorldSkills AMR (`vmx`), Student `~/Documents/` archive, and Official Studica ROS 2 resources.  
**Status:** Read-only discovery complete — **no system files, robot configs, or `~/Documents/` files were modified.**

---

## Executive Summary

All three machines in the architecture were verified and reached cleanly via SSH key-based authentication (`MacBook -> qstss1@192.168.100.55 -> vmx@172.22.11.2`). **Note:** The robot's actual Linux SSH username is lowercase **`vmx`** (not `VMX`), and an ED25519 SSH keypair is already trusted between the student laptop and robot.

The robot is an official **Studica VMX-pi (Raspberry Pi 4 Model B Rev 1.5, 4 GB RAM, `aarch64`)** running **Ubuntu 22.04.4 LTS** with Studica's real-time kernel (`5.15.92-rt57-rt+`), VMX HAL (`/usr/local/lib/vmxpi/`), **ROS 2 Humble**, `studica_control`, `ydlidar_ros2_driver`, `OrbbecSDK_ROS2`, `slam_toolbox`, and full `nav2`. Both the **YDLidar** (`10c4:ea60`, `/dev/ydlidar -> ttyUSB0`) and **Orbbec Gemini E 3D Depth Camera** (`2bc5:055c` RGB + `2bc5:065c` Depth) are physically connected and detected over USB.

However, discovery uncovered **9 concrete compatibility, configuration, and safety issues** that must be accounted for in the RDMS architecture (detailed in Section 11), most notably:
1. **Hardcoded single-interface CycloneDDS XML** on both laptop (`enp0s31f6`) and robot (`eth0`) — breaks ROS 2 discovery when switching to Competition Mode (Wi-Fi hotspot `vmx-1234` on `wlan0` / `10.12.34.2`).
2. **6-month robot system clock drift** (`Jun 25 2026` vs `Dec 14 2026`) due to offline operation without RTC/NTP — causes TF2 extrapolation errors during distributed SLAM/Nav2.
3. **Volatile hand-edited `install/.../params.yaml`** on the robot — `src/studica_control/config/params.yaml` is still empty, so any `colcon build` would silently erase the robot's Titan + DIO config; also `imu` is disabled in the installed `params.yaml` while `diff_drive_bridge.py` subscribes to `/imu`.
4. **NumPy 2.2.6 / OpenCV pip vs ROS 2 Humble `cv_bridge` ABI conflict** on the robot (and `opencv-python 5.0.0.93` on laptop).
5. **Student laptop user `qstss1` is missing from the `input` group** — blocks Linux `evdev` (`/dev/input/event*`) gamepad discovery.
6. **Hardware/RAM ceiling on robot (3.7 GiB RAM, Cortex-A72)** — heavy 3D VSLAM (RTAB-Map) must be offloaded to the student laptop (`i7-1265U`, 15 GiB RAM, RTAB-Map already installed) rather than running on the Pi 4.

---

## 1. Student Laptop Hardware & Software (`qstss1-Latitude-5530`)

| Attribute | Verified Value |
| :--- | :--- |
| **Hostname** | `qstss1-Latitude-5530` |
| **User / Groups** | `qstss1` (`adm dialout cdrom sudo dip video plugdev lpadmin lxd sambashare` — **not in `input`**) |
| **OS / Kernel** | Ubuntu 22.04.5 LTS (Jammy Jellyfish), `Linux 6.8.0-149-generic` |
| **CPU / Arch** | 12th Gen Intel Core i7-1265U (10 cores / 12 threads), `x86_64` |
| **Memory / Swap** | 15 GiB RAM (12 GiB available), 2.0 GiB Swap |
| **Storage** | `/dev/nvme0n1p2` — 468 GB total, 96 GB used, **349 GB free (22% used)** |
| **Python** | `/usr/bin/python3` — Python 3.10.12 (`pip 26.2.2`) |
| **ROS 2 Distro** | `/opt/ros/humble` (381 installed packages) |
| **RMW / Domain** | `RMW_IMPLEMENTATION=rmw_cyclonedds_cpp`, `CYCLONEDDS_URI=file://$HOME/cyclonedds.xml`, `ROS_DOMAIN_ID=0` |
| **USB / Input Devices** | Integrated Webcam (`1bcf:2ba5`, `/dev/video0..3`), Intel Bluetooth (`8087:0033`). **No gamepad/joystick currently plugged in** (`/dev/input/js*` absent). |
| **SSH / Automation Tools** | `ssh`, `sshpass` installed; `paramiko` not installed; ED25519 key in `~/.ssh/id_ed25519` configured in `~/.ssh/config` for `Host robot vmx 172.22.11.2`. |
| **Custom Services / Timers** | `sshd.service` enabled; user timer `rclone-documents-sync.timer` enabled (`gnome-keyring.service` active — suitable for secure credential storage via `keyring` / `SecretStorage`). |
| **Firewall (`ufw`)** | `ufw` installed (requires sudo to query active rules; Ethernet/Wi-Fi traffic currently passes freely). |

### MacBook Development Host (Baseline)
- **OS / Arch:** macOS 26.5.1 (Build `25F80`), `x86_64`
- **Free Disk:** 57 GiB free on `/System/Volumes/Data` (88% used — important when generating multi-GB `RDMS_Offline.zip` bundles)
- **Tools:** `git 2.39.2`, `python3 3.13.7`, `node v25.6.1`, `npm 11.9.0`, `expect`, `ssh` (`sshpass` not installed; key auth already works to laptop)
- **Existing Local Studica Assets (`/Users/salameh/Documents/StudicaRobot/`):**
  - `OS/`: `VMX-Ubuntu-v1.0.2-2026-06-07.7z`, `VMX-Ubuntu-v2.0.0-RT.7z` / `.img`, `VMX_Updated_2026.7z` / `.iso`, `ubuntu-22.04.5-desktop-amd64.iso`
  - `kits/`: WorldSkills Lyon / Shanghai upgrade BOMs, Junior BOM, Stack Instructions & Wiring Diagram
  - `Building/`: `STEM_BOT_Build_Guide_REV_5_10_24.pdf`, `STEM_BOT_Pro_Kit_Parts_List_REV_5_10_24.pdf`
  - `software/`: `Studica_Hardware_Manager-Setup_1.1.4.{deb,exe}`, `Collection USB Contents/` (250+ STEP CAD files, Linux/macOS/Windows tools)
  - `Doc/ref/`: Saved offline HTML pages from Studica Robotics Docs (v1.0.0 & `learn.studica.com`)

---

## 2. Robot Hardware & Software (`vmx`)

| Attribute | Verified Value |
| :--- | :--- |
| **Hostname** | `vmx` (`avahi-daemon` advertising `vmx.local`) |
| **SSH User / Sudo** | `vmx` (lowercase) — `NOPASSWD: ALL` and `SETENV: NOPASSWD` for `manual_composition` |
| **Hardware Platform** | **Raspberry Pi 4 Model B Rev 1.5** (Quad-core ARM Cortex-A72, `aarch64`) + Studica VMX-pi carrier board |
| **OS / Kernel** | **Ubuntu 22.04.4 LTS** (official Studica VMX image), `Linux vmx 5.15.92-rt57-rt+ #2 SMP PREEMPT_RT` |
| **Memory / Swap** | **3.7 GiB RAM** (3.1 GiB available idle), 511 MiB Swap |
| **Storage** | `/dev/mmcblk0p2` — 59 GB total, 14 GB used, **43 GB free (25% used)** |
| **CPU Thermal** | 45.3 °C (`/sys/class/thermal/thermal_zone0/temp = 45277`) |
| **System Clock** | **DRIFTED:** `Thu Jun 25 00:24:38 EDT 2026` (~6 months behind laptop/Mac) |
| **Python** | `/usr/bin/python3` — Python 3.10.12 (`pip 22.0.2`, `paramiko 2.9.3`) |
| **ROS 2 Distro** | `/opt/ros/humble` (sourced in `~/.bashrc`) |
| **VMX HAL** | **Present & intact:** `/usr/local/lib/vmxpi/` (`libvmxpi_hal_cpp.so/.a`, `_vmxpi_hal_python.so`, Java/C# libs) and `/usr/local/include/vmxpi/` (`VMXPi.h`, `VMXCAN.h`, `VMXIO.h`, `AHRS.h`, `VMXPower.h`, `VMXVersion.h`, etc.) |
| **Studica ROS 2 Driver** | `~/studica_ws/src/studica_control` — `https://github.com/Studica-Robotics/ROS2.git` @ commit `be11123` (PR #48) |
| **YDLidar Driver / SDK** | `~/ydlidar_ros2_ws/src/ydlidar_ros2_driver` @ commit `4ef70d3` + `~/YDLidar-SDK` |
| **Orbbec Driver** | `~/orbbec_ws/src/OrbbecSDK_ROS2` @ commit `c780bc11` (includes `gemini_e.launch.py`) |
| **Systemd Services** | `vmx-netmode-restore.service` (runs `/usr/bin/toggleNetMode restore`), `avahi-daemon`, `NetworkManager`, `ssh`, `gdm3` (GNOME desktop currently running — consumes ~500+ MB RAM) |
| **Udev Rules** | `99-obsensor-libusb.rules`, `99-studica.rules` (I2C), `ydlidar.rules`, `ydlidar-2303.rules`, `ydlidar-V2.rules` |
| **Live ROS 2 Nodes** | **None running at inspection time** (only `/parameter_events`, `/rosout` default topics) |

---

## 3. ROS 2 Configuration & Actual `studica_control` Interfaces

### Middleware Configuration
- **Both machines:** `ROS_DOMAIN_ID=0`, `RMW_IMPLEMENTATION=rmw_cyclonedds_cpp` (mandatory because `studica_launch.py` invokes `sudo -E manual_composition` for VMX/pigpio `/dev/mem` access, which breaks Fast-DDS shared memory for non-root clients).
- **Laptop `~/cyclonedds.xml`:** Bound exclusively to `<NetworkInterface name="enp0s31f6" />` with `<AllowMulticast>true</AllowMulticast>`.
- **Robot `~/cyclonedds.xml`:** Bound exclusively to `<NetworkInterface name="eth0" />` with `<AllowMulticast>true</AllowMulticast>`.

### Installed ROS 2 Packages Comparison

| Capability | Student Laptop (`x86_64`) | Robot (`aarch64`) |
| :--- | :---: | :---: |
| `studica_control` | Yes (built in `ROS2_setup/ros2_ws`) | Yes (built in `~/studica_ws`) |
| `ydlidar_ros2_driver` | Yes | Yes (built in `~/ydlidar_ros2_ws`) |
| `orbbec_camera` / `_msgs` / `_description` | Yes | Yes (built in `~/orbbec_ws`) |
| `slam_toolbox` | Yes | Yes (`2.6.10`) |
| `navigation2` / `nav2_*` (AMCL, DWB, MPPI, Smac, Theta*, NavFn, RPP) | Yes | Yes (`1.1.20`) |
| `robot_localization` | **No** (not in filtered list) | **Yes** |
| `cartographer_ros` | Yes | No |
| `rtabmap_slam` / `rtabmap_odom` / `rtabmap_viz` / `rtabmap_ros` | **Yes** | **No** |
| `cv_bridge` / `vision_opencv` | Yes | Yes (`3.2.1`) |
| `usb_cam` / `v4l2_camera` / `camera_ros` | `v4l2_camera` | `usb_cam` (`0.8.1`), `camera_ros` |
| `joy` / `teleop_twist_joy` / `teleop_twist_keyboard` | Yes | Yes |
| `rviz2` / `gazebo_ros_pkgs` | Yes | No (`rviz2` not installed on robot) |
| `foxglove_bridge` / `rosbridge_suite` / `web_video_server` | **No** | **No** |

### Verified `studica_control` Interfaces (Inspected Directly from Robot C++ Source)

The official `studica_control` package runs as composable C++ node `control_server` (`manual_composition`) driven by a YAML params file (`params_file:=...`):

| Component | ROS 2 Topics | ROS 2 Services (`studica_control/srv/SetData`) | Notes |
| :--- | :--- | :--- | :--- |
| **Power (Always On)** | Pub: `/battery_state` (`sensor_msgs/BatteryState`, 2 Hz) | — | Reads real VMX voltage via `vmx->power.GetSystemVoltage()`, maps 10-cell NiMH (12V, 3.0 Ah × `battery_count`) to SoC %. |
| **Titan (Multi-instance, CAN ID 42)** | Sub: `/<name>/m_{0..3}/cmd` (`std_msgs/Float64`, duty -1..1)<br>Pub: `/<name>/m_{0..3}/encoder`, `/rpm` (quadrature) or `/angle` (Cypher absolute); optional `/limit_fwd`, `/limit_rev` (`Bool`) | `/<name>/titan_cmd` — `enable`, `disable`, `stop`, `disable_motor`, `set_speed`, `set_speed_all`, `set_motor_stop_mode`, `set_target_velocity`, `set_target_distance`, `set_target_angle`, `set_position_hold`, `set_pid_type`, `set_motor_pid_type`, `set_sensitivity`, `autotune`, `autotune_motor`, `setup_encoder`, `configure_encoder`, `set_encoder_resolution`, `reset_encoder`, `set_current_limit`, `invert_motor`, `invert_encoder_direction`, `invert_motor_rpm`, `get_rpm`, `get_encoder_count`, `get_encoder_distance`, `get_target_rpm`, `get_cypher_angle`, `get_limit_switch`, `get_controller_temp`, `get_firmware_version`, `get_hardware_version`, `get_serial_number`, `get_id` | Supports Titan2 firmware closed-loop velocity/position PID & current limiting. |
| **IMU (Onboard NavX)** | Pub: `/imu` (`sensor_msgs/Imu`, frame `imu_link`) | `/<name>/get_imu_data` (`zero_yaw` or query PYR) | Currently **missing** from robot's active `install/.../params.yaml`! |
| **DIO (VMX Channels)** | Pub: `/<name>/state` (`std_msgs/Bool`, 10 Hz)<br>Sub: `/<name>/cmd` (`std_msgs/Bool`, outputs) | `/<name>/dio_cmd` (`toggle`) | Verified QSTSS wiring: Ch 21 Red LED (out), Ch 20 Green LED (out), Ch 11 Push Button (in, active low), Ch 8 E-Stop (in, active low). |
| **Servo (VMX PWM)** | Sub: `/<name>/cmd` (`Float64`), Pub: `/<name>/state` (20 Hz) | `/<name>/set_servo` | Supports `standard` (-150..150°), `continuous` (-100..100), `linear` (0..100%). |
| **Ultrasonic (HC-SR04)** | Pub: `/<name>/range` (`sensor_msgs/Range`, 20 Hz) | `/<name>/ultrasonic_cmd` | Requires `ping` + `echo` VMX DIO channels. |
| **Sharp IR** | Pub: `/<name>/range` (`sensor_msgs/Range`, 20 Hz) | `/<name>/sharp_cmd` | Uses VMX analog channel (e.g., 22). |
| **Cobra (I2C Line Sensor)** | Pub: `/<name>/ch_{0..3}` (`std_msgs/Float32`, 20 Hz) | `/<name>/cobra_cmd` | 4-channel reflectance array. |
| **Light Tower** | Pub: `/<name>/state` (`std_msgs/String`, 1 Hz + on-change) | `/<name>/set` (`off`, `<color>`, `<color>:blink`, `<color>:blink_hw`, `<color>:<hz>`) | Present in C++ source (`red`, `green`, `yellow`, `buzzer`, `continuous`). |
| **Encoders / Duty Cycle** | Pub: `EncoderMsg` / `DutyCycleEncoderMsg` | `/<name>/encoder_cmd`, `/<name>/duty_cycle_encoder_cmd` | Direct VMX DIO / PWM encoders. |
| **Gamepad** | Sub: `/joy`, Pub: `/cmd_vel`, Sub: `/gamepad_axis_remap` | — | Optional onboard teleop; RDMS will drive teleop safely from laptop with dead-man switch & disconnect stop. |

---

## 4. Detected Hardware Components (Strict Verification Matrix)

| Component | Detection Status | Evidence / Interface |
| :--- | :--- | :--- |
| **Studica VMX-pi (RPi 4B Rev 1.5)** | **Verified Present** | `/proc/device-tree/model`, `/usr/local/lib/vmxpi/`, `/dev/spidev0.*`, `/dev/gpiochip0..1` |
| **Onboard NavX 9-axis IMU** | **Verified Present (HAL)** | Built into VMX-pi (`AHRS.h` / `imu_component`), pending live topic check once `imu` is enabled in `params.yaml` |
| **Onboard Power Monitor** | **Verified Present (HAL)** | `power_component` reads `VMXPower::GetSystemVoltage()` -> `/battery_state` |
| **YDLidar 360° Scanner** | **Verified Connected (USB)** | `lsusb`: `10c4:ea60 Silicon Labs CP210x UART Bridge`, `/dev/ydlidar -> ttyUSB0`; configured in `ydlidar.yaml` at 230400 baud, 10 Hz, 12m max range |
| **Orbbec Gemini E 3D Camera** | **Verified Connected (USB)** | `lsusb`: `2bc5:055c` (RGB Camera) + `2bc5:065c` (Depth Sensor), `/dev/video0..1`, `99-obsensor-libusb.rules` installed |
| **Titan Quad Motor Controller** | **Configured / Pending Live CAN Read** | Configured at CAN ID 42 (M0 Left, M1 Right, `dist_per_tick=0.0006830601`). **No motors/nodes were started during read-only discovery**; live CAN presence (`get_firmware_version`) will be verified safely without motor motion in Phase 4/5. |
| **Physical DIO (LEDs, Push Button, E-Stop)** | **Documented & Configured in `params.yaml`** | Ch 21 Red LED, Ch 20 Green LED, Ch 11 Push Button, Ch 8 E-Stop (active-low). Pending live read verification via `studica_control`. |
| **Servos, Elevator, Gripper, Ultrasonic, Sharp IR, Cobra, Parsec, Colore, Light Tower** | **Not Yet Verified Connected** | Driver interfaces exist in `studica_control` (except Parsec/Colore — check newer upstream Studica commits). Will be exposed in dashboard only when configured/detected, clearly marked pending hardware integration until verified. |
| **USB Gamepad / RC Controller (Laptop)** | **Not Currently Connected** | No `/dev/input/js*` present on student laptop during scan. |

---

## 5. Existing Workspace Structure

### On Robot (`vmx@172.22.11.2`)
- `~/studica_ws/` — Official `studica_control` ROS 2 workspace. **Critical finding:** `install/studica_control/share/studica_control/config/params.yaml` was modified directly (has Titan + DIO enabled), whereas `src/studica_control/config/params.yaml` is still blank!
- `~/ydlidar_ros2_ws/` + `~/YDLidar-SDK/` — Built YDLidar ROS 2 driver (`ydlidar_launch.py` hardcodes static TF `base_link -> laser_frame` at `z=0.02m` instead of actual mounted position, and `ydlidar.yaml` points to `/dev/ttyUSB0` instead of `/dev/ydlidar`).
- `~/orbbec_ws/` — Built `OrbbecSDK_ROS2` (includes `gemini_e.launch.py`).
- Loose root scripts/files in `~`: `bringup_robot.sh`, `diff_drive_bridge.py` (2-wheel diff drive, 100 mm wheel, 23.5 cm track), `camera_streamer.py`, `gpio_tester_daemon` (+ `.cpp`), `titan_motors_params.yaml` (diverged from installed `params.yaml`), `cyclonedds.xml`. Note: `bringup_robot.sh slam` references `/home/vmx/slam_params.yaml`, which **does not exist**.

### On Student Laptop (`qstss1@192.168.100.55`)
- `~/Documents/ROS2_setup/ros2_ws/` — Built ROS 2 workspace sourced by `~/.bashrc` (`Studica_ROS2`, `ydlidar_ros2_driver`, `OrbbecSDK_ROS2`, `vision_opencv`, `wro_autonomous_car`).
- `~/Documents/ROS2_TRANSFER_PACKAGE/` (+ 2.67 GB `.tar`) — Existing **x86_64/amd64-only** offline transfer kit for setting up additional QSTSS laptops (`1,283` amd64/all `.deb`s + prebuilt OpenCV CUDA + YDLidar-SDK). **Cannot be used for the ARM64 robot.**
- `~/Documents/workspace/` — Prior QSTSS robotics tools: PyQt5 `robot_control_center.py` (6-tab desktop GUI), `motor_test_gui.py`, `gpio_test_gui.py`, `studica_robot_api.py`, `nav2_params.yaml`, `robot_config.json`, `gamepad_config.json`, `lessons/`, `studrech/` tutorials, and `website/` (local crawl of `learn.studica.com` + git clone of `studica-docs-worldskills`).
- `~/Documents/studica_amr_course/` — 40-lesson QSTSS curriculum, code templates, URDF/Xacro (`studica_amr.urdf.xacro`), Gazebo launch files, and compiled PDFs.
- `~/Documents/piMappingWorkspace/` — Separate RPi 5 (Ubuntu 24.04 / ROS 2 Jazzy) + Orbbec Gemini E + RTAB-Map reference workspace (useful reference for distributed RTAB-Map, but different OS/ROS distro from the VMX Pi 4).
- `~/setup_student_laptop.sh` & `~/setup_robot_from_laptop.sh` (plus older duplicate in `~/Documents/workspace/`).

---

## 6. Python Dependencies

- **Laptop (`Python 3.10.12`):** Has `PyQt5 5.15.6`, `numpy 1.26.4`, `opencv-python 5.0.0.93`, `scipy 1.8.0`, `matplotlib 3.5.1`, `PyYAML 5.4.1`, `psutil 5.9.0`, `pyserial 3.5`, `keyring 23.5.0`, `SecretStorage 3.3.1`, `cryptography 3.4.8`, `requests 2.25.1`, `pytest 6.2.5`, `colcon-*`, `rosdep`. **Missing for RDMS web dashboard & SSH/gamepad backend:** `fastapi`, `uvicorn`, `websockets`, `paramiko`, `evdev`, `pydantic`, `zeroconf` (all will be isolated inside a dedicated RDMS Python virtual environment with `--system-site-packages` so ROS 2 `rclpy` stays accessible without polluting system Python!).
- **Robot (`Python 3.10.12`):** Has `numpy 2.2.6`, `opencv-contrib-python 4.13.0.92`, `python3-opencv 4.5.4` (apt), `paramiko 2.9.3`, `psutil 5.9.0`, `PyYAML`, `colcon-*`. **Risk:** `numpy 2.2.6` breaks compiled C++ Python extensions built against NumPy 1.x (such as ROS 2 Humble `ros-humble-cv-bridge`!). Must be verified and pinned/isolated carefully without breaking existing ROS 2 nodes.

---

## 7. Network Configuration

| Machine | Interface | IP / Subnet | NM Profile / Mode | Role |
| :--- | :--- | :--- | :--- | :--- |
| **MacBook** | Wi-Fi | `192.168.100.x/24` | Home 2 Wi-Fi | Dev workstation & master Git repo |
| **Student Laptop** | `wlp0s20f3` (Wi-Fi) | `192.168.100.55/24` (default gw `.1`) | `Home 2` | MacBook sync & internet (Dev mode) / Robot hotspot client (Competition mode) |
| **Student Laptop** | `enp0s31f6` (Ethernet) | `172.22.11.247/24` | `Wired connection 1` | Direct link to Robot `eth0` (Dev mode, ~0.2 ms RTT) |
| **Robot (`vmx`)** | `eth0` (Ethernet) | `172.22.11.2/24` (`shared`) | `eth0-static-shared` | Dev mode direct link |
| **Robot (`vmx`)** | `wlan0` (Wi-Fi AP) | `10.12.34.2/24` (`shared`) | `hotspot-config` (SSID: **`vmx-1234`**, AP mode) | **Competition mode hotspot — ALREADY ACTIVE!** |

**Key Network Finding:** Both `eth0` (`172.22.11.2`) and `wlan0` AP (`10.12.34.2`, SSID `vmx-1234`) are simultaneously up on the robot, managed by Studica's `vmx-netmode-restore.service` (`/usr/bin/toggleNetMode`). However, **CycloneDDS currently only listens on `eth0` (robot) and `enp0s31f6` (laptop)**. RDMS must dynamically generate/switch profile-aware CycloneDDS configs (Development vs Competition) and confirm changes before applying.

---

## 8. Student Laptop `~/Documents/` Inventory

*(Read-only recursive scan; archives inspected via `tar -tf` / `unzip -l` without extracting or running scripts.)*

| Folder / File | Type | Location | Description | Relevance | Component | Key Config / Technical Details | Official Studica? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `ROS2_setup/ros2_ws/src/Studica_ROS2` | Git repo (C++/ROS2) | `~/Documents/ROS2_setup/ros2_ws/src/` | Official Studica ROS 2 HAL (`f97edec`, PR #56 — **newer than robot's `be11123`**) | **Critical** | VMX / Titan / Sensors | Patched `CMakeLists.txt` for x86_64 host msg build | **Yes** |
| `ROS2_setup/ros2_ws/src/ydlidar_ros2_driver` + `YDLidar-SDK` | Git repo + PDFs | `~/Documents/ROS2_setup/` | YDLidar SDK (`SDK.pdf`, protocol PDFs) & ROS 2 driver (`6b9f249` — newer than robot's `4ef70d3`) | **Critical** | YDLidar 360° | Patched parameter declarations for ROS 2 Humble | Upstream Official |
| `ROS2_setup/ros2_ws/src/OrbbecSDK_ROS2` | Git repo | `~/Documents/ROS2_setup/ros2_ws/src/` | Orbbec ROS 2 driver (`2961565` — different commit from robot's `c780bc11`) | **Critical** | Orbbec Gemini E | Supports Gemini E RGB/Depth/PointCloud2 | Upstream Official |
| `ROS2_setup/Doc/SETUP_AND_INSTALLATION_GUIDE.{md,txt}` | MD / TXT | `~/Documents/ROS2_setup/Doc/` | 15-step ROS 2 Humble, OpenCV CUDA, YDLidar, Orbbec, SLAM, RTAB-Map laptop guide | High | Laptop & ROS 2 | Documents Humble patches & env vars | No (QSTSS) |
| `ROS2_TRANSFER_PACKAGE/` & `.tar` (2.67 GB) | Offline Kit / TAR | `~/Documents/` | 1,283 **amd64/all** `.deb`s, prebuilt `usr_local_opencv_cuda_ydlidar.tar.gz`, udev rules, scripts | **High (Laptop Offline)** | Student Laptop (`x86_64`) | Reusable reference for `RDMS_Offline.zip` laptop amd64 debs; **not ARM64** | No (QSTSS) |
| `workspace/website/studica-docs-worldskills-repo` & `Doc/ref/studica-docs-worldskills-master.zip` | Git repo / ZIP (57 MB) | `~/Documents/workspace/` | Legacy Studica WorldSkills ReadTheDocs (`2023-09-14`, commit `55787d7c`) | Medium | VMX / Titan / Building / Wiring | Sphinx `.rst` docs & wiring images (older than `learn.studica.com`) | **Yes (Legacy)** |
| `workspace/website/learn_studica_com/` | Web mirror + Python | `~/Documents/workspace/website/` | Local mirror of `learn.studica.com` docs (`sitemap_urls.txt`, Apollo/Studica docs) | High | Studica Docs | Offline browsable reference | **Yes (Mirror)** |
| `workspace/lessons/senior/05_hardware_pinouts_and_wiring_diagrams.md` | MD + Images | `~/Documents/workspace/lessons/senior/` | QSTSS hardware pinout, CAN bus, E-stop, and wiring diagrams | **Critical** | VMX / Titan / DIO / Sensors | Verified DIO channels (21, 20, 11, 8); **discrepancy:** text says 4WD M0/M1 left & M2/M3 right while robot uses 2WD M0 left & M1 right | No (QSTSS) |
| `workspace/lessons/senior/01..04_*.md` & `junior/Lesson_J1..J7_*.md` | MD + Python | `~/Documents/workspace/lessons/` | Commissioning, CycloneDDS, ROS 2 workspace, offline transfer, teleop, SLAM, Nav2 lessons | High | Workflow & Training | Useful alignment with student workflows | No (QSTSS) |
| `workspace/robot_control_center.py` (85 KB) | Python (PyQt5) | `~/Documents/workspace/` | Prior 6-tab PyQt5 desktop GUI (SLAM, Gamepad, Chassis, IMU, Arm, Diagnostics) | High (Reference) | Dashboard | Validates topics (`/cmd_vel`, `/odom`, `/scan`, `/battery_state`, `/imu`, `/titan0/*`) | No (QSTSS) |
| `workspace/{robot_config.json, gamepad_config.json, robot_gpio_config.yaml, titan_motors_params.yaml, nav2_params.yaml}` | JSON / YAML | `~/Documents/workspace/` | Saved chassis geometry (100mm wheel, 23.5cm track), sensor offsets (LiDAR 12/0/12cm, Cam 20.5/0/12cm), DIO, Nav2 params | **Critical** | Config Baseline | **Warning:** `robot_config.json` contains plaintext password! `titan_motors_params.yaml` differs from robot copy. | No (QSTSS) |
| `workspace/{bringup_robot.sh, diff_drive_bridge.py, motor_test_gui.py, gpio_test_gui.py, studica_robot_api.py, camera_streamer.py}` | Bash / Python | `~/Documents/workspace/` | Existing robot control & testing utilities | High | Control & Testing | Shows current kinematic & safety logic (deadband, ramp, watchdog) | No (QSTSS) |
| `workspace/studrech/*.pdf` (3 PDFs) | PDF / LaTeX / RViz | `~/Documents/workspace/studrech/` | Tutorials: Studica AMR, YDLidar RViz, 3D Camera SLAM GUI | Medium | Training / Docs | Screenshots & RViz configs (`mapping_slam.rviz`, `navigation.rviz`) | No (QSTSS) |
| `studica_amr_course/` | Curriculum + URDF + PDFs | `~/Documents/studica_amr_course/` | 40-lesson AMR course, `studica_amr.urdf.xacro`, Gazebo launch, 40 Python templates | High | Simulation / URDF / Training | Contains URDF/Xacro model & `verify_robot_health.py` | No (QSTSS) |
| `piMappingWorkspace/` | ROS 2 / Launch / MD | `~/Documents/piMappingWorkspace/` | RPi 5 (Ubuntu 24.04 / ROS 2 Jazzy) + Orbbec Gemini E + RTAB-Map 3D SLAM setup | Medium | VSLAM Reference | Confirms Orbbec Gemini E USB IDs (`2bc5:055c`/`065c`) and distributed RTAB-Map design | No (QSTSS) |
| `workspace/Doc/` | DOCX / PDF / AI | `~/Documents/workspace/Doc/` | Course outlines (`outline.pdf/.docx`, 12-week outline) & CAD web studio (`AI/`) — mirror of Mac `Doc/` | Low–Medium | Course Planning | Duplicate of Mac `/Users/salameh/Documents/StudicaRobot/Doc/` | No (QSTSS) |
| `howdy_bundle*`, `faceID/`, `smartTVProject/`, `radio/`, `antigravity/`, `Antigravity*.tar.gz` | Misc / Archives | `~/Documents/` | Unrelated laptop utilities (face login, SmartTV, radio, Antigravity IDE archives) | **None** | Unrelated | Must be left untouched by RDMS | No |

### Version & Duplicate Differences Found
1. **`setup_robot_from_laptop.sh`:** `~/setup_robot_from_laptop.sh` (newer, `00:54`) adds `--skip-spin` flag and a 15-second timeout on the motor spin test compared to `~/Documents/workspace/setup_robot_from_laptop.sh` (`00:52`).
2. **`titan_motors_params.yaml`:** Robot `~/titan_motors_params.yaml` enables `titan` + `imu` (no `dio`), whereas Laptop `~/Documents/workspace/titan_motors_params.yaml` and Robot's active `install/.../params.yaml` enable `titan` + `dio` (no `imu`).
3. **Sensor Z-Offset Mismatch:** Laptop `robot_config.json` lists Camera `z = 12.0 cm`, whereas robot `bringup_robot.sh` broadcasts `camera_link` at `z = 0.16 m` (`16.0 cm`); `ydlidar_launch.py` broadcasts `laser_frame` at `(0, 0, 0.02)` whereas `robot_config.json` lists LiDAR at `(12, 0, 12) cm`.
4. **Repository Commit Drift (Robot vs Laptop vs Upstream):**
   - `Studica-Robotics/ROS2`: Robot `be11123` (PR #48) < Laptop `f97edec` (PR #56) < Upstream `5e859177`.
   - `YDLIDAR/ydlidar_ros2_driver`: Robot `4ef70d3` < Laptop `6b9f249` == Upstream `6b9f249`.
   - `orbbec/OrbbecSDK_ROS2`: Robot `c780bc11` != Laptop `2961565` != Upstream `ffba347c`.

---

## 9. Official Studica Documentation & Repository References

- **Official Docs Hub:** `https://learn.studica.com/docs/ws/intro` & `https://www.studica.com/studica-robotics-resources`
- **Primary ROS 2 HAL Repo:** `https://github.com/Studica-Robotics/ROS2` (supports Ubuntu 22.04 + ROS 2 Humble + CycloneDDS; modular `control_server` for Titan, VMX Power, NavX IMU, DIO, Servos, Ultrasonic, Sharp IR, Cobra, Light Tower, Encoders, Gamepad — plus newer upstream support for Parsec ToF & Colore sensors).
- **Example Projects:** `https://github.com/Studica-Robotics/ROS2-Example-Projects`
- **YDLidar ROS 2 Driver:** `https://github.com/YDLIDAR/ydlidar_ros2_driver`
- **Orbbec ROS 2 Driver:** `https://github.com/orbbec/OrbbecSDK_ROS2`

**Policy:** Preserve the working official VMX OS image, PREEMPT_RT kernel, VMX HAL (`/usr/local/lib/vmxpi/`), and existing built `studica_ws` / `ydlidar_ros2_ws` / `orbbec_ws` unless an explicit, reviewed update is approved.

---

## 10. Confirmed Decisions & Resolved Questions (Approved 2026-12-15)

1. **MacBook Project Root Path:** Confirmed — `/Users/salameh/Documents/StudicaRobot/WorkSpace/RDMS_Studica_WorldSkills`.
2. **Handwritten Dashboard Requirements:** Not required (no external attachments).
3. **Physical Robot Hardware Confirmed:**
   - **Drive Chassis:** 2-wheel differential drive (**Titan M0 = Left**, **Titan M1 = Right**).
   - **Physically Wired Hardware:** Titan drive motors + DIO panel (Red LED Ch 21, Green LED Ch 20, Push Button Ch 11, E-Stop Ch 8) + YDLidar 360° + Orbbec Gemini E 3D camera.
   - **E-Stop Safety Classification:** VMX DIO **Channel 8 is signal-only** (does NOT physically cut 12V battery power to Titan). RDMS will label and implement it honestly as a **Software-Interlocked E-Stop Signal** (robot-side interlock disables Titan + zeroes `/cmd_vel` on Ch 8 trigger or comms loss).
   - **Other Actuators/Sensors (Elevator, Gripper, Servos, Ultrasonic, Sharp IR, Cobra, Light Tower, Parsec, Colore):** Not currently wired; modeled with `installed: false` and marked *"Pending Hardware Integration"* until attached.
4. **Robot `studica_control` Version Policy:** Preserve the existing working official `studica_control` build (`be11123`) on the robot per Strict Rules #3 & #4 (it already supports all wired and standard Studica components).
5. **Architecture Approval:** **Approved** — overlay workspace (`~/RDMS_Workspace/`), separated mechanical vs. sensor YAML schemas, profile-aware CycloneDDS, laptop-offloaded RTAB-Map VSLAM, and offline-first local web dashboard (with optional standalone app-window launcher).

---

## 11. Compatibility Problems & Operational Risks Identified

| # | Severity | System | Finding | Impact & Mitigation |
| :---: | :---: | :--- | :--- | :--- |
| 1 | **High** | Robot + Laptop | `cyclonedds.xml` hardcodes single interface (`eth0` / `enp0s31f6`) | Breaks ROS 2 communication in Competition Mode (Wi-Fi hotspot `vmx-1234` at `10.12.34.2`). **Fix:** RDMS Network Profile Manager generates/switches `cyclonedds.xml` for Dev (`enp0s31f6`/`eth0`) vs Competition (`wlp0s20f3`/`wlan0`) after confirmation. |
| 2 | **High** | Robot | System clock drifted by ~6 months (`Jun 25 2026`) | Breaks TF2 timestamp interpolation between laptop & robot nodes. **Fix:** Add safe, explicit SSH time-sync check/button (`date -s` from laptop UTC) in Tab 1 Setup & Diagnostics. |
| 3 | **High** | Robot | `install/.../params.yaml` hand-edited while `src/.../params.yaml` is empty; `imu` disabled | Any `colcon build` erases robot hardware config; `diff_drive_bridge.py` receives no `/imu`. **Fix:** Store RDMS-managed `params.yaml` in `~/RDMS_Workspace/config/studica_params.yaml` and pass `params_file:=...` explicitly to `studica_launch.py` without touching `~/studica_ws`. |
| 4 | **High** | Robot | `numpy 2.2.6` + `opencv-contrib-python 4.13` via pip alongside ROS 2 Humble `cv_bridge 3.2.1` | High risk of NumPy 2.x ABI crash (`_ARRAY_API not found`) when importing `cv_bridge` in Python nodes. **Fix:** Verify `cv_bridge` import before building robot Python tools; pin `numpy<2` inside RDMS venv or isolate vision nodes cleanly. |
| 5 | **Medium** | Laptop | User `qstss1` not in `input` group | Linux `evdev` cannot read `/dev/input/event*` for USB/wireless gamepads. **Fix:** Laptop installer prompts to add user to `input` group (with udev fallback). |
| 6 | **Medium** | Robot | `ydlidar_launch.py` broadcasts hardcoded static TF `(0,0,0.02)` & uses `/dev/ttyUSB0` | Conflicts with RDMS Sensor Extrinsics TF publisher (`base_link -> laser_frame`) and can break if another serial device enumerates first. **Fix:** RDMS launches `ydlidar_ros2_driver_node` directly with `/dev/ydlidar` and publishes all sensor TFs from a single RDMS `robot_state_publisher` / static TF manager driven by versioned YAML. |
| 7 | **Medium** | Robot | 3.7 GiB RAM + GNOME desktop (`gdm3`) active + Pi 4 Cortex-A72 | Running Orbbec 3D PointCloud + RTAB-Map VSLAM + Nav2 + SLAM Toolbox simultaneously on Pi 4 will cause OOM/swap thrashing. **Fix:** Enforce mutual exclusion between 2D LiDAR SLAM and 3D VSLAM; run Orbbec driver on robot (compressed/throttled RGB-D) and offload RTAB-Map VSLAM computation to the i7-1265U student laptop! |
| 8 | **Medium** | Robot | `bringup_robot.sh slam` references nonexistent `~/slam_params.yaml` | 2D SLAM launch fails if invoked via legacy script. **Fix:** RDMS provides validated, versioned `slam_toolbox_params.yaml` and `nav2_params.yaml` derived from the active mechanical & sensor YAML configs. |
| 9 | **Medium** | Laptop | Legacy `~/Documents/workspace/robot_config.json` & `ROS2_TRANSFER_PACKAGE/README.md` store plaintext passwords | Security policy violation. **Fix:** RDMS never reads/writes plaintext passwords; uses Linux `keyring` (`gnome-keyring` / `SecretStorage`) or ephemeral session memory + SSH key auth. |

---

## 12. Recommended Installation & Platform Architecture (For Approval)

### A. Layered Architecture (Zero-Destruction Overlay)
Rather than modifying or replacing Studica's official `~/studica_ws`, `~/ydlidar_ros2_ws`, or `~/orbbec_ws`, RDMS deploys cleanly as an **overlay workspace (`~/RDMS_Workspace/`)** on both the student laptop and robot:
- **Preserves** VMX OS, PREEMPT_RT kernel, VMX HAL, and existing workspaces.
- **Generates** versioned YAML configs (`mechanical.yaml`, `sensors.yaml`, `hardware_io.yaml`, `network_profiles.yaml`, `controller_profiles.yaml`) under `~/RDMS_Workspace/config/`.
- **Compiles/renders** derived ROS 2 configs (`studica_params.yaml`, URDF/Xacro + static TFs, `slam_toolbox.yaml`, `nav2_params.yaml`, kinematics bridge params) strictly from those two separate sources of truth: **Mechanical Geometry** vs **Sensor Positioning**.

### B. Dashboard Stack (Student Laptop — Local Offline-First Web App)
- **Backend:** Python 3.10 + **FastAPI** + **Uvicorn** + **WebSockets** (running inside `~/RDMS_Workspace/.venv` created with `--system-site-packages` so native ROS 2 Humble `rclpy` works directly alongside FastAPI!).
  - **SSH & Deployment Engine:** `paramiko` + `rsync`/`scp` + `zeroconf` (mDNS) + `ip neigh` / scoped subnet scanner (never scans unrelated subnets, never runs motors during discovery).
  - **ROS 2 Bridge Module:** In-process/sidecar `rclpy` node communicating with live ROS 2 topics/services (`/battery_state`, `/titan0/*`, `/imu`, `/scan`, `/odom`, `/map`, `/cmd_vel`, `/estop/state`, etc.) when connected, and cleanly degrading to **Offline Mode** when the robot is disconnected (editing geometry, controller maps, viewing saved maps, preparing installers).
  - **Credential Security:** Linux `keyring` (`gnome-keyring` / `SecretStorage`) + SSH key auth; optional "Forget Credentials" action; zero plaintext secrets on disk or in logs.
- **Frontend:** Modular local web SPA served directly by FastAPI (zero CDN/internet dependencies at runtime; vendored JS/CSS libraries including Canvas/Three.js for 2D/3D robot geometry & sensor extrinsics visualization and live OccupancyGrid/LaserScan rendering), featuring **Dark Industrial** and **Light Professional** themes, persistent safety/status bar, and verified E-Stop banner/control.

### C. Kinematics & Hardware Foundation
- **Hardware Layer:** Official `studica_control` (`manual_composition` via `params_file:=~/RDMS_Workspace/config/generated/studica_params.yaml`).
- **Multi-Drive Kinematics Node (`rdms_drive_bridge`):** Modular Python/ROS 2 node supporting all 4 required drive types (`2wd_diff`, `4wd_diff`, `4wd_mecanum`, `3wd_omni`) driven by `mechanical.yaml`, publishing `/odom` + `odom -> base_link` TF, enforcing acceleration ramps, command timeout watchdog, physical `/estop/state` interlock, and software `/titan0/titan_cmd` (`disable`/`stop`) safety lock.

### D. Two-Version Installer Architecture (`RDMS_Online.zip` & `RDMS_Offline.zip`)
- Built from a single source tree and split architecture manifests:
  - `dependencies/laptop/{requirements.txt, apt_packages.txt, ros_packages.txt}` (`x86_64`)
  - `dependencies/robot/{requirements.txt, apt_packages.txt, ros_packages.txt}` (`aarch64`)
- **Workspace Guard:** Detects `~/RDMS_Workspace/` and requires explicit choice: **Option A (Clean Install with timestamped backup)**, **Option B (Preserve Workspace / non-destructive update)**, or **Option C (Cancel)**; writes `install_manifest.json`.
- **Robot Deployment:** Always pushes packages from Student Laptop -> Robot over SSH/SFTP (zero internet required on robot in both Online and Offline modes).
- **Offline Verification:** Every `RDMS_Offline.zip` release includes SHA-256 checksums, dependency manifest, and isolated offline install verification before release.

### E. MacBook <-> Student Laptop Git Sync
- Master Git repository on MacBook (`RDMS_Studica_WorldSkills/`); working deployment clone on Student Laptop (`~/RDMS_Workspace/repo/`).
- `.gitignore` strictly excludes credentials, SSH keys, logs, backups, build artifacts, and generated runtime files.
- Dedicated sync utility detects uncommitted student changes, creates pre-sync backups, flags conflicts instead of overwriting, and works seamlessly offline when the student laptop switches to the `vmx-1234` competition hotspot.

### F. Recommended Execution Order (Post-Approval)
1. **Phase 2:** Finalize directory skeleton, Git repo, technical specs, schemas (`mechanical.yaml`, `sensors.yaml`, etc.), and archive handwritten requirements.
2. **Phase 3:** Build & verify Online + Offline installer pipelines, workspace backup/preserve logic, and MacBook <-> Laptop Git sync.
3. **Phase 4:** Build & end-to-end test the Dashboard Foundation + **Tab 1 (Setup)** (network profiles, auto-discovery, SSH inspection, clock sync check, live install progress/logs, theme toggle, safety bar).
4. **Phases 5–9:** Incrementally implement and verify Tab 2 & Tab 9 (Status & Diagnostics) -> Tab 3, 4, 5 (Motors/Mechanics, RC Controller, GPIO/Actuators) -> Tab 6 (Sensors & 3D Extrinsics) -> Tab 7 (2D SLAM & Nav2) -> Tab 8 (Offloaded RTAB-Map VSLAM).
5. **Phase 10:** Full integration test suite, `TEST_REPORT.md`, and final `RDMS_Online.zip` + `RDMS_Offline.zip` releases.
