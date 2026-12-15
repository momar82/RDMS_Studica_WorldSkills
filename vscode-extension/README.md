# RDMS Studica WorldSkills AMR — VS Code Extension (v1.6.0)

Official VS Code integration for the **RDMS Studica WorldSkills Autonomous Mobile Robot** platform.

## Features

- **Embedded 9-Tab Robotics Dashboard**: Opens the complete offline-first RDMS Dashboard directly inside a VS Code tab (`RDMS: Open 9-Tab Robotics Dashboard`).
- **Activity Bar Sidebar**: Live Robot SSH / ROS 2 / Battery / IMU telemetry, quick launchers, one-click YAML config editor (`mechanical.yaml`, `sensors.yaml`, `hardware_io.yaml`, `network_profiles.yaml`), saved 2D SLAM maps, and ready-to-run `rdms_api` Python examples.
- **Persistent Status Bar + E-STOP**: Always-visible Robot connection & battery telemetry plus a clickable red **Software-Interlocked E-STOP** button.
- **Robot Clean & Fresh Setup Wizard**: One-click zero-internet ARM64 robot deployment & recovery directly from VS Code.
- **Python API (`rdms_api`) Snippets & One-Click Runner**: Built-in Copilot/Pylance-friendly snippets (`rdms-init`, `rdms-config`, `rdms-drive`, `rdms-slam`, `rdms-vslam`, `rdms-nav`) and a Run button that executes scripts with ROS 2 Humble + `~/RDMS_Workspace/bin/rdms-python`.
