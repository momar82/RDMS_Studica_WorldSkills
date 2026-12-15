# Mandatory Dual-Version Release Rule (v1.1 & v1.7)

Whenever ANY feature, UI update, bug fix, configuration change, or documentation update is made to `RDMS_Studica_WorldSkills`, it **MUST** be applied, verified, and packaged into **BOTH** active release lines:

1. **`v1.1.0` — Standalone Desktop Dashboard Edition**
   - `release/v1.1/RDMS_v1.1_Online.zip` (+ `.sha256`)
   - `release/v1.1/RDMS_v1.1_Offline.zip` (+ `.sha256`)
   - `release/v1.1/rdms-studica-dashboard_1.1.0_amd64.deb` (+ `.sha256`)
   - Synced to `~/RDMS_Releases/v1.1/` on the student Ubuntu laptop.

2. **`v1.7.0` — VS Code Robotics Studio + Python SDK Edition**
   - `release/v1.7/RDMS_v1.7_Online.zip` (+ `.sha256`)
   - `release/v1.7/RDMS_v1.7_Offline.zip` (+ `.sha256`)
   - `release/v1.7/rdms-studica-amr-1.7.0.vsix`
   - `release/v1.7/rdms-studica-dashboard_1.7.0_amd64.deb` (+ `.sha256`)
   - Synced to `~/RDMS_Releases/v1.7/` on the student Ubuntu laptop.

Never ship an update to only one edition. Always run `python3 installers/build_all_releases.py` and rebuild both Ubuntu `.deb` installers via `installers/offline/build_deb_package.sh`.
