/**
 * VS Code Sidebar TreeView Providers for RDMS Studica WorldSkills AMR.
 */
import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { RDMSBackendClient, RDMSHealth } from './backendClient';

class RDMSItem extends vscode.TreeItem {
    constructor(
        label: string,
        description?: string,
        iconId?: string,
        command?: vscode.Command
    ) {
        super(label, vscode.TreeItemCollapsibleState.None);
        if (description) {
            this.description = description;
        }
        if (iconId) {
            this.iconPath = new vscode.ThemeIcon(iconId);
        }
        if (command) {
            this.command = command;
        }
    }
}

export class StatusTreeProvider implements vscode.TreeDataProvider<RDMSItem> {
    private readonly _onDidChangeTreeData = new vscode.EventEmitter<RDMSItem | undefined | void>();
    public readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    private lastHealth: RDMSHealth = { ok: false };
    private lastLive: any = null;

    constructor(private readonly client: RDMSBackendClient) {}

    public update(health: RDMSHealth, live: any): void {
        this.lastHealth = health;
        this.lastLive = live;
        this._onDidChangeTreeData.fire();
    }

    public getTreeItem(el: RDMSItem): vscode.TreeItem {
        return el;
    }

    public getChildren(): RDMSItem[] {
        if (!this.lastHealth.ok) {
            return [
                new RDMSItem('Backend Server', 'Offline (click to start)', 'warning', {
                    command: 'rdms.startBackend',
                    title: 'Start Backend',
                }),
                new RDMSItem('Workspace', this.client.getWorkspacePath(), 'folder'),
            ];
        }

        const tel = this.lastLive?.ros2_telemetry || {};
        const bat = tel.battery || {};
        const imu = tel.imu || {};
        const batText =
            bat.voltage != null
                ? `${bat.voltage} V${bat.percentage != null ? ` (${bat.percentage}%)` : ''}`
                : 'No telemetry';
        const imuText = imu.yaw_deg != null ? `Yaw ${imu.yaw_deg}°` : 'Waiting for /imu';

        return [
            new RDMSItem(
                'Platform Version',
                `v${this.lastHealth.version || '1.6.0'}`,
                'versions'
            ),
            new RDMSItem(
                'Robot SSH',
                this.lastHealth.robot_connected
                    ? `Connected (${this.lastHealth.robot_host})`
                    : `Disconnected (${this.lastHealth.robot_host || '172.22.11.2'})`,
                this.lastHealth.robot_connected ? 'pass-filled' : 'plug',
                { command: 'rdms.connectRobot', title: 'Connect Robot' }
            ),
            new RDMSItem(
                'Network Profile',
                this.lastHealth.active_network_profile || 'development',
                'radio-tower'
            ),
            new RDMSItem(
                'ROS 2 Humble',
                this.lastHealth.ros2_running ? 'Bridge Active' : 'Offline / Standby',
                this.lastHealth.ros2_running ? 'pulse' : 'circle-slash'
            ),
            new RDMSItem(
                'E-Stop Interlock',
                this.lastHealth.estop_latched ? 'ENGAGED (STOPPED)' : 'Ready (Ch 8 Signal)',
                this.lastHealth.estop_latched ? 'error' : 'shield',
                {
                    command: this.lastHealth.estop_latched ? 'rdms.resetEstop' : 'rdms.estop',
                    title: 'Toggle E-Stop',
                }
            ),
            new RDMSItem('Battery', batText, 'zap'),
            new RDMSItem('NavX IMU', imuText, 'compass'),
        ];
    }
}

export class ActionsTreeProvider implements vscode.TreeDataProvider<RDMSItem> {
    public getTreeItem(el: RDMSItem): vscode.TreeItem {
        return el;
    }

    public getChildren(): RDMSItem[] {
        return [
            new RDMSItem('Open 9-Tab Dashboard', 'Inside VS Code', 'dashboard', {
                command: 'rdms.openDashboard',
                title: 'Open Dashboard',
            }),
            new RDMSItem('Robot Clean & Fresh Setup Wizard', 'Zero-internet ARM64 deploy', 'wrench', {
                command: 'rdms.openFreshWizard',
                title: 'Open Fresh Wizard',
            }),
            new RDMSItem('Connect / Discover Robot', 'mDNS + ARP + SSH', 'plug', {
                command: 'rdms.connectRobot',
                title: 'Connect Robot',
            }),
            new RDMSItem('Control Robot ROS 2 Stack...', 'Core / LiDAR / SLAM / VSLAM / Nav2', 'play-circle', {
                command: 'rdms.robotAction',
                title: 'Robot Stack Action',
            }),
            new RDMSItem('New Python Mission Script', 'rdms_api template', 'new-file', {
                command: 'rdms.newMissionScript',
                title: 'New Mission Script',
            }),
            new RDMSItem('EMERGENCY STOP (Software-Interlocked)', 'Stop cmd_vel + Disable Titan', 'stop-circle', {
                command: 'rdms.estop',
                title: 'Emergency Stop',
            }),
        ];
    }
}

export class ConfigsTreeProvider implements vscode.TreeDataProvider<RDMSItem> {
    private readonly _onDidChangeTreeData = new vscode.EventEmitter<RDMSItem | undefined | void>();
    public readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    constructor(private readonly client: RDMSBackendClient) {}

    public refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    public getTreeItem(el: RDMSItem): vscode.TreeItem {
        return el;
    }

    public getChildren(): RDMSItem[] {
        const ws = this.client.getWorkspacePath();
        const cfgDir = path.join(ws, 'config', 'user');
        const files = [
            { name: 'mechanical.yaml', desc: 'Drive type, wheels, chassis' },
            { name: 'sensors.yaml', desc: 'LiDAR, Camera, IMU extrinsics' },
            { name: 'hardware_io.yaml', desc: 'Titan CAN 42, VMX DIO pins' },
            { name: 'network_profiles.yaml', desc: 'Dev Ethernet / Comp Hotspot' },
            { name: 'controller_profiles.yaml', desc: 'Gamepad / RC mappings' },
        ];

        const items: RDMSItem[] = files.map((f) => {
            const fullPath = path.join(cfgDir, f.name);
            const exists = fs.existsSync(fullPath);
            return new RDMSItem(
                f.name,
                exists ? f.desc : '(not initialized)',
                'file-code',
                exists
                    ? {
                          command: 'vscode.open',
                          title: `Open ${f.name}`,
                          arguments: [vscode.Uri.file(fullPath)],
                      }
                    : undefined
            );
        });

        items.push(
            new RDMSItem('Validate & Generate ROS 2 Files', 'studica / slam / nav2 / URDF', 'gear', {
                command: 'rdms.generateConfigs',
                title: 'Generate ROS 2 Configs',
            })
        );
        return items;
    }
}

export class MapsAndExamplesTreeProvider implements vscode.TreeDataProvider<RDMSItem> {
    private readonly _onDidChangeTreeData = new vscode.EventEmitter<RDMSItem | undefined | void>();
    public readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    constructor(private readonly client: RDMSBackendClient) {}

    public refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    public getTreeItem(el: RDMSItem): vscode.TreeItem {
        return el;
    }

    public getChildren(): RDMSItem[] {
        const ws = this.client.getWorkspacePath();
        const items: RDMSItem[] = [];

        const examplesDir = path.join(ws, 'app', 'rdms_api', 'examples');
        if (fs.existsSync(examplesDir)) {
            const scripts = fs
                .readdirSync(examplesDir)
                .filter((f) => f.endsWith('.py'))
                .sort();
            for (const s of scripts) {
                const full = path.join(examplesDir, s);
                items.push(
                    new RDMSItem(s, 'rdms_api example', 'symbol-method', {
                        command: 'vscode.open',
                        title: `Open ${s}`,
                        arguments: [vscode.Uri.file(full)],
                    })
                );
            }
        }

        const mapsDir = path.join(ws, 'maps');
        if (fs.existsSync(mapsDir)) {
            const maps = fs
                .readdirSync(mapsDir)
                .filter((f) => f.endsWith('.yaml'))
                .sort();
            for (const m of maps) {
                const full = path.join(mapsDir, m);
                items.push(
                    new RDMSItem(m, 'Saved 2D SLAM map', 'map', {
                        command: 'vscode.open',
                        title: `Open ${m}`,
                        arguments: [vscode.Uri.file(full)],
                    })
                );
            }
        }

        if (items.length === 0) {
            items.push(new RDMSItem('No maps or examples found yet', ws, 'info'));
        }
        return items;
    }
}
