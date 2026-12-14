# Networking, Discovery & CycloneDDS Architecture

**Version:** 0.1.0 (Phase 2 Architecture)

---

## 1. Dual Network Profiles

| Feature | Profile 1: Development Mode | Profile 2: Competition Mode |
| :--- | :--- | :--- |
| **Laptop → Robot Link** | Ethernet `enp0s31f6` (`172.22.11.247/24`) → Robot `eth0` (`172.22.11.2/24`) | Wi-Fi `wlp0s20f3` → Robot Hotspot **`vmx-1234`** (`wlan0`, `10.12.34.2/24`) |
| **Laptop → MacBook Link** | Wi-Fi `wlp0s20f3` (`192.168.100.55/24`) | Disconnected (offline autonomous operation; Git sync resumes later) |
| **Laptop `cyclonedds.xml`** | `<NetworkInterface name="enp0s31f6" />` | `<NetworkInterface name="wlp0s20f3" />` |
| **Robot `cyclonedds.xml`** | `<NetworkInterface name="eth0" />` | `<NetworkInterface name="wlan0" />` |
| **ROS 2 Middleware** | `RMW_IMPLEMENTATION=rmw_cyclonedds_cpp`, `ROS_DOMAIN_ID=0`, `ROS_LOCALHOST_ONLY=0` | Same |

> **Confirmation Rule:** RDMS never silently modifies `cyclonedds.xml` or NetworkManager profiles. Switching profiles displays the exact XML/interface diff and requests explicit user confirmation before applying.

---

## 2. Automatic Robot Discovery Pipeline (Non-Intrusive)

RDMS never hardcodes `172.22.11.2` as the only address and never scans unrelated corporate/home networks:
1. **mDNS Resolution:** Queries `vmx.local` and `_ssh._tcp.local.` via `zeroconf` / `avahi-browse`.
2. **Local Interface & Neighbor Table Inspection:** Inspects active laptop interfaces (`ip -j addr`) and ARP/neighbor cache (`ip -j neigh`).
3. **Scoped Subnet Probe (Configurable):** Scans TCP port 22 *only* within the active profile's configured robot subnet (`172.22.11.0/24` or `10.12.34.0/24`, or user-specified CIDR).
4. **Robot Identity Verification:** Over SSH (using OS keyring credentials or ED25519 key), verifies `/usr/local/lib/vmxpi` or `~/studica_ws` and reads hostname + architecture — **without ever launching ROS 2 motor nodes**.

---

## 3. Robot System Clock Synchronization (Discovery Finding #2)

Because the robot operates without internet access and the Pi 4 has no battery-backed RTC, its clock drifts by months (`Jun 25 2026` observed in Phase 1). Distributed ROS 2 TF2 (`odom`, `laser_frame`, `map`) fails when laptop and robot clocks diverge by >1 second.
- Tab 1 (Setup) and Tab 9 (Diagnostics) automatically measure `abs(laptop_utc - robot_utc)`.
- If drift exceeds **2.0 seconds**, RDMS flags a warning and offers a one-click confirmed **"Sync Robot Clock from Laptop UTC"** operation (`sudo date -u -s "@<epoch>"`).

---

## 4. Credential Security Policy

- SSH key authentication (`~/.ssh/id_ed25519`, already active for `vmx`) is preferred.
- When password auth is used, passwords are stored **only** in Linux `keyring` (`gnome-keyring` / `SecretStorage`) or kept in-memory for the active session, with an explicit **"Forget Saved Credentials"** action.
- Passwords are never written to YAML/JSON config files, CLI arguments visible in `ps`, or log files.
