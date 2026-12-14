# RDMS_Studica_WorldSkills — Third-Party Licenses & Notices

This platform integrates with and distributes references to open-source robotics software.
All official Studica and upstream ROS 2 packages retain their original licenses and copyrights:

| Component | Upstream Repository / Source | License | Redistribution Note |
| :--- | :--- | :--- | :--- |
| **Studica ROS 2 (`studica_control`)** | https://github.com/Studica-Robotics/ROS2 | Apache-2.0 / MIT (verify per-file headers) | Used as hardware foundation on VMX; official VMX HAL (`/usr/local/lib/vmxpi/`) is preserved from the Studica OS image and NOT redistributed in Git. |
| **VMX-pi HAL** | Kauai Labs / Studica Robotics (pre-installed on VMX OS image) | MIT (`VMXVersion.h`) / Vendor Binary | Preserved in-place on the official Studica Ubuntu 22.04 RT image. |
| **YDLidar SDK & ROS 2 Driver** | https://github.com/YDLIDAR/ydlidar_ros2_driver | Apache-2.0 / MIT | Source/packages preserved per upstream license. |
| **OrbbecSDK_ROS2** | https://github.com/orbbec/OrbbecSDK_ROS2 | Apache-2.0 (+ proprietary Orbbec SDK runtime libs) | Verify Orbbec SDK binary redistribution terms before bundling in offline releases. |
| **ROS 2 Humble / Navigation2 / SLAM Toolbox / RTAB-Map** | https://docs.ros.org/en/humble/ | Apache-2.0 / BSD-3-Clause / LGPL-2.1 | Installed via official Ubuntu/ROS 2 apt repositories or cached `.deb` bundles. |
| **FastAPI / Uvicorn / Paramiko / Pydantic / PyYAML / Zeroconf** | PyPI | MIT / BSD / LGPL-2.1 | Bundled as Python wheels in `RDMS_Offline.zip` with pinned versions and SHA-256 checksums. |
