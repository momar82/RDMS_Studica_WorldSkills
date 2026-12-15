/**
 * Embedded 9-Tab RDMS Robotics Dashboard Webview Panel inside VS Code.
 * Reuses the exact offline-first FastAPI + WebSocket frontend (zero UI duplication).
 */
import * as vscode from 'vscode';
import { RDMSBackendClient } from './backendClient';

export class DashboardPanel {
    public static currentPanel: DashboardPanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private readonly client: RDMSBackendClient;
    private disposables: vscode.Disposable[] = [];

    public static async createOrShow(
        extensionUri: vscode.Uri,
        client: RDMSBackendClient,
        queryParams = ''
    ): Promise<void> {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : vscode.ViewColumn.One;

        if (DashboardPanel.currentPanel) {
            DashboardPanel.currentPanel.panel.reveal(column);
            if (queryParams) {
                await DashboardPanel.currentPanel.updateContent(queryParams);
            }
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'rdmsStudicaDashboard',
            'RDMS Studica AMR Dashboard',
            column || vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')],
            }
        );

        DashboardPanel.currentPanel = new DashboardPanel(panel, client);
        await DashboardPanel.currentPanel.updateContent(queryParams);
    }

    private constructor(panel: vscode.WebviewPanel, client: RDMSBackendClient) {
        this.panel = panel;
        this.client = client;

        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
        this.panel.webview.onDidReceiveMessage(
            async (msg) => {
                if (msg?.type === 'reload') {
                    await this.updateContent(msg.query || '');
                } else if (msg?.type === 'openExternal') {
                    const url = this.client.getBackendUrl();
                    vscode.env.openExternal(vscode.Uri.parse(url));
                } else if (msg?.type === 'startBackend') {
                    const ok = await this.client.ensureBackendRunning();
                    if (!ok) {
                        vscode.window.showWarningMessage(
                            'RDMS backend could not auto-start. Ensure ~/RDMS_Workspace is installed.'
                        );
                    }
                    await this.updateContent('');
                }
            },
            null,
            this.disposables
        );
    }

    public async updateContent(queryParams: string): Promise<void> {
        const running = await this.client.ensureBackendRunning();
        const rawUrl = this.client.getBackendUrl();
        const externalUri = await vscode.env.asExternalUri(vscode.Uri.parse(rawUrl));
        const targetUrl = `${externalUri.toString().replace(/\/+$/, '')}/${queryParams ? `?${queryParams}` : ''}`;

        if (!running) {
            this.panel.webview.html = this.renderOfflineFallback(rawUrl);
            return;
        }
        this.panel.webview.html = this.renderIframeHtml(targetUrl, rawUrl);
    }

    private renderIframeHtml(iframeUrl: string, rawUrl: string): string {
        const nonce = String(Date.now());
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy"
        content="default-src 'none'; frame-src ${rawUrl} http://127.0.0.1:* http://localhost:* https://*; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <title>RDMS Studica AMR Dashboard</title>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #0d131a;
      display: flex;
      flex-direction: column;
      font-family: var(--vscode-font-family, system-ui, sans-serif);
    }
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 10px;
      background: #131c26;
      border-bottom: 1px solid #263445;
      color: #c8d6e5;
      font-size: 12px;
      gap: 8px;
      flex-shrink: 0;
    }
    .toolbar .left {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .badge {
      background: #0f5132;
      color: #d1e7dd;
      padding: 2px 7px;
      border-radius: 999px;
      font-weight: 600;
      font-size: 11px;
    }
    .toolbar button {
      background: #1f2d3d;
      color: #e6eef8;
      border: 1px solid #32465e;
      border-radius: 4px;
      padding: 3px 9px;
      cursor: pointer;
      font-size: 11px;
    }
    .toolbar button:hover {
      background: #2b3f56;
    }
    iframe {
      border: 0;
      width: 100%;
      flex: 1;
      background: #0d131a;
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="left">
      <span class="badge">RDMS v1.6 LIVE</span>
      <span>${rawUrl}</span>
    </div>
    <div>
      <button id="btnReload">Reload</button>
      <button id="btnExternal">Open in Browser</button>
    </div>
  </div>
  <iframe id="rdmsFrame" src="${iframeUrl}" allow="gamepad *; clipboard-read; clipboard-write"></iframe>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    document.getElementById('btnReload').addEventListener('click', () => {
      vscode.postMessage({ type: 'reload' });
    });
    document.getElementById('btnExternal').addEventListener('click', () => {
      vscode.postMessage({ type: 'openExternal' });
    });
  </script>
</body>
</html>`;
    }

    private renderOfflineFallback(rawUrl: string): string {
        const nonce = String(Date.now());
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: var(--vscode-font-family, system-ui, sans-serif);
      background: var(--vscode-editor-background, #0d131a);
      color: var(--vscode-editor-foreground, #e2e8f0);
      padding: 32px;
      line-height: 1.6;
    }
    .card {
      max-width: 620px;
      margin: 40px auto;
      padding: 24px;
      border-radius: 10px;
      border: 1px solid #334155;
      background: #131c26;
    }
    button {
      background: #2563eb;
      color: #fff;
      border: 0;
      padding: 9px 16px;
      border-radius: 6px;
      cursor: pointer;
      margin-right: 10px;
      font-weight: 600;
    }
    code {
      background: #1e293b;
      padding: 2px 6px;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>RDMS Local Dashboard Backend Not Running</h2>
    <p>Could not reach <code>${rawUrl}/api/v1/health</code>.</p>
    <p>Click <strong>Start Backend</strong> to launch <code>~/RDMS_Workspace/bin/launch_rdms_dashboard.sh</code>, or run <code>rdms-setup</code> if this laptop has not been initialized yet.</p>
    <button id="btnStart">Start Backend &amp; Retry</button>
    <button id="btnReload">Retry Connection</button>
  </div>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    document.getElementById('btnStart').addEventListener('click', () => vscode.postMessage({ type: 'startBackend' }));
    document.getElementById('btnReload').addEventListener('click', () => vscode.postMessage({ type: 'reload' }));
  </script>
</body>
</html>`;
    }

    public dispose(): void {
        DashboardPanel.currentPanel = undefined;
        this.panel.dispose();
        while (this.disposables.length) {
            const d = this.disposables.pop();
            if (d) {
                d.dispose();
            }
        }
    }
}
