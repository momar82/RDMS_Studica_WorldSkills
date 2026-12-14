# Deployment, Installer & Git Synchronization Architecture

**Version:** 0.1.0 (Phase 2 Architecture)

---

## 1. Two-Version Installer System (Single Source of Truth)

Both distributions are built from the same source tree and architecture-split manifests under `dependencies/{laptop,robot}/`:

### Version A: Online (`release/RDMS_Online.zip`)
- Compact distribution containing source code, manifests, schemas, and installer scripts.
- Supports three explicit targets: `--target laptop`, `--target robot`, or `--target both`.
- **Laptop install:** Detects OS (Ubuntu 22.04) & arch (`x86_64`), verifies existing `/opt/ros/humble`, installs missing apt/ROS/pip packages into `~/RDMS_Workspace/.venv` (`--system-site-packages`), prompts to add user to `input` group for `evdev`, and runs verification.
- **Robot install (zero robot internet required):** Laptop downloads/prepares ARM64 wheels & robot overlay locally (or reuses cached ARM64 artifacts), transfers them to `vmx` via SFTP/rsync, creates `~/RDMS_Workspace/` on the robot, installs strictly from transferred local files, and verifies without touching `/opt/ros/humble`, `/usr/local/lib/vmxpi/`, or `~/studica_ws`.

### Version B: Offline (`release/RDMS_Offline.zip`)
- Self-contained bundle organized strictly by CPU architecture (never mixing `x86_64` and `aarch64`):
  ```
  RDMS_Offline/
  ├── RELEASE_METADATA.json        # Version, build date, Ubuntu 22.04, x86_64 + aarch64, ROS 2 Humble
  ├── SHA256SUMS                   # Checksums for every wheel, deb, script, and source archive
  ├── DEPENDENCY_MANIFEST.json     # Exact pinned package versions per target architecture
  ├── src/                         # RDMS source tree
  ├── installers/                  # Unified install_rdms.sh (online/offline aware)
  └── packages/
      ├── laptop_x86_64/
      │   ├── wheels/              # Python 3.10 cp310 manylinux_x86_64 + py3-none-any wheels
      │   └── debs/                # Required Ubuntu 22.04 amd64 .deb packages + Packages.gz
      └── robot_aarch64/
          ├── wheels/              # Python 3.10 cp310 manylinux_aarch64 + py3-none-any wheels (numpy<2)
          └── debs/                # Required Ubuntu 22.04 arm64 .deb packages + Packages.gz
  ```
- **Release Gate:** An offline bundle is **never marked complete** until it passes an isolated offline installation test (`--no-index --find-links=...` and local `dpkg`/APT repo with zero network access).

---

## 2. Workspace Protection & Safety Guard (`~/RDMS_Workspace/`)

Whenever an installer (CLI or Dashboard Tab 1) detects an existing `~/RDMS_Workspace/`, it pauses, displays the exact target path and affected files, and enforces three explicit choices:

- **Option A — Clean Installation:** Creates a timestamped archive in `~/RDMS_Backups/rdms_backup_<YYYYMMDD_HHMMSS>.tar.gz`, requires explicit operator confirmation, replaces `~/RDMS_Workspace/`, and installs fresh.
- **Option B — Preserve Workspace (Default Recommended):** Keeps `config/user/`, `maps/`, and any custom student packages/scripts untouched; updates RDMS core code and manifests; reports config schema conflicts without silently overwriting student files.
- **Option C — Cancel:** Exits immediately with zero filesystem changes.

Every completed installation writes `~/RDMS_Workspace/install_manifest.json` containing: `version`, `install_mode` (`online`/`offline`), `installed_at_utc`, `target` (`laptop`/`robot`), `os`, `arch`, `ros_distro`, `workspace_path`, `components`, `package_versions`, and `verification_status`.

---

## 3. MacBook <-> Student Laptop Git Synchronization

- **Master Repo (MacBook):** `/Users/salameh/Documents/StudicaRobot/WorkSpace/RDMS_Studica_WorldSkills`
- **Working Repo (Student Laptop):** `~/RDMS_Workspace/repo/`
- **Disconnected Resilience:** When the student laptop switches Wi-Fi from `Home 2` to the robot hotspot `vmx-1234`, the MacBook becomes unreachable. Local Git commits, configurations, maps, and cached robot packages continue working normally on the student laptop.
- **Reconnection Sync Protocol (`deployment/transfer/git_sync.py`):**
  1. Checks MacBook reachability and inspects working tree status on both ends.
  2. Never syncs secrets, SSH keys, `.env`, `logs/`, `backups/`, or binary caches (enforced by `.gitignore`).
  3. Creates a pre-sync backup snapshot of modified student configs before pulling/merging.
  4. Never force-pushes or overwrites uncommitted student changes; surfaces conflicts clearly in the Dashboard/CLI for manual resolution.
