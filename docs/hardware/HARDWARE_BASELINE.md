# Hardware Baseline & Verified Driver Interfaces

**Target Platform:** Studica WorldSkills Autonomous Mobile Robot (QSTSS Configuration)  
**Driver Policy:** Preserve official `studica_control` build (`be11123`) and VMX HAL (`/usr/local/lib/vmxpi/`).

---

## 1. Confirmed Physical Robot Configuration (Phase 1 Verified)

| Subsystem | Physical Status | Verified Specification | ROS 2 Interface (`studica_control` / Driver) |
| :--- | :--- | :--- | :--- |
| **Compute Board** | Installed | Raspberry Pi 4 Model B Rev 1.5 (`aarch64`, 4× Cortex-A72, 3.7 GiB RAM, 59 GB SD) | Ubuntu 22.04.4 LTS, Kernel `5.15.92-rt57-rt+` |
| **Controller / HAL** | Installed | Studica VMX-pi carrier board | `/usr/local/lib/vmxpi/libvmxpi_hal_cpp.so` |
| **Drive Chassis** | Installed | **2-Wheel Differential Drive** (100 mm wheels, 235 mm track width, 60:1 Maverick DC motors) | Titan CAN ID 42: **M0 = Left**, **M1 = Right** (`/titan0/m_0/cmd`, `/titan0/m_1/cmd`, `/encoder`, `/rpm`, `/titan0/titan_cmd`) |
| **Power Monitor** | Installed | Onboard VMX voltage monitor (10-cell NiMH 12V, 3.0 Ah) | `/battery_state` (`sensor_msgs/BatteryState`, 2 Hz — always active) |
| **Onboard IMU** | Installed | VMX NavX 9-axis IMU | `/imu` (`sensor_msgs/Imu`), `/imu/get_imu_data` (`SetData`, `zero_yaw`) |
| **Red LED** | Installed | VMX HiCurrDIO Channel 21 (active-high) | `/red_led/cmd`, `/red_led/state`, `/red_led/dio_cmd` |
| **Green LED** | Installed | VMX HiCurrDIO Channel 20 (active-high) | `/green_led/cmd`, `/green_led/state`, `/green_led/dio_cmd` |
| **Push Button** | Installed | VMX FlexDIO Channel 11 (active-low, 50 ms debounce) | `/push_button/state` (`False` = pressed) |
| **E-Stop Button** | Installed (**Signal-Only**) | VMX FlexDIO Channel 8 (active-low, 50 ms debounce — **does NOT cut 12V motor power directly**) | `/estop/state` (`False` = triggered) → triggers `rdms_safety_interlock` → `/titan0/titan_cmd` (`disable`) |
| **2D LiDAR** | Installed (USB) | YDLidar 360° (`10c4:ea60` CP210x, `/dev/ydlidar -> ttyUSB0`, 230400 baud, 10 Hz, 12 m) | `ydlidar_ros2_driver` → `/scan` (`sensor_msgs/LaserScan`, frame `laser_frame`) |
| **3D Depth Camera** | Installed (USB) | Orbbec Gemini E (`2bc5:055c` RGB + `2bc5:065c` Depth, `99-obsensor-libusb.rules`) | `orbbec_camera` (`gemini_e.launch.py`) → `/camera/color/*`, `/camera/depth/*` |

---

## 2. Optional Hardware (Supported in Driver, Pending Physical Integration)

The following components are supported by the installed `studica_control` (`be11123`) C++ backend and modeled in `hardware_io.yaml`, but are **NOT currently physically wired** (`installed: false`). They will be clearly displayed as *"Pending Hardware Integration"* in the Dashboard until configured and verified:
- **Titan Auxiliary Channels:** M2, M3 (e.g., 4WD upgrade, Mecanum, 3WD Omni, or Elevator DC motor)
- **VMX Servos:** Standard (-150..150°), Continuous (-100..100), Linear (0..100%) (e.g., Gripper)
- **Digital Inputs / Range Sensors:** Ultrasonic (HC-SR04), Sharp IR (analog), Cobra 4-ch I2C line array, Limit Switches
- **Indicators:** Buzzer, 5-output Light Tower (`light_tower_component`)
- **Future Studica CAN/USB Sensors (require optional upstream `studica_control` update):** Parsec ToF, Colore spectral sensor.

---

## 3. Compute Budget & Sensor Concurrency Rules (Pi 4 — 3.7 GiB RAM)

- **2D SLAM Mode (On-Robot):** Runs `studica_control` + `rdms_drive_bridge` + `ydlidar_ros2_driver` + `slam_toolbox` (+ optional `nav2`). Orbbec heavy point clouds remain stopped unless explicitly enabled at low resolution.
- **3D VSLAM Mode (Distributed Offload):** Robot runs `orbbec_camera` (`gemini_e.launch.py`, throttled RGB-D, compressed transport) + `studica_control` + `rdms_drive_bridge`; **Student Laptop (`i7-1265U`, 15 GiB RAM)** runs `rtabmap_odom` + `rtabmap_slam` + `rtabmap_viz`.
- **Mutual Exclusion:** Dashboard prevents launching 2D LiDAR SLAM and 3D RTAB-Map VSLAM simultaneously unless explicitly verified and overridden.
