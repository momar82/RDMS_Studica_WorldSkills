# Visual SLAM (VSLAM) Guide — Orbbec Gemini E + Offloaded RTAB-Map

## Why Distributed Offload Architecture?
Phase 1 hardware discovery confirmed:
- **Robot (`vmx`):** Raspberry Pi 4 Model B (4× Cortex-A72, **3.7 GiB RAM**). Running Orbbec 3D depth + RGB + full RTAB-Map 3D graph SLAM locally causes memory pressure and frame drops.
- **Student Laptop (`qstss1-Latitude-5530`):** Intel Core i7-1265U (12 threads, **15 GiB RAM**, `rtabmap_slam`, `rtabmap_odom`, `rtabmap_viz` already installed).

Therefore, RDMS runs a **clean distributed split**:
1. **Robot (`vmx`):** Runs `orbbec_camera` (`gemini_e.launch.py`, USB `2bc5:055c` RGB + `2bc5:065c` Depth) publishing `/camera/color/image_raw`, `/camera/depth/image_raw`, and `/camera/color/camera_info` with calibrated `base_link -> camera_link` TF from `sensors.yaml`.
2. **Student Laptop:** Runs `rtabmap_launch rtabmap.launch.py` consuming the camera topics over Ethernet (recommended for full bandwidth) or Wi-Fi and saving persistent 3D maps to `~/RDMS_Workspace/maps/rtabmap_vslam.db`.

## Running VSLAM in Tab 8
1. Ensure **2D SLAM (`slam_toolbox`) is stopped** (enforced automatically by `rdms_robot_ctl.sh`).
2. Verify `camera_link` extrinsics in **Tab 6** (`X=0.205m, Y=0.0m, Z=0.160m`).
3. In **Tab 8**, click **1. Start Orbbec Camera (Robot)**, wait 3 seconds, then click **2. Start RTAB-Map (Laptop)**.
4. Click **Stop VSLAM** and **Stop Camera** when finished to free Pi 4 resources.
