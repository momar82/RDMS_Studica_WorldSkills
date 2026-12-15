# Hardware Configuration Guide (Mechanical vs. Sensors vs. I/O)

RDMS enforces a strict separation between **three independent versioned YAML files** under `~/RDMS_Workspace/config/user/`:

1. **`mechanical.yaml`** — Physical robot chassis & kinematics ONLY (`drive_type`: `2wd_diff` | `4wd_diff` | `4wd_mecanum` | `3wd_omni`, wheel diameter `100 mm`, track width `235 mm`, Titan M0 Left / M1 Right, Maverick 60:1 gearbox, `dist_per_tick = 0.0006830601 m/tick`).
2. **`sensors.yaml`** — Physical sensor mounting extrinsics ONLY (REP-103 `+X forward, +Y left, +Z up`, `roll/pitch/yaw` degrees relative to `base_link` for `laser_frame`, `camera_link`, `imu_link`). Distinct from intrinsic camera/IMU calibration.
3. **`hardware_io.yaml`** — VMX-pi HAL channel assignments & verified installed flags:
   - **Titan CAN ID 42:** M0 (Left Drive), M1 (Right Drive); M2/M3 unassigned (`installed: false`).
   - **Power Monitor:** Always on (`/battery_state`, 10-cell 12V NiMH 3.0 Ah).
   - **VMX DIO Panel:** Ch 21 Red LED (HiCurrDIO out), Ch 20 Green LED (HiCurrDIO out), Ch 11 Push Button (FlexDIO in, active-low), **Ch 8 E-Stop (FlexDIO in, active-low — SIGNAL-ONLY)**.
   - **Unwired Hardware (Pending Integration):** Servos, Elevator, Gripper, Buzzer, Ultrasonic, Sharp IR, Cobra, Light Tower.

## Safety Notice — Signal-Only Ch 8 E-Stop
VMX DIO Channel 8 does **not** physically cut 12V battery power to the Titan motor controller. RDMS runs a robot-side safety interlock inside `rdms_drive_bridge.py` that subscribes directly to `/estop/state`: whenever Ch 8 reads `False` (or Dashboard E-Stop is clicked, or `/cmd_vel` times out), the robot immediately outputs zero duty to all Titan channels, invokes `/titan0/titan_cmd` `disable`, and illuminates the Red LED. Recovery requires both Ch 8 release **and** explicit operator reset.

## Generating Derived ROS 2 Files
After editing `mechanical.yaml` or `sensors.yaml` in Tabs 3 or 6, click **Generate & Push ROS 2 Configs** in Tab 1 to regenerate and deploy `studica_params.yaml`, `ydlidar_params.yaml`, `slam_toolbox.yaml`, `nav2_params.yaml`, and `robot.urdf` cleanly into `~/RDMS_Workspace/config/generated/`.
