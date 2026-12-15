# 2D SLAM, Mapping, Localization & Nav2 Guide

## Prerequisites Checklist
1. Robot clock synchronized with laptop (**Tab 1 → Sync Robot Clock (UTC)**) to prevent TF2 extrapolation errors.
2. Validated `mechanical.yaml` and `sensors.yaml` pushed via **Generate & Push ROS 2 Configs**.
3. Confirm **VSLAM / Orbbec Camera is stopped** (enforced automatically to protect the Pi 4's 3.7 GiB RAM).

## Workflow in Tab 7
1. **Start Core & LiDAR:** Click **Start Studica Core** (Tab 2) and **Start LiDAR** (Tab 7). Verify `/scan` and `/odom` badges turn green.
2. **Start 2D SLAM (`slam_toolbox`):** Click **Start 2D SLAM**. Drive slowly with the RC Controller (Tab 4, holding dead-man button) while watching the live **OccupancyGrid + LiDAR Scan Canvas** build the arena map.
3. **Save Map:** Enter a map name (e.g. `worldskills_arena_01`) and click **Save Map** (`nav2_map_server map_saver_cli` saves `.yaml` + `.pgm` into `~/RDMS_Workspace/maps/`).
4. **Localization & Autonomous Navigation (Nav2):**
   - Stop mapping, start **Nav2** (`NavfnPlanner` A* global planner + `DWBLocalPlanner` derived from your `mechanical.yaml` footprint and velocity limits).
   - Click directly on the map canvas to populate Goal `(X, Y)` coordinates, verify the arena path is clear, and click **Send Goal (Confirm)**.
   - Use **Cancel / Stop Nav2** or the persistent **E-STOP** button at any time to halt immediately.
