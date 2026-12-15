# Offline Installation Guide (`RDMS_Offline.zip` & `.deb`)

**Zero-Internet Deployment for Student Laptop (`x86_64`) and VMX Robot (`aarch64`)**

---

## 1. Architecture Separation Guarantee

`RDMS_Offline.zip` and `rdms-studica-dashboard_0.1.0_amd64.deb` strictly separate binary dependencies by CPU architecture:
- `packages/laptop_x86_64/wheels/`: 50 pinned Python 3.10 (`cp310`) wheels for Ubuntu 22.04 `x86_64` (including natively compiled `evdev`, `fastapi`, `uvicorn`, `paramiko`, `zeroconf`, `keyring`, `PyYAML`, `psutil`, `pytest`, `httpx`).
- `packages/robot_aarch64/wheels/`: 4 pinned Python 3.10 (`cp310`) wheels for Ubuntu 22.04 `aarch64` (`numpy==1.26.4` pinned `<2.0` for ROS 2 Humble `cv_bridge` ABI safety, `PyYAML`, `psutil`, `packaging`).
- The release builder enforces cross-architecture purity and embeds `DEPENDENCY_MANIFEST.json`, `RELEASE_METADATA.json`, and `SHA256SUMS`.

---

## 2. Step-by-Step Air-Gapped Laptop Installation

```bash
# 1. Verify archive integrity from USB drive
sha256sum -c RDMS_Offline.zip.sha256

# 2. Extract and run offline deployment (zero network access)
unzip RDMS_Offline.zip -d /tmp/rdms_offline
bash /tmp/rdms_offline/installers/common/deploy_student_laptop.sh \
  --mode offline \
  --workspace-action prompt \
  --skip-apt
```

### Workspace Guard Options (When `~/RDMS_Workspace` Already Exists)
- **Option A — Clean Installation:** Automatically creates a timestamped archive in `~/RDMS_Backups/rdms_backup_<UTC>.tar.gz`, requires typing `CLEAN` (or `--confirm-clean`), then installs fresh.
- **Option B — Preserve Workspace (Recommended):** Creates a safety backup, preserves all files under `config/user/`, `maps/`, and `custom_projects/`, updates core code, and writes any schema updates as `*.rdms_new` without ever silently overwriting student edits.
- **Option C — Cancel:** Exits immediately with zero filesystem changes.

---

## 3. Zero-Internet Robot Installation (Automatic `py_libs` Fallback)

The VMX Pi 4 robot never connects to the internet during normal or competition operation:
1. Run with `--deploy-robot` from the student laptop (or use Tab 1 → **Robot Clean & Fresh Setup Wizard...**).
2. The laptop transfers the staged ARM64 payload (`src/` + `packages/robot_aarch64/wheels/`) to `vmx@172.22.11.2:/tmp/rdms_robot_install/` via SSH/rsync.
3. Because the official Studica VMX Ubuntu 22.04 image does not pre-install `python3.10-venv`, `install_rdms.sh` automatically detects missing `ensurepip` and installs the ARM64 wheels cleanly into `/home/vmx/RDMS_Workspace/py_libs` with `/home/vmx/RDMS_Workspace/bin/rdms-python` — requiring **zero `apt` access** and **zero changes** to `/usr/local/lib/vmxpi/` or `~/studica_ws/`.
4. Post-install verification (`deployment/verification/verify_install.py`) confirms `numpy==1.26.4` + `cv_bridge` + `rclpy` + VMX HAL + `studica_ws` preservation and writes `/home/vmx/RDMS_Workspace/install_manifest.json`.
