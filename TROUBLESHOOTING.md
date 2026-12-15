# RDMS Troubleshooting Guide

| Symptom | Root Cause (Verified in Discovery/Testing) | Solution |
| :--- | :--- | :--- |
| **ROS 2 topics visible on robot but NOT on laptop** | `cyclonedds.xml` bound to wrong interface (e.g. `eth0` while on `vmx-1234` Wi-Fi hotspot) or mismatched `ROS_DOMAIN_ID`. | In **Tab 1 → Network Profile**, select the active mode (`development` or `competition`), preview XML, and click **Apply Profile**. |
| **TF2 extrapolation / timestamp errors in SLAM or RViz** | Offline Raspberry Pi 4 clock drifted months behind laptop. | In **Tab 1**, click **Sync Robot Clock (UTC)** and confirm. |
| **Python `cv_bridge` crashes with `_ARRAY_API not found` on robot** | System pip has `numpy 2.2.6` while ROS 2 Humble `cv_bridge` needs NumPy 1.x. | Always run RDMS scripts via `~/RDMS_Workspace/bin/rdms-python` (loads isolated `py_libs` with `numpy==1.26.4`). |
| **USB Gamepad not detected in Tab 4 (`Permission denied`)** | Laptop user not in Linux `input` group (`/dev/input/event*` is `root:input 0660`). | Run `sudo usermod -aG input $USER` and log out/back in. |
| **Offline robot install fails with `ensurepip not available`** | Official Studica VMX image does not pre-install `python3.10-venv`. | Handled automatically by `install_rdms.sh` via isolated `~/RDMS_Workspace/py_libs` + `bin/rdms-python` (zero `apt` needed). |
| **Motors do not spin during Tab 3 bench test** | E-Stop latch active, Ch 8 pressed, "Wheels Elevated" not confirmed, Titan disabled, or 12V battery < 10.8V. | Check persistent safety bar E-Stop pill, check `/battery_state` in Tab 2, ensure Titan CAN termination switch is ON and `studica_control` is running. |
| **Cannot start 2D SLAM and VSLAM at the same time** | Mutual exclusion guard protects Pi 4 3.7 GiB RAM. | Stop Orbbec camera / VSLAM before starting `slam_toolbox` (or vice versa). |
| **Dashboard desktop icon says "Untrusted Application Launcher"** | GNOME desktop security bit not set on first copy. | Right-click the icon on Ubuntu Desktop → **Allow Launching** (or run `gio set ~/Desktop/RDMS_Studica_Dashboard.desktop metadata::trusted true`). |
