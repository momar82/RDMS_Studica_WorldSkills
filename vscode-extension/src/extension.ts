/**
 * RDMS Studica WorldSkills AMR — VS Code Extension Entry Point (v1.6.0).
 *
 * Provides:
 * - Activity Bar sidebar (Live Telemetry, Quick Actions, YAML Configs, Maps & Python Examples)
 * - Embedded full 9-Tab Dashboard Webview Panel (reusing local FastAPI backend)
 * - Persistent Status Bar telemetry + clickable Software-Interlocked E-STOP
 * - One-click Python mission script generator & runner using ~/RDMS_Workspace/bin/rdms-python
 */
import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { RDMSBackendClient } from './backendClient';
import { DashboardPanel } from './dashboardPanel';
import {
    ActionsTreeProvider,
    ConfigsTreeProvider,
    MapsAndExamplesTreeProvider,
    StatusTreeProvider,
} from './treeProviders';

let pollTimer: NodeJS.Timeout | undefined;

export function activate(context: vscode.ExtensionContext): void {
    const client = new RDMSBackendClient();

    const statusProvider = new StatusTreeProvider(client);
    const actionsProvider = new ActionsTreeProvider();
    const configsProvider = new ConfigsTreeProvider(client);
    const mapsProvider = new MapsAndExamplesTreeProvider(client);

    context.subscriptions.push(
        vscode.window.registerTreeDataProvider('rdms.statusView', statusProvider),
        vscode.window.registerTreeDataProvider('rdms.actionsView', actionsProvider),
        vscode.window.registerTreeDataProvider('rdms.configsView', configsProvider),
        vscode.window.registerTreeDataProvider('rdms.mapsView', mapsProvider)
    );

    // Persistent Status Bar items
    const statusBarRobot = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarRobot.command = 'rdms.openDashboard';
    statusBarRobot.tooltip = 'Open RDMS Studica AMR 9-Tab Dashboard';
    statusBarRobot.text = '$(radio-tower) RDMS: Initializing...';
    statusBarRobot.show();

    const statusBarEstop = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 99);
    statusBarEstop.command = 'rdms.estop';
    statusBarEstop.tooltip = 'Engage Software-Interlocked E-Stop (stops cmd_vel & disables Titan)';
    statusBarEstop.text = '$(stop-circle) RDMS E-STOP';
    statusBarEstop.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
    statusBarEstop.show();

    context.subscriptions.push(statusBarRobot, statusBarEstop);

    const refreshTelemetry = async (): Promise<void> => {
        const health = await client.getHealth();
        let live: any = null;
        if (health.ok) {
            try {
                live = await client.request('GET', '/api/v1/status/live', undefined, 3000);
            } catch {
                live = null;
            }
        }
        statusProvider.update(health, live);

        if (!health.ok) {
            statusBarRobot.text = '$(radio-tower) RDMS: Backend Offline';
            statusBarRobot.backgroundColor = undefined;
        } else {
            const batV = live?.ros2_telemetry?.battery?.voltage;
            const batStr = batV != null ? ` | ${batV}V` : '';
            const connStr = health.robot_connected ? health.robot_host : 'Offline';
            statusBarRobot.text = `$(radio-tower) RDMS: ${connStr}${batStr}`;
            if (health.estop_latched) {
                statusBarEstop.text = '$(error) E-STOP ACTIVE';
            } else {
                statusBarEstop.text = '$(stop-circle) RDMS E-STOP';
            }
        }
    };

    // Commands
    context.subscriptions.push(
        vscode.commands.registerCommand('rdms.openDashboard', async () => {
            await DashboardPanel.createOrShow(context.extensionUri, client);
            await refreshTelemetry();
        }),

        vscode.commands.registerCommand('rdms.openFreshWizard', async () => {
            await DashboardPanel.createOrShow(context.extensionUri, client, 'tab=setup&wizard=fresh');
            await refreshTelemetry();
        }),

        vscode.commands.registerCommand('rdms.refreshAll', async () => {
            configsProvider.refresh();
            mapsProvider.refresh();
            await refreshTelemetry();
        }),

        vscode.commands.registerCommand('rdms.startBackend', async () => {
            const ok = await vscode.window.withProgress(
                { location: vscode.ProgressLocation.Notification, title: 'Starting RDMS Dashboard backend...' },
                () => client.ensureBackendRunning()
            );
            if (ok) {
                vscode.window.showInformationMessage('RDMS Dashboard backend is running on ' + client.getBackendUrl());
                await refreshTelemetry();
            } else {
                vscode.window.showErrorMessage(
                    'Failed to start RDMS backend. Verify ~/RDMS_Workspace/bin/launch_rdms_dashboard.sh exists.'
                );
            }
        }),

        vscode.commands.registerCommand('rdms.connectRobot', async () => {
            await client.ensureBackendRunning();
            const host = await vscode.window.showInputBox({
                prompt: 'Enter Studica VMX Robot IP (Dev Ethernet: 172.22.11.2, Hotspot: 10.12.34.2)',
                value: '172.22.11.2',
            });
            if (!host) {
                return;
            }
            try {
                const res = await client.request('POST', '/api/v1/setup/robot/connect', {
                    host: host.trim(),
                    username: 'vmx',
                    port: 22,
                });
                if (res.ok) {
                    vscode.window.showInformationMessage(`Connected to Studica Robot at ${host.trim()}.`);
                } else {
                    vscode.window.showWarningMessage(`Robot connection failed: ${res.error || 'SSH unreachable'}`);
                }
            } catch (err: any) {
                vscode.window.showErrorMessage(`Connection error: ${err?.message || err}`);
            }
            await refreshTelemetry();
        }),

        vscode.commands.registerCommand('rdms.estop', async () => {
            try {
                await client.ensureBackendRunning();
                const res = await client.request('POST', '/api/v1/estop/engage');
                vscode.window.showWarningMessage(
                    `RDMS Software-Interlocked E-STOP ENGAGED. ${res.safety_notice || ''}`
                );
            } catch (err: any) {
                vscode.window.showErrorMessage(`E-Stop command error: ${err?.message || err}`);
            }
            await refreshTelemetry();
        }),

        vscode.commands.registerCommand('rdms.resetEstop', async () => {
            try {
                const res = await client.request('POST', '/api/v1/estop/reset');
                if (res.ok) {
                    vscode.window.showInformationMessage('RDMS E-Stop latch reset.');
                } else {
                    vscode.window.showWarningMessage(`Cannot reset E-Stop: ${res.error || 'Unknown error'}`);
                }
            } catch (err: any) {
                vscode.window.showErrorMessage(`Reset E-Stop failed: ${err?.message || err}`);
            }
            await refreshTelemetry();
        }),

        vscode.commands.registerCommand('rdms.robotAction', async () => {
            const pick = await vscode.window.showQuickPick(
                [
                    { label: 'Start Core Stack (studica_control + TF + Drive Bridge)', action: 'start-core', endpoint: 'robot' },
                    { label: 'Stop Core Stack', action: 'stop-core', endpoint: 'robot' },
                    { label: 'Start YDLidar 360° Driver', action: 'start-lidar', endpoint: 'robot' },
                    { label: 'Stop YDLidar Driver', action: 'stop-lidar', endpoint: 'robot' },
                    { label: 'Start 2D SLAM (slam_toolbox)', action: 'start-slam', endpoint: 'robot' },
                    { label: 'Stop 2D SLAM', action: 'stop-slam', endpoint: 'robot' },
                    { label: 'Start Nav2 Autonomous Navigation', action: 'start-nav2', endpoint: 'robot' },
                    { label: 'Stop Nav2', action: 'stop-nav2', endpoint: 'robot' },
                    { label: 'Start Orbbec Gemini E 3D Camera (Robot)', action: 'start-camera', endpoint: 'robot' },
                    { label: 'Start 3D VSLAM (Offloaded Laptop RTAB-Map)', action: 'start-vslam', endpoint: 'vslam' },
                    { label: 'Stop 3D VSLAM (Laptop RTAB-Map)', action: 'stop-vslam', endpoint: 'vslam' },
                    { label: 'Stop All Robot Stacks', action: 'stop-all', endpoint: 'robot' },
                ],
                { placeHolder: 'Select Studica Robot ROS 2 Stack Action' }
            );
            if (!pick) {
                return;
            }
            try {
                await client.ensureBackendRunning();
                let res: any;
                if (pick.endpoint === 'vslam') {
                    res = await client.request(
                        'POST',
                        pick.action === 'start-vslam' ? '/api/v1/vslam/start' : '/api/v1/vslam/stop',
                        undefined,
                        15000
                    );
                } else {
                    res = await client.request('POST', '/api/v1/robot/control', { action: pick.action }, 20000);
                }
                if (res.ok) {
                    vscode.window.showInformationMessage(`RDMS Action succeeded: ${pick.label}`);
                } else {
                    vscode.window.showWarningMessage(`RDMS Action warning: ${res.stderr || res.error || JSON.stringify(res)}`);
                }
            } catch (err: any) {
                vscode.window.showErrorMessage(`Action failed: ${err?.message || err}`);
            }
            await refreshTelemetry();
        }),

        vscode.commands.registerCommand('rdms.generateConfigs', async () => {
            try {
                await client.ensureBackendRunning();
                const push = await vscode.window.showQuickPick(
                    [
                        { label: 'Generate Locally Only', push: false },
                        { label: 'Generate & Push to Connected Robot over SSH', push: true },
                    ],
                    { placeHolder: 'Validate mechanical.yaml + sensors.yaml and generate ROS 2 files' }
                );
                if (!push) {
                    return;
                }
                const res = await client.request(
                    'POST',
                    `/api/v1/config/generate-ros?push_to_robot=${push.push ? 'true' : 'false'}`,
                    undefined,
                    15000
                );
                if (res.ok) {
                    vscode.window.showInformationMessage(
                        `ROS 2 configs generated cleanly${res.pushed_to_robot ? ' and pushed to robot!' : '.'}`
                    );
                } else {
                    vscode.window.showErrorMessage(`Config validation error: ${JSON.stringify(res)}`);
                }
            } catch (err: any) {
                vscode.window.showErrorMessage(`Config generation failed: ${err?.message || err}`);
            }
        }),

        vscode.commands.registerCommand('rdms.newMissionScript', async () => {
            const ws = client.getWorkspacePath();
            const scriptsDir = path.join(ws, 'missions');
            fs.mkdirSync(scriptsDir, { recursive: true });
            const filename = await vscode.window.showInputBox({
                prompt: 'New Python mission filename (saved in ~/RDMS_Workspace/missions/)',
                value: 'my_worldskills_mission.py',
            });
            if (!filename) {
                return;
            }
            const cleanName = filename.endsWith('.py') ? filename : `${filename}.py`;
            const targetPath = path.join(scriptsDir, cleanName);
            if (!fs.existsSync(targetPath)) {
                const template = `#!/usr/bin/env python3
"""Studica WorldSkills AMR Mission Script (RDMS v1.6 Python API)."""
from __future__ import annotations

from rdms_api import StudicaRobot

ALLOW_PHYSICAL_MOTION = False  # Set True ONLY when robot floor area is clear & supervised

with StudicaRobot(host="172.22.11.2") as robot:
    health = robot.health()
    print(f"RDMS v{health.version} | Mode: {health.mode} | Battery: {robot.battery.voltage} V")
    print(f"LiDAR front min distance: {robot.lidar.min_distance(-30, 30)} m")

    if ALLOW_PHYSICAL_MOTION and robot.lidar.is_path_clear(min_clearance_m=0.55):
        robot.drive.move_distance(0.50, speed=0.20, confirmed=True)
        robot.drive.turn_angle(90.0, angular_speed=0.45, confirmed=True)
`;
                fs.writeFileSync(targetPath, template, 'utf-8');
            }
            const doc = await vscode.workspace.openTextDocument(targetPath);
            await vscode.window.showTextDocument(doc);
        }),

        vscode.commands.registerCommand('rdms.runCurrentScript', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showWarningMessage('Open a Python script first to run it with RDMS.');
                return;
            }
            await editor.document.save();
            const filePath = editor.document.uri.fsPath;
            const ws = client.getWorkspacePath();
            const rdmsPy = path.join(ws, 'bin', 'rdms-python');
            const term = vscode.window.createTerminal({ name: 'RDMS Python Runner' });
            term.show();
            const rosSetup = '[ -f /opt/ros/humble/setup.bash ] && source /opt/ros/humble/setup.bash; ';
            term.sendText(`${rosSetup}"${rdmsPy}" "${filePath}"`);
        })
    );

    // Start background polling
    const pollMs = vscode.workspace.getConfiguration('rdms').get<number>('pollIntervalMs', 4000);
    refreshTelemetry();
    pollTimer = setInterval(refreshTelemetry, Math.max(1500, pollMs));
}

export function deactivate(): void {
    if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = undefined;
    }
}
