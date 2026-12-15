/**
 * Local RDMS FastAPI Backend HTTP Client & Auto-Launcher (zero external npm runtime deps).
 */
import * as cp from 'child_process';
import * as fs from 'fs';
import * as http from 'http';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';

export interface RDMSHealth {
    ok: boolean;
    version?: string;
    robot_connected?: boolean;
    robot_host?: string;
    robot_user?: string;
    active_network_profile?: string;
    motion_state?: string;
    estop_latched?: boolean;
    estop_ch8_normal?: boolean | null;
    ros2_running?: boolean;
    active_errors_count?: number;
    error?: string;
}

export class RDMSBackendClient {
    public getBackendUrl(): string {
        const cfg = vscode.workspace.getConfiguration('rdms');
        return (cfg.get<string>('backendUrl') || 'http://127.0.0.1:8765').replace(/\/+$/, '');
    }

    public getWorkspacePath(): string {
        const cfg = vscode.workspace.getConfiguration('rdms');
        const raw = cfg.get<string>('workspacePath') || '~/RDMS_Workspace';
        if (raw.startsWith('~/')) {
            return path.join(os.homedir(), raw.slice(2));
        }
        return raw;
    }

    public request<T = any>(
        method: 'GET' | 'POST' | 'PUT',
        apiPath: string,
        body?: Record<string, any>,
        timeoutMs = 6000
    ): Promise<T> {
        return new Promise((resolve, reject) => {
            const fullUrl = new URL(apiPath, this.getBackendUrl());
            const payload = body ? JSON.stringify(body) : undefined;
            const req = http.request(
                {
                    hostname: fullUrl.hostname,
                    port: fullUrl.port || 80,
                    path: `${fullUrl.pathname}${fullUrl.search}`,
                    method,
                    timeout: timeoutMs,
                    headers: payload
                        ? {
                              'Content-Type': 'application/json',
                              'Content-Length': Buffer.byteLength(payload),
                          }
                        : undefined,
                },
                (res) => {
                    let raw = '';
                    res.on('data', (chunk) => (raw += chunk));
                    res.on('end', () => {
                        try {
                            const parsed = raw ? JSON.parse(raw) : { ok: true };
                            resolve(parsed as T);
                        } catch {
                            resolve({ ok: (res.statusCode || 500) < 400, raw } as unknown as T);
                        }
                    });
                }
            );
            req.on('error', (err) => reject(err));
            req.on('timeout', () => {
                req.destroy();
                reject(new Error(`Timeout contacting ${fullUrl.toString()}`));
            });
            if (payload) {
                req.write(payload);
            }
            req.end();
        });
    }

    public async getHealth(): Promise<RDMSHealth> {
        try {
            return await this.request<RDMSHealth>('GET', '/api/v1/health', undefined, 2500);
        } catch (err: any) {
            return { ok: false, error: err?.message || 'Backend offline' };
        }
    }

    public async ensureBackendRunning(): Promise<boolean> {
        const health = await this.getHealth();
        if (health.ok) {
            return true;
        }
        const cfg = vscode.workspace.getConfiguration('rdms');
        if (!cfg.get<boolean>('autoStartBackend', true)) {
            return false;
        }

        const wsPath = this.getWorkspacePath();
        const launcher = path.join(wsPath, 'bin', 'launch_rdms_dashboard.sh');
        if (!fs.existsSync(launcher)) {
            return false;
        }

        const child = cp.spawn('bash', [launcher], {
            detached: true,
            stdio: 'ignore',
            env: { ...process.env, RDMS_NO_BROWSER: '1' },
        });
        child.unref();

        for (let i = 0; i < 20; i++) {
            await new Promise((r) => setTimeout(r, 400));
            const check = await this.getHealth();
            if (check.ok) {
                return true;
            }
        }
        return false;
    }
}
