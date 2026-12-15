# Network Configuration & Git Sync Guide

## 1. Dual Network Profiles

| Setting | Development Mode | Competition Mode |
| :--- | :--- | :--- |
| **Laptop → Robot** | Ethernet `enp0s31f6` (`172.22.11.247/24`) → `eth0` (`172.22.11.2`) | Wi-Fi `wlp0s20f3` → Robot AP **`vmx-1234`** (`10.12.34.2`) |
| **Laptop → MacBook** | Wi-Fi `wlp0s20f3` (`192.168.100.55/24`) | Offline (resumes automatically when back on dev Wi-Fi) |
| **CycloneDDS XML** | Laptop: `enp0s31f6` / Robot: `eth0` | Laptop: `wlp0s20f3` / Robot: `wlan0` |
| **ROS 2 Middleware** | `RMW_IMPLEMENTATION=rmw_cyclonedds_cpp`, `ROS_DOMAIN_ID=0`, `ROS_LOCALHOST_ONLY=0` | Same |

### Switching Profiles Safely
1. In **Tab 1 — Setup**, select **Competition Mode** (or **Development Mode**) and click **Preview & Switch Profile**.
2. Inspect the exact proposed Laptop & Robot `cyclonedds.xml` preview in the confirmation modal.
3. Click **Apply Profile** — RDMS writes `~/RDMS_Workspace/config/generated/cyclonedds.xml` locally (and pushes the robot XML over SSH if connected) without silently altering NetworkManager.

## 2. Automatic Robot Discovery
Discovery runs strictly on configured subnets (`172.22.11.0/24`, `10.12.34.0/24`, or explicit user subnet ≤ `/24`) in safe order: mDNS (`vmx.local`) → profile default IPs → kernel ARP table → optional scoped TCP:22 probe → read-only SSH identity check (`/usr/local/lib/vmxpi` or `~/studica_ws`). Never scans unrelated networks and never runs robot motors.

## 3. MacBook ↔ Student Laptop Git Synchronization
- **Master Repo:** `/Users/salameh/Documents/StudicaRobot/WorkSpace/RDMS_Studica_WorldSkills` (MacBook)
- **Working Repo:** `~/RDMS_Workspace/repo/` (Student Laptop)
- When the laptop connects to `vmx-1234` during competition, Git Sync cleanly reports `offline_mac_unreachable` while preserving all local commits, configs, maps, and cached packages.
- When back on development Wi-Fi, **Safe Pull from MacBook** checks for dirty student files (backing them up first and pausing instead of overwriting) and fast-forwards cleanly only when conflict-free.
