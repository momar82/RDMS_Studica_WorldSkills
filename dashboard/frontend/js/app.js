/* ============================================================================
 * RDMS Dashboard Client Application — Full 9-Tab Controller + WebSocket Stream
 * ============================================================================ */

(() => {
  const $ = (id) => document.getElementById(id);

  const state = {
    activeTab: "setup",
    mechanical: null,
    sensors: null,
    hardwareIo: null,
    controller: null,
    slam: null,
    goal: { x: 1.0, y: 0.0, yaw_deg: 0 },
    sensor3d: null,
    ws: null,
  };

  // --- Toast helper ---
  let toastTimer = null;
  function showToast(msg, isError = false) {
    const el = $("toast");
    el.textContent = msg;
    el.style.borderColor = isError ? "var(--danger)" : "var(--accent)";
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 4200);
  }

  // --- Native <dialog> confirmation helper (Modern Web Guidance) ---
  function confirmModal(title, bodyHtml, codePreview = null, okText = "Confirm", danger = false) {
    return new Promise((resolve) => {
      const dlg = $("confirm-dialog");
      $("confirm-dialog-title").textContent = title;
      $("confirm-dialog-body").innerHTML = bodyHtml;
      const pre = $("confirm-dialog-pre");
      if (codePreview) {
        pre.textContent = codePreview;
        pre.hidden = false;
      } else {
        pre.hidden = true;
      }
      const okBtn = $("confirm-dialog-ok");
      okBtn.textContent = okText;
      okBtn.className = danger ? "btn btn-danger" : "btn btn-primary";

      dlg.returnValue = "";
      const onClose = () => {
        const res = dlg.returnValue === "confirm";
        dlg.returnValue = "";
        dlg.removeEventListener("close", onClose);
        resolve(res);
      };
      dlg.addEventListener("close", onClose);
      dlg.showModal();
    });
  }

  // --- Fetch JSON wrapper ---
  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts,
    });
    const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    if (!res.ok && !data.error) {
      data.error = data.detail ? JSON.stringify(data.detail) : `HTTP ${res.status}`;
    }
    return { ok: res.ok, status: res.status, data };
  }

  // --- Theme Toggle (Dark Industrial / Light Professional) ---
  function applyTheme(theme) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = theme;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("rdms-theme", theme); } catch (_) {}
    $("btn-theme-toggle").textContent = theme === "light" ? "Theme: Light" : "Theme: Dark";
    api("/api/v1/preferences/theme", { method: "POST", body: JSON.stringify({ theme }) }).catch(() => {});
  }

  $("btn-theme-toggle").addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    applyTheme(cur === "light" ? "dark" : "light");
  });
  applyTheme(document.documentElement.dataset.theme || "dark");

  // --- Tab Navigation ---
  const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
  function selectTab(tabName) {
    state.activeTab = tabName;
    for (const btn of tabButtons) {
      const active = btn.dataset.tab === tabName;
      btn.setAttribute("aria-selected", String(active));
      const panel = $(`panel-${btn.dataset.tab}`);
      if (panel) panel.hidden = !active;
    }
    // Refresh tab-specific data on open
    if (tabName === "setup") loadSetupTab();
    if (tabName === "status") loadRobotStatus();
    if (tabName === "motor") loadMechanicalConfig();
    if (tabName === "controller") loadControllerState();
    if (tabName === "gpio") loadGpioConfig();
    if (tabName === "sensors") loadSensorsTab();
    if (tabName === "slam") loadSlamTab();
    if (tabName === "vslam") loadVslamTab();
    if (tabName === "diagnostics") loadDiagnosticsTab();
  }
  tabButtons.forEach((btn) => btn.addEventListener("click", () => selectTab(btn.dataset.tab)));

  // --- Persistent Safety Bar Update ---
  function updateSafetyBar(health) {
    if (!health) return;
    $("hdr-version").textContent = `v${health.version || "0.1.0"} • Offline-First Local Robotics Console`;

    const pRob = $("pill-robot");
    pRob.className = `pill ${health.robot_connected ? "ok" : "warn"}`;
    pRob.innerHTML = `<span class="dot"></span>Robot: ${health.robot_connected ? health.robot_host : "Disconnected"}`;

    const pProf = $("pill-profile");
    pProf.innerHTML = `<span class="dot"></span>Profile: ${health.active_network_profile}`;
    if ($("badge-active-profile")) $("badge-active-profile").textContent = health.active_network_profile;

    const pMot = $("pill-motion");
    pMot.className = `pill ${health.motion_state === "LOCKED_ESTOP" ? "danger" : (health.motion_state === "MOVING" ? "warn" : "ok")}`;
    pMot.innerHTML = `<span class="dot"></span>Motion: ${health.motion_state}`;

    const pEs = $("pill-estop");
    const estopActive = Boolean(health.estop_latched);
    pEs.className = `pill ${estopActive ? "danger" : "ok"}`;
    pEs.innerHTML = `<span class="dot"></span>E-Stop (Ch 8 Signal): ${estopActive ? "ENGAGED" : "CLEAR"}`;
    $("btn-estop-reset").hidden = !estopActive;

    const pRos = $("pill-ros2");
    pRos.className = `pill ${health.ros2_running ? "ok" : "warn"}`;
    pRos.innerHTML = `<span class="dot"></span>ROS 2: ${health.ros2_running ? "Active" : "Standby/Offline"}`;

    const errCnt = health.active_errors_count || 0;
    const pErr = $("pill-errors");
    pErr.className = `pill ${errCnt > 0 ? "danger" : "ok"}`;
    pErr.innerHTML = `<span class="dot"></span>Errors: ${errCnt}`;

    const banner = $("status-error-banner");
    if (banner) {
      if (errCnt > 0 && health.active_errors?.length) {
        const last = health.active_errors[health.active_errors.length - 1];
        banner.textContent = `[${last.timestamp}] Component '${last.component}': ${last.message}`;
        banner.hidden = false;
      } else {
        banner.hidden = true;
      }
    }
  }

  $("btn-estop-engage").addEventListener("click", async () => {
    const { data } = await api("/api/v1/estop/engage", { method: "POST" });
    showToast(data.safety_notice || "Software-Interlocked E-Stop Engaged!", true);
    refreshHealth();
  });

  $("btn-estop-reset").addEventListener("click", async () => {
    const ok = await confirmModal(
      "Reset Software-Interlocked E-Stop?",
      "Confirm the robot surroundings are clear and physical Ch 8 E-Stop button is released before clearing the interlock latch.",
      null,
      "Reset Latch",
      false
    );
    if (!ok) return;
    const { data } = await api("/api/v1/estop/reset", { method: "POST" });
    if (data.ok) showToast("E-Stop latch cleared.");
    else showToast(data.error || "Failed to clear E-Stop", true);
    refreshHealth();
  });

  async function refreshHealth() {
    const { data } = await api("/api/v1/health");
    if (data?.ok) updateSafetyBar(data);
  }

  // ==================== TAB 1: SETUP ====================
  async function loadSetupTab() {
    const { data } = await api("/api/v1/setup/laptop");
    if (!data) return;
    $("lap-os").textContent = `${data.os || "?"} (${data.architecture || "?"})`;
    $("lap-ros").textContent = `${(data.ros2_distros || []).join(", ") || "None"} • ${data.rmw_implementation}`;
    $("lap-net").textContent = `Wi-Fi: ${data.wifi_status} | Eth: ${data.ethernet_status}`;
    $("lap-disk").textContent = `${data.disk_free_gb} / ${data.disk_total_gb} GB free • input grp: ${data.in_input_group ? "YES" : "NO (warn)"}`;
    $("keyring-hint").textContent = `OS Keyring: ${data.os_keyring_available ? "Active" : "Memory-only"} | SSH Keys: ${(data.ssh_keys_found || []).length}`;

    const tbody = $("lap-ifaces-body");
    tbody.innerHTML = (data.interfaces || [])
      .map((i) => `<tr><td><code>${i.name}</code></td><td>${i.state}</td><td>${(i.ipv4 || []).join(", ") || "—"}</td></tr>`)
      .join("");

    const netRes = await api("/api/v1/setup/network-profiles");
    if (netRes.ok && netRes.data?.active_profile) {
      $("sel-net-profile").value = netRes.data.active_profile;
    }
    const instRes = await api("/api/v1/setup/install-status");
    if (instRes.ok && instRes.data?.current_job) renderInstallJob(instRes.data.current_job);
  }

  $("btn-refresh-laptop").addEventListener("click", loadSetupTab);

  $("btn-test-ssh").addEventListener("click", async () => {
    const payload = {
      host: $("inp-robot-ip").value.trim(),
      username: $("inp-robot-user").value.trim() || "vmx",
      password: $("inp-robot-pass").value || null,
      save_in_keyring: $("chk-save-keyring").checked,
    };
    $("badge-ssh-state").textContent = "Testing...";
    const { data } = await api("/api/v1/setup/connect", { method: "POST", body: JSON.stringify(payload) });
    $("inp-robot-pass").value = ""; // Never keep password sitting in DOM
    if (data.connected) {
      $("badge-ssh-state").className = "badge ok";
      $("badge-ssh-state").textContent = `Connected (${data.hostname || payload.host})`;
      showToast(`SSH connected to ${data.hostname} (${data.architecture})${data.clock_drift_warning ? " — Clock drift detected!" : ""}`);
      loadRobotInspection();
    } else {
      $("badge-ssh-state").className = "badge danger";
      $("badge-ssh-state").textContent = "Failed";
      showToast(data.error || "SSH connection failed", true);
    }
    refreshHealth();
  });

  $("btn-forget-creds").addEventListener("click", async () => {
    await api("/api/v1/setup/forget-credentials", { method: "POST" });
    showToast("Saved SSH credentials cleared from OS keyring and memory.");
  });

  $("btn-auto-discover").addEventListener("click", async () => {
    $("discover-results").textContent = "Discovering robots via mDNS, ARP, and configured subnets (no motors started)...";
    const { data } = await api("/api/v1/setup/discover", { method: "POST", body: JSON.stringify({ scan_subnet: false, verify_identity: true }) });
    const list = data.candidates || [];
    if (!list.length) {
      $("discover-results").textContent = "No Studica robot discovered on configured subnets.";
      return;
    }
    $("discover-results").innerHTML = list
      .map((c) => `<div style="margin-top:4px;">Found <strong>${c.ip}</strong> (${c.source}) — ${c.hostname || "unknown"} ${c.verified_studica_robot ? '<span class="badge ok">Verified Studica VMX</span>' : '<span class="badge warn">SSH Open</span>'} <button type="button" class="btn" style="padding:2px 8px" data-use-ip="${c.ip}">Use IP</button></div>`)
      .join("");
    $("discover-results").querySelectorAll("[data-use-ip]").forEach((b) => {
      b.addEventListener("click", () => {
        $("inp-robot-ip").value = b.dataset.useIp;
        showToast(`Selected robot IP ${b.dataset.useIp}`);
      });
    });
  });

  async function loadRobotInspection() {
    const { data } = await api("/api/v1/setup/inspect-robot");
    if (!data?.ok) {
      showToast(data?.error || "Robot inspection failed (connect SSH first).", true);
      return;
    }
    $("rob-model").textContent = data.hardware_model || data.hostname || "Unknown";
    $("rob-os").textContent = `${data.os} • ${data.architecture} • Py ${data.python_version}`;
    $("rob-hal").textContent = `VMX HAL: ${data.vmx_hal_present ? "OK" : "MISSING"} | Studica WS: ${data.studica_ws_present ? "OK" : "MISSING"}`;
    const driftH = data.clock_drift_sec != null ? `${(data.clock_drift_sec / 3600).toFixed(1)}h drift` : "OK";
    $("rob-disk").textContent = `${data.disk_free_gb}/${data.disk_total_gb} GB free • ${driftH}`;
    $("rob-usb-list").innerHTML = `<strong>USB Devices:</strong><br>` + (data.usb_devices || []).map((u) => `<code>${u}</code>`).join("<br>");
    refreshHealth();
  }
  $("btn-inspect-robot").addEventListener("click", loadRobotInspection);

  $("btn-sync-clock").addEventListener("click", async () => {
    const ok = await confirmModal(
      "Synchronize Robot System Clock?",
      "This sets the robot's UTC clock from the student laptop so ROS 2 TF2 transforms and SLAM timestamps align cleanly.",
      "sudo date -u -s '@<laptop_utc_epoch>'",
      "Sync Clock"
    );
    if (!ok) return;
    const { data } = await api("/api/v1/setup/sync-clock", { method: "POST", body: JSON.stringify({ confirm: true }) });
    if (data.ok) { showToast("Robot UTC clock synchronized."); loadRobotInspection(); }
    else showToast(data.error || "Clock sync failed", true);
  });

  $("btn-preview-profile").addEventListener("click", async () => {
    const profile_name = $("sel-net-profile").value;
    const { data } = await api("/api/v1/setup/network-profiles/preview", {
      method: "POST",
      body: JSON.stringify({ profile_name, confirm: false }),
    });
    if (!data.ok) return showToast(data.error || "Preview failed", true);
    const previewText = `--- Laptop cyclonedds.xml ---\n${data.proposed_laptop_cyclonedds_xml}\n--- Robot cyclonedds.xml ---\n${data.proposed_robot_cyclonedds_xml}`;
    const ok = await confirmModal(
      `Switch Network Profile to '${profile_name}'?`,
      "Review the proposed CycloneDDS interface XML changes before applying:",
      previewText,
      "Apply Profile"
    );
    if (!ok) return;
    const res = await api("/api/v1/setup/network-profiles/apply", {
      method: "POST",
      body: JSON.stringify({ profile_name, confirm: true }),
    });
    if (res.data.applied) {
      $("inp-robot-ip").value = data.profile.robot.default_ip;
      showToast(`Switched to ${profile_name}. ${res.data.robot_note}`);
      refreshHealth();
    } else showToast(res.data.error || "Profile switch failed", true);
  });

  $("btn-ping-robot").addEventListener("click", async () => {
    const ip = $("inp-robot-ip").value.trim();
    const { data } = await api(`/api/v1/setup/ping/${encodeURIComponent(ip)}`);
    showToast(data.reachable ? `Ping OK: ${ip}` : `Ping FAILED: ${ip}`, !data.reachable);
  });

  $("btn-git-status").addEventListener("click", async () => {
    const { data } = await api("/api/v1/setup/git-sync");
    $("git-sync-info").textContent = data.ok
      ? `Branch: ${data.branch} @ ${data.head} | State: ${data.state} | Ahead: ${data.ahead}, Behind: ${data.behind} | Dirty files: ${(data.dirty_files || []).length}`
      : `Git status: ${data.state}`;
  });

  $("btn-git-pull").addEventListener("click", async () => {
    const { data } = await api("/api/v1/setup/git-sync/pull", { method: "POST" });
    $("git-sync-info").textContent = data.message || JSON.stringify(data);
    showToast(data.message || "Git sync complete", !data.synced);
  });

  function renderInstallJob(job) {
    if (!job) return;
    $("install-task-label").textContent = `${job.status.toUpperCase()} — ${job.current_task} (${job.progress_percent}%)`;
    $("install-progress-fill").style.width = `${job.progress_percent}%`;
    const con = $("install-console");
    con.innerHTML = (job.logs || [])
      .map((l) => `<div class="log-line-${l.level}">[${l.target}] ${l.message}</div>`)
      .join("");
    con.scrollTop = con.scrollHeight;
  }

  $("btn-run-install").addEventListener("click", async () => {
    const mode = $("sel-install-mode").value;
    const target = $("sel-install-target").value;
    const workspace_action = $("sel-ws-action").value;
    let confirm_clean = false;
    if (workspace_action === "clean") {
      confirm_clean = await confirmModal(
        "Confirm Option A — Clean Installation",
        "This will back up your existing <code>~/RDMS_Workspace</code> to <code>~/RDMS_Backups</code>, then delete and reinstall it cleanly. Official Studica workspaces are NEVER touched.",
        `Mode: ${mode}\nTarget: ${target}\nAction: CLEAN (backup first)`,
        "Backup & Clean Install",
        true
      );
      if (!confirm_clean) return;
    }
    const { data } = await api("/api/v1/setup/install", {
      method: "POST",
      body: JSON.stringify({ mode, target, workspace_action, confirm_clean, skip_apt: true }),
    });
    if (data.ok) {
      showToast(`Started ${mode} deployment (${target}). Streaming live logs...`);
      renderInstallJob(data.job);
    } else showToast(data.error || "Failed to start installation", true);
  });

  // --- Robot Clean & Fresh Installation Wizard Modal (Tab 1) ---
  const wizDlg = $("robot-fresh-dialog");
  $("btn-open-robot-wizard").addEventListener("click", () => {
    $("wiz-robot-ip").value = $("inp-robot-ip").value.trim() || "172.22.11.2";
    $("wiz-robot-user").value = $("inp-robot-user").value.trim() || "vmx";
    $("wiz-chk-confirm").checked = false;
    $("wiz-robot-status").innerHTML =
      `Target: <code>${$("wiz-robot-user").value}@${$("wiz-robot-ip").value}:/home/${$("wiz-robot-user").value}/RDMS_Workspace</code><br>` +
      `Official <code>/usr/local/lib/vmxpi</code> and <code>~/studica_ws</code> remain untouched.`;
    wizDlg.showModal();
  });
  $("wiz-btn-cancel").addEventListener("click", () => wizDlg.close("cancel"));
  $("wiz-btn-start").addEventListener("click", async () => {
    const action = $("wiz-action").value;
    const mode = $("wiz-mode").value;
    const confirmed = $("wiz-chk-confirm").checked;
    if (action === "clean" && !confirmed) {
      showToast("Please check the confirmation box before clearing and reinstalling the robot workspace.", true);
      return;
    }
    const host = $("wiz-robot-ip").value.trim();
    const username = $("wiz-robot-user").value.trim() || "vmx";
    $("inp-robot-ip").value = host;
    $("inp-robot-user").value = username;
    wizDlg.close("start");

    // 1. Verify SSH connection first
    const conn = await api("/api/v1/setup/connect", { method: "POST", body: JSON.stringify({ host, username }) });
    if (!conn.data?.connected) {
      showToast(`Robot SSH failed (${host}): ${conn.data?.error || "unreachable"}`, true);
      return;
    }
    // 2. Optional clock sync
    if ($("wiz-chk-clock").checked) {
      await api("/api/v1/setup/sync-clock", { method: "POST", body: JSON.stringify({ confirm: true }) });
    }
    // 3. Launch robot clean/fresh installation job
    const inst = await api("/api/v1/setup/install", {
      method: "POST",
      body: JSON.stringify({ mode, target: "robot", workspace_action: action, confirm_clean: confirmed, skip_apt: true }),
    });
    if (inst.data?.ok) {
      showToast(`Robot ${action.toUpperCase()} installation started (${mode}). Watching live [ROBOT] logs...`);
      renderInstallJob(inst.data.job);
      if ($("wiz-chk-configs").checked) {
        setTimeout(() => api("/api/v1/config/generate-ros?push_to_robot=true", { method: "POST" }).catch(() => {}), 8000);
      }
    } else {
      showToast(inst.data?.error || "Failed to launch robot installation", true);
    }
  });

  $("btn-verify-install").addEventListener("click", async () => {
    await loadSetupTab();
    await loadRobotInspection();
    showToast("Installation & workspace verification refreshed.");
  });

  $("btn-gen-push-configs").addEventListener("click", async () => {
    const ok = await confirmModal(
      "Generate & Push ROS 2 Configs?",
      "Generates <code>studica_params.yaml</code>, <code>ydlidar_params.yaml</code>, <code>slam_toolbox.yaml</code>, <code>nav2_params.yaml</code>, and <code>robot.urdf</code> from your Mechanical & Sensor YAMLs, and pushes them to the robot if connected.",
      null,
      "Generate & Push"
    );
    if (!ok) return;
    const { data } = await api("/api/v1/config/generate-ros?push_to_robot=true", { method: "POST" });
    if (data.ok) showToast(`ROS 2 configs generated (${data.pushed_to_robot ? "pushed to robot" : "saved locally"}).`);
    else showToast(data.error || "Config generation failed", true);
  });

  // ==================== TAB 2: ROBOT STATUS ====================
  async function loadRobotStatus() {
    const { data } = await api("/api/v1/status/live");
    const m = data.metrics || {};
    const t = data.ros2_telemetry || {};
    $("st-cpu").textContent = m.ssh_reachable ? `${m.cpu_percent_est}% (load ${m.cpu_load_1m})` : "Offline";
    $("st-ram").textContent = m.ssh_reachable ? `${m.ram_used_percent}% / ${m.ram_total_gb} GB` : "Offline";
    $("st-temp").textContent = m.temp_c != null ? `${m.temp_c} °C` : "—";
    $("st-disk").textContent = m.disk_free_gb != null ? `${m.disk_free_gb} / ${m.disk_total_gb} GB` : "—";
    const b = t.battery || {};
    $("st-batt").textContent = b.voltage != null ? `${b.voltage} V (${b.percentage ?? "?"}%)` : "No /battery_state";
    const o = t.odom || {};
    $("st-odom").textContent = o.updated_at ? `${o.x}, ${o.y} m (${o.yaw_deg}°)` : "No /odom";
    const im = t.imu || {};
    $("st-imu").textContent = im.yaw_deg != null ? `${im.yaw_deg}°` : "No /imu";
    const li = t.lidar || {};
    $("st-lidar").textContent = li.min_range != null ? `${li.min_range} m (${li.points_count} pts)` : "No /scan";
  }

  $("btn-st-refresh").addEventListener("click", async () => {
    await loadRobotStatus();
    $("status-output").textContent = "Live status refreshed at " + new Date().toLocaleTimeString();
  });
  $("btn-st-nodes").addEventListener("click", async () => {
    const { data } = await api("/api/v1/diagnostics/ros2");
    $("status-output").textContent = "Running ROS 2 Nodes:\n" + ((data.graph?.nodes || []).join("\n") || "(none detected)");
  });
  $("btn-st-ros").addEventListener("click", async () => {
    const { data } = await api("/api/v1/diagnostics/ros2");
    $("status-output").textContent = JSON.stringify({ packages: data.packages, ros2_running: data.telemetry?.ros2_running }, null, 2);
  });
  $("btn-st-topics").addEventListener("click", async () => {
    const { data } = await api("/api/v1/diagnostics/ros2");
    $("status-output").textContent = "ROS 2 Topics:\n" + ((data.graph?.topics || []).join("\n") || "(none detected)");
  });
  $("btn-st-services").addEventListener("click", async () => {
    const { data } = await api("/api/v1/diagnostics/ros2");
    $("status-output").textContent = "ROS 2 Services:\n" + ((data.graph?.services || []).join("\n") || "(none detected)");
  });
  $("btn-st-logs").addEventListener("click", async () => {
    const { data } = await api("/api/v1/diagnostics/logs?limit=60");
    $("status-output").textContent = (data.logs || []).map((l) => `[${l.timestamp}] [${l.target}] [${l.level}] ${l.message}`).join("\n") || "(no logs yet)";
  });

  // Robot stack control buttons (shared across Tabs 2, 7, 8)
  document.querySelectorAll("[data-robot-ctl]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const action = btn.dataset.robotCtl;
      const { data } = await api("/api/v1/robot/control", { method: "POST", body: JSON.stringify({ action }) });
      if (data.ok) showToast(`Robot action '${action}' executed.`);
      else showToast(data.error || data.stderr || `Action '${action}' failed`, true);
      if ($("status-output")) $("status-output").textContent = `[ROBOT] ${action}:\n${data.stdout || data.stderr || data.error}`;
    });
  });

  // ==================== TAB 3: MOTOR & MECHANICAL ====================
  const unitFactor = () => {
    const u = $("sel-mech-unit").value;
    return u === "mm" ? 1000 : (u === "cm" ? 100 : 1);
  };

  function populateMechanicalForm() {
    const m = state.mechanical;
    if (!m) return;
    const f = unitFactor();
    document.querySelectorAll(".u-lbl").forEach((el) => { el.textContent = $("sel-mech-unit").value; });
    const dt = m.drive_type || "2wd_diff";
    $("sel-drive-type").value = dt;
    const g = (m.drive_geometry || {})[dt] || {};

    $("fld-track").hidden = dt === "3wd_omni";
    $("fld-wheelbase").hidden = dt === "2wd_diff" || dt === "3wd_omni";
    $("fld-omni-r").hidden = dt !== "3wd_omni";

    $("inp-wheel-dia").value = ((m.drivetrain?.wheel_diameter_m || 0.1) * f).toFixed(3).replace(/\.?0+$/, "");
    $("inp-track-w").value = ((g.track_width_m || 0.235) * f).toFixed(3).replace(/\.?0+$/, "");
    $("inp-wheelbase").value = ((g.wheelbase_m || 0.24) * f).toFixed(3).replace(/\.?0+$/, "");
    $("inp-omni-r").value = ((g.wheel_radius_from_center_m || 0.16) * f).toFixed(3).replace(/\.?0+$/, "");
    $("inp-chassis-l").value = ((m.chassis?.length_m || 0.36) * f).toFixed(3).replace(/\.?0+$/, "");
    $("inp-chassis-w").value = ((m.chassis?.width_m || 0.28) * f).toFixed(3).replace(/\.?0+$/, "");
    $("inp-chassis-h").value = ((m.chassis?.height_m || 0.24) * f).toFixed(3).replace(/\.?0+$/, "");
    $("inp-gear-ratio").value = m.drivetrain?.internal_gearbox_ratio ?? 60;
    $("inp-dist-tick").value = m.drivetrain?.encoder?.dist_per_tick_m ?? 0.0006830601;
    $("inp-chain-l").value = ((m.drivetrain?.chain_length_m || 0) * f).toFixed(3).replace(/\.?0+$/, "");

    window.RDMSViz.drawMechanicalTopView($("canvas-mech-2d"), m);
  }

  function syncFormToMechanical() {
    if (!state.mechanical) return;
    const m = state.mechanical;
    const f = unitFactor();
    m.display_unit = $("sel-mech-unit").value;
    m.drive_type = $("sel-drive-type").value;
    const g = m.drive_geometry[m.drive_type];

    const wd = Number($("inp-wheel-dia").value) / f;
    if (wd > 0) {
      m.drivetrain.wheel_diameter_m = wd;
      m.drivetrain.wheel_radius_m = wd / 2;
      m.chassis.base_footprint_z_offset_m = -(wd / 2);
    }
    m.chassis.length_m = Number($("inp-chassis-l").value) / f;
    m.chassis.width_m = Number($("inp-chassis-w").value) / f;
    m.chassis.height_m = Number($("inp-chassis-h").value) / f;
    m.drivetrain.internal_gearbox_ratio = Number($("inp-gear-ratio").value) || 60;
    m.drivetrain.encoder.dist_per_tick_m = Number($("inp-dist-tick").value) || 0.0006830601;
    m.drivetrain.chain_length_m = Number($("inp-chain-l").value) / f;

    if (m.drive_type !== "3wd_omni") {
      const tw = Number($("inp-track-w").value) / f;
      g.track_width_m = tw;
      if (m.drive_type === "2wd_diff") {
        g.wheels.left.y_m = tw / 2;
        g.wheels.right.y_m = -tw / 2;
      } else {
        const wb = Number($("inp-wheelbase").value) / f;
        g.wheelbase_m = wb;
        g.wheels.front_left.x_m = wb / 2; g.wheels.front_left.y_m = tw / 2;
        g.wheels.front_right.x_m = wb / 2; g.wheels.front_right.y_m = -tw / 2;
        g.wheels.rear_left.x_m = -wb / 2; g.wheels.rear_left.y_m = tw / 2;
        g.wheels.rear_right.x_m = -wb / 2; g.wheels.rear_right.y_m = -tw / 2;
      }
    } else {
      g.wheel_radius_from_center_m = Number($("inp-omni-r").value) / f;
    }
    window.RDMSViz.drawMechanicalTopView($("canvas-mech-2d"), m);
  }

  async function loadMechanicalConfig() {
    const { data } = await api("/api/v1/mechanical");
    if (data?.config_type === "mechanical_geometry") {
      state.mechanical = data;
      $("sel-mech-unit").value = data.display_unit || "mm";
      populateMechanicalForm();
    }
    renderMotorTable({});
  }

  $("sel-mech-unit").addEventListener("change", populateMechanicalForm);
  $("sel-drive-type").addEventListener("change", () => {
    if (state.mechanical) state.mechanical.drive_type = $("sel-drive-type").value;
    populateMechanicalForm();
  });
  ["inp-wheel-dia","inp-track-w","inp-wheelbase","inp-omni-r","inp-chassis-l","inp-chassis-w","inp-chassis-h","inp-gear-ratio","inp-dist-tick","inp-chain-l"].forEach((id) => {
    $(id).addEventListener("input", syncFormToMechanical);
  });

  $("btn-save-mech").addEventListener("click", async () => {
    syncFormToMechanical();
    const { ok, data } = await api("/api/v1/mechanical", { method: "PUT", body: JSON.stringify(state.mechanical) });
    if (ok) showToast(`Mechanical configuration validated & saved to ${data.saved_to}`);
    else showToast(data.error || "Validation failed", true);
  });

  $("rng-motor-speed").addEventListener("input", () => {
    $("lbl-motor-speed").textContent = Number($("rng-motor-speed").value).toFixed(2);
  });

  async function runMotorTest(sign) {
    const ch = Number($("sel-motor-ch").value);
    const speed = Number($("rng-motor-speed").value) * sign;
    const dur = Number($("inp-motor-dur").value);
    const ok = await confirmModal(
      `Confirm Bench Motor Test (Titan M${ch})`,
      `Are the robot wheels <strong>elevated safely off the ground</strong>? This will command Titan M${ch} at duty <code>${speed.toFixed(2)}</code> for <code>${dur}s</code> then automatically stop.`,
      null,
      "Wheels Elevated — Run Pulse",
      true
    );
    if (!ok) return;
    const { data } = await api("/api/v1/motors/test", {
      method: "POST",
      body: JSON.stringify({ channel: ch, speed, duration_sec: dur, confirm_wheels_elevated: true }),
    });
    if (data.ok) showToast(`Motor M${ch} test pulse sent (${speed.toFixed(2)} for ${dur}s).`);
    else showToast(data.error || "Motor test blocked", true);
  }
  $("btn-motor-fwd").addEventListener("click", () => runMotorTest(1));
  $("btn-motor-rev").addEventListener("click", () => runMotorTest(-1));
  const stopMotors = async () => {
    const { data } = await api("/api/v1/motors/stop", { method: "POST" });
    showToast(data.message || data.error || "Stop sent", !data.ok);
  };
  $("btn-motor-stop").addEventListener("click", stopMotors);
  $("btn-motor-stop-all").addEventListener("click", stopMotors);

  function renderMotorTable(motors) {
    const roles = ["Left Drive (Installed)", "Right Drive (Installed)", "Aux (Pending HW)", "Aux (Pending HW)"];
    const tbody = $("motor-telemetry-body");
    if (!tbody) return;
    tbody.innerHTML = [0, 1, 2, 3]
      .map((i) => {
        const m = motors[`m_${i}`] || {};
        const inst = i < 2;
        return `<tr>
          <td><strong>M${i}</strong></td>
          <td>${roles[i]}</td>
          <td>${m.encoder != null ? m.encoder : "—"}</td>
          <td>${m.rpm != null ? m.rpm : "—"}</td>
          <td><span class="badge ${inst ? "ok" : "pending"}">${inst ? "Wired" : "Pending HW"}</span></td>
        </tr>`;
      })
      .join("");
  }

  // ==================== TAB 4: RC CONTROLLER ====================
  async function loadControllerState() {
    const { data } = await api("/api/v1/controller/state");
    state.controller = data;
    renderController(data);
  }

  function renderController(c) {
    if (!c) return;
    const al = $("ctrl-status-alert");
    if (c.connected) {
      al.className = "alert ok";
      al.textContent = `Connected: ${c.device_name} (${c.device_path}) • Teleop: ${c.teleop_enabled ? "ENABLED (Hold Dead-Man)" : "DISABLED (Safe)"}`;
    } else {
      al.className = c.permission_warning ? "alert warn" : "alert info";
      al.textContent = c.permission_warning || c.last_disconnect_event || "No USB/Wireless controller connected. Plug in a controller and click Rescan.";
    }
    const btn = $("btn-toggle-teleop");
    btn.textContent = c.teleop_enabled ? "Disable Teleoperation" : "Enable Teleoperation";
    btn.className = c.teleop_enabled ? "btn btn-danger" : "btn btn-warn";
    $("ctrl-vx").textContent = `${Number(c.last_cmd_vel?.vx || 0).toFixed(2)} m/s`;
    $("ctrl-vy").textContent = `${Number(c.last_cmd_vel?.vy || 0).toFixed(2)} m/s`;
    $("ctrl-wz").textContent = `${Number(c.last_cmd_vel?.wz || 0).toFixed(2)} r/s`;
    window.RDMSViz.renderGamepadSVG($("ctrl-svg-wrap"), c);
    $("ctrl-live-raw").textContent = `Axes: ${JSON.stringify(c.axes || {})}\nButtons: ${JSON.stringify(c.buttons || {})}`;
  }

  $("btn-scan-ctrl").addEventListener("click", async () => {
    const { data } = await api("/api/v1/controller/scan", { method: "POST" });
    renderController(data.state);
    showToast(`Controller scan complete (${(data.devices || []).length} device(s)).`);
  });

  $("btn-toggle-teleop").addEventListener("click", async () => {
    const enable = !state.controller?.teleop_enabled;
    const { data } = await api("/api/v1/controller/teleop", { method: "POST", body: JSON.stringify({ enabled: enable }) });
    if (data.ok) { showToast(`Teleoperation ${enable ? "ENABLED" : "DISABLED"}.`); loadControllerState(); }
    else showToast(data.error || "Cannot toggle teleop", true);
  });

  $("btn-save-ctrl").addEventListener("click", async () => {
    const cfg = state.controller?.config || { schema_version: "1.0", config_type: "controller_profiles", active_profile: "default_usb_gamepad", safety: { require_deadman: true, stop_on_disconnect: true, teleop_enabled_on_connect: false }, profiles: { default_usb_gamepad: { axes: { linear_x: {}, linear_y: { index: -1 }, angular_z: {} }, buttons: {}, speeds: {} } } };
    const p = cfg.profiles[cfg.active_profile];
    p.deadzone = Number($("inp-ctrl-dz").value);
    p.speeds.normal_linear_mps = Number($("inp-ctrl-vnorm").value);
    p.speeds.turbo_linear_mps = Number($("inp-ctrl-vturb").value);
    p.speeds.normal_angular_radps = Number($("inp-ctrl-wnorm").value);
    p.axes.linear_x.index = Number($("inp-ax-x").value);
    p.axes.angular_z.index = Number($("inp-ax-z").value);
    p.buttons.deadman = Number($("inp-btn-dm").value);
    p.buttons.software_estop = Number($("inp-btn-es").value);
    const { data } = await api("/api/v1/controller/profile", { method: "PUT", body: JSON.stringify(cfg) });
    if (data.ok) showToast(`Controller profile saved to ${data.saved_to}`);
  });

  // ==================== TAB 5: GPIO & ACTUATORS ====================
  async function loadGpioConfig() {
    const { data } = await api("/api/v1/gpio/config");
    const cfg = data.config || {};
    const live = data.live_dio || {};

    $("gpio-outputs-body").innerHTML = Object.entries(cfg.digital_outputs || {})
      .map(([k, v]) => {
        const cur = live[k];
        return `<tr>
          <td><strong>${k}</strong></td>
          <td>${v.vmx_channel != null ? `Ch ${v.vmx_channel} (${v.bank || ""})` : "—"}</td>
          <td><span class="badge ${v.installed ? (cur ? "ok" : "warn") : "pending"}">${v.installed ? (cur == null ? "No live topic" : (cur ? "ON" : "OFF")) : "Pending HW"}</span></td>
          <td>${v.installed ? `<button type="button" class="btn" data-dio-out="${k}" data-dio-val="${cur ? "false" : "true"}">${cur ? "Turn OFF" : "Turn ON"}</button>` : "—"}</td>
        </tr>`;
      })
      .join("");

    $("gpio-outputs-body").querySelectorAll("[data-dio-out]").forEach((b) => {
      b.addEventListener("click", async () => {
        const { data: res } = await api("/api/v1/gpio/output", {
          method: "POST",
          body: JSON.stringify({ name: b.dataset.dioOut, value: b.dataset.dioVal === "true" }),
        });
        showToast(res.ok ? `Sent ${b.dataset.dioOut}=${b.dataset.dioVal}` : (res.error || "Failed"), !res.ok);
        loadGpioConfig();
      });
    });

    $("gpio-inputs-body").innerHTML = Object.entries(cfg.digital_inputs || {})
      .map(([k, v]) => {
        let reading = "Pending HW";
        if (v.installed) {
          if (k === "estop") reading = live.estop_signal_normal === false ? "TRIGGERED (Ch 8 LOW)" : (live.estop_signal_normal === true ? "NORMAL (HIGH)" : "Signal-only • Standby");
          else if (k === "push_button") reading = live.push_button_pressed ? "PRESSED" : (live.push_button_pressed === false ? "RELEASED" : "Standby");
        }
        return `<tr>
          <td><strong>${k}</strong></td>
          <td>${v.vmx_channel != null ? `Ch ${v.vmx_channel} (${v.bank || ""})` : (v.bus || "—")}</td>
          <td><span class="badge ${v.installed ? "ok" : "pending"}">${v.installed ? "Wired" : "Pending HW"}</span></td>
          <td>${reading}</td>
        </tr>`;
      })
      .join("");

    $("gpio-actuators-body").innerHTML = `
      <tr><td><strong>DC Drive Motors (M0, M1)</strong></td><td>Titan CAN ID 42</td><td><span class="badge ok">Installed (2WD)</span></td></tr>
      <tr><td><strong>Aux DC Motors (M2, M3)</strong></td><td>Titan CAN ID 42</td><td><span class="badge pending">Pending HW</span></td></tr>
      <tr><td><strong>Servos</strong></td><td>VMX PWM (studica_control)</td><td><span class="badge pending">Pending HW</span></td></tr>
      <tr><td><strong>Elevator</strong></td><td>Titan / Limit Switches</td><td><span class="badge pending">Pending HW</span></td></tr>
      <tr><td><strong>Gripper</strong></td><td>VMX Servo</td><td><span class="badge pending">Pending HW</span></td></tr>
      <tr><td><strong>Light Tower</strong></td><td>studica_control LightTower</td><td><span class="badge pending">Pending HW</span></td></tr>`;
  }

  // ==================== TAB 6: SENSORS & SENSOR POSITIONING ====================
  async function loadSensorsTab() {
    if (!state.mechanical) {
      const mRes = await api("/api/v1/mechanical");
      if (mRes.ok) state.mechanical = mRes.data;
    }
    const { data } = await api("/api/v1/sensors");
    state.sensors = data.config;
    const usbStr = (data.detected_usb_devices || []).join(" ").toLowerCase();

    $("sensors-table-body").innerHTML = Object.entries(state.sensors?.sensors || {})
      .map(([k, s]) => {
        const topics = Object.values(s.topics || {}).join(", ");
        let usbOk = s.category === "imu";
        if (s.usb_match?.vendor_id && usbStr.includes(s.usb_match.vendor_id.toLowerCase())) usbOk = true;
        return `<tr>
          <td><strong>${s.name}</strong></td>
          <td><code>${s.driver_package}</code> / ${s.ros_node}</td>
          <td><code>${s.frame_id}</code></td>
          <td><code>${topics}</code></td>
          <td><span class="badge ${usbOk ? "ok" : "warn"}">${usbOk ? "Detected / Ready" : "Configured (Inspect Robot)"}</span></td>
        </tr>`;
      })
      .join("");

    if (!state.sensor3d) state.sensor3d = new window.RDMSViz.Sensor3DViewer($("canvas-sensor-3d"));
    state.sensor3d.mech = state.mechanical;
    state.sensor3d.sensors = state.sensors;
    populateSensorExtrinsics();
  }

  function populateSensorExtrinsics() {
    const key = $("sel-sensor-key").value;
    const s = state.sensors?.sensors?.[key];
    if (!s) return;
    const e = s.extrinsics;
    $("inp-s-x").value = e.x_m;
    $("inp-s-y").value = e.y_m;
    $("inp-s-z").value = e.z_m;
    $("inp-s-r").value = e.roll_deg;
    $("inp-s-p").value = e.pitch_deg;
    $("inp-s-yaw").value = e.yaw_deg;
    if (state.sensor3d) {
      state.sensor3d.selectedKey = key;
      state.sensor3d.render();
    }
  }

  $("sel-sensor-key").addEventListener("change", populateSensorExtrinsics);
  ["inp-s-x","inp-s-y","inp-s-z","inp-s-r","inp-s-p","inp-s-yaw"].forEach((id) => {
    $(id).addEventListener("input", () => {
      const key = $("sel-sensor-key").value;
      const s = state.sensors?.sensors?.[key];
      if (!s) return;
      s.extrinsics.x_m = Number($("inp-s-x").value) || 0;
      s.extrinsics.y_m = Number($("inp-s-y").value) || 0;
      s.extrinsics.z_m = Number($("inp-s-z").value) || 0;
      s.extrinsics.roll_deg = Number($("inp-s-r").value) || 0;
      s.extrinsics.pitch_deg = Number($("inp-s-p").value) || 0;
      s.extrinsics.yaw_deg = Number($("inp-s-yaw").value) || 0;
      if (state.sensor3d) state.sensor3d.render();
    });
  });

  $("btn-save-sensors").addEventListener("click", async () => {
    const { ok, data } = await api("/api/v1/sensors", { method: "PUT", body: JSON.stringify(state.sensors) });
    if (ok) showToast(`Sensor extrinsics saved to ${data.saved_to}`);
    else showToast(data.error || "Validation error", true);
  });
  $("btn-refresh-sensors").addEventListener("click", loadSensorsTab);

  // ==================== TAB 7: SLAM, MAPPING & NAVIGATION ====================
  async function loadSlamTab() {
    const { data } = await api("/api/v1/slam/overview");
    state.slam = data;
    $("slam-readiness").innerHTML = `
      <div>Installed SLAM Packages: <code>${(data.packages?.slam_packages || []).join(", ") || "None (offline mode)"}</code></div>
      <div>LiDAR (/scan): <span class="badge ${data.lidar_available ? "ok" : "warn"}">${data.lidar_available ? "Active" : "Standby"}</span> &nbsp; Odometry (/odom): <span class="badge ${data.odom_available ? "ok" : "warn"}">${data.odom_available ? "Active" : "Standby"}</span></div>
      <div>VSLAM Mutual Exclusion: <span class="badge ${data.vslam_active_conflict ? "danger" : "ok"}">${data.vslam_active_conflict ? "CONFLICT (Stop VSLAM first)" : "Clear"}</span></div>`;
    $("nav-pose-xy").textContent = `${data.odom?.x ?? 0}, ${data.odom?.y ?? 0} m`;
    $("nav-pose-yaw").textContent = `${data.odom?.yaw_deg ?? 0}°`;
    $("saved-maps-body").innerHTML = (data.saved_maps || []).length
      ? data.saved_maps.map((m) => `<tr><td><strong>${m.name}</strong></td><td>${m.size_kb} KB</td><td>${m.modified_utc.slice(0, 16)}</td></tr>`).join("")
      : `<tr><td colspan="3" class="muted">No saved maps in ~/RDMS_Workspace/maps yet.</td></tr>`;
    window.RDMSViz.drawSlamMapCanvas($("canvas-slam-map"), data, state.goal);
  }

  $("canvas-slam-map").addEventListener("click", (e) => {
    const rect = e.target.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (e.target.width / rect.width);
    const py = (e.clientY - rect.top) * (e.target.height / rect.height);
    const gx = Number(((px - e.target.width / 2) / 48).toFixed(2));
    const gy = Number(((e.target.height / 2 - py) / 48).toFixed(2));
    state.goal = { x: gx, y: gy, yaw_deg: Number($("inp-goal-yaw").value) || 0 };
    $("inp-goal-x").value = gx;
    $("inp-goal-y").value = gy;
    window.RDMSViz.drawSlamMapCanvas($("canvas-slam-map"), state.slam, state.goal);
  });

  $("btn-save-map").addEventListener("click", async () => {
    const name = $("inp-map-name").value.trim() || "arena_map";
    const { data } = await api("/api/v1/slam/maps/save", { method: "POST", body: JSON.stringify({ name }) });
    showToast(data.ok ? `Map saved: ${data.map_name}` : (data.error || data.output || "Map saver requires active /map topic"), !data.ok);
    loadSlamTab();
  });

  $("btn-send-goal").addEventListener("click", async () => {
    const x = Number($("inp-goal-x").value), y = Number($("inp-goal-y").value), yaw_deg = Number($("inp-goal-yaw").value);
    const ok = await confirmModal(
      "Confirm Autonomous Navigation Goal",
      `Confirm the arena path is clear before sending the robot to <code>(x=${x}m, y=${y}m, yaw=${yaw_deg}°)</code>.`,
      null,
      "Confirm & Navigate",
      true
    );
    if (!ok) return;
    const { data } = await api("/api/v1/slam/nav/goal", { method: "POST", body: JSON.stringify({ x, y, yaw_deg, confirmed: true }) });
    showToast(data.ok ? `Navigation goal sent (${x}, ${y}).` : (data.error || "Goal rejected"), !data.ok);
  });

  // ==================== TAB 8: VSLAM ====================
  async function loadVslamTab() {
    const { data } = await api("/api/v1/vslam/overview");
    $("vslam-cam-model").textContent = data.camera_model || "Orbbec Gemini E";
    $("vslam-cam-frame").textContent = data.sensor_config?.frame_id || "camera_link";
    $("vslam-rtab-pkgs").textContent = (data.vslam_packages || []).join(", ") || "None on this host";
    $("vslam-tracking").textContent = data.vslam_running ? "RUNNING (Laptop Offload)" : "STOPPED";
    $("badge-vslam-cam").className = `badge ${data.camera_detected ? "ok" : "warn"}`;
    $("badge-vslam-cam").textContent = data.camera_detected ? "Orbbec Gemini E Detected" : "Inspect Robot to Verify USB";
  }

  $("btn-vslam-start").addEventListener("click", async () => {
    const { data } = await api("/api/v1/vslam/start", { method: "POST" });
    showToast(data.message || data.error, !data.ok);
    loadVslamTab();
  });
  $("btn-vslam-stop").addEventListener("click", async () => {
    const { data } = await api("/api/v1/vslam/stop", { method: "POST" });
    showToast(data.message || "Stopped VSLAM");
    loadVslamTab();
  });

  // ==================== TAB 9: DIAGNOSTICS & ROS 2 ====================
  async function loadDiagnosticsTab() {
    const { data } = await api("/api/v1/diagnostics/ros2");
    const g = data.graph || {};
    $("cnt-nodes").textContent = (g.nodes || []).length;
    $("cnt-topics").textContent = (g.topics || []).length;
    $("cnt-services").textContent = (g.services || []).length + (g.actions || []).length;
    $("diag-nodes").textContent = (g.nodes || []).join("\n") || "(no active ROS 2 nodes)";
    $("diag-topics").textContent = (g.topics || []).join("\n") || "(no active ROS 2 topics)";
    $("diag-services").textContent = `--- Services ---\n${(g.services || []).join("\n") || "(none)"}\n\n--- Actions ---\n${(g.actions || []).join("\n") || "(none)"}`;

    const logRes = await api("/api/v1/diagnostics/logs?limit=120");
    $("diag-logs").textContent = (logRes.data.logs || [])
      .map((l) => `[${l.timestamp}] [${l.target}] [${l.level}] [${l.component}] ${l.message}`)
      .join("\n") || "(no audit logs yet)";
  }
  $("btn-diag-refresh").addEventListener("click", loadDiagnosticsTab);
  $("btn-diag-logs").addEventListener("click", loadDiagnosticsTab);

  // ==================== WEBSOCKET LIVE STREAM ====================
  function connectWebSocket() {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${location.host}/ws/stream`);
    state.ws = ws;
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === "heartbeat") {
          updateSafetyBar(msg.health);
          if (msg.telemetry?.motors && state.activeTab === "motor") renderMotorTable(msg.telemetry.motors);
          if (msg.gamepad && state.activeTab === "controller") renderController({ ...state.controller, ...msg.gamepad });
          if (msg.install?.current_job && state.activeTab === "setup") renderInstallJob(msg.install.current_job);
          if (msg.telemetry && state.activeTab === "slam") {
            state.slam = { ...state.slam, odom: msg.telemetry.odom, lidar: msg.telemetry.lidar, map: msg.telemetry.map };
            window.RDMSViz.drawSlamMapCanvas($("canvas-slam-map"), state.slam, state.goal);
          }
        } else if (msg.type === "install_log") {
          const con = $("install-console");
          if (con && msg.entry) {
            const div = document.createElement("div");
            div.className = `log-line-${msg.entry.level}`;
            div.textContent = `[${msg.entry.target}] ${msg.entry.message}`;
            con.appendChild(div);
            con.scrollTop = con.scrollHeight;
            $("install-progress-fill").style.width = `${msg.progress || 0}%`;
            $("install-task-label").textContent = msg.current_task || "Running...";
          }
        }
      } catch (_) {}
    };
    ws.onclose = () => setTimeout(connectWebSocket, 2500);
  }

  // Initial load + deep-link support for VS Code extension (?tab=<id>&wizard=fresh)
  refreshHealth();
  loadSetupTab();
  connectWebSocket();
  try {
    const params = new URLSearchParams(window.location.search);
    const reqTab = params.get("tab");
    if (reqTab) {
      const btn = document.querySelector(`.tab-btn[data-tab="${reqTab}"]`);
      if (btn) btn.click();
    }
    if (params.get("wizard") === "fresh") {
      setTimeout(() => {
        const wBtn = $("btn-open-robot-fresh-wizard");
        if (wBtn) wBtn.click();
      }, 300);
    }
  } catch (_) {}
})();
