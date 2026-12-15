const { app, BrowserWindow, ipcMain, net } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

let mainWindow;
let hostProcess = null;
const runtimeState = { discordPayload: null };

function settingsPath() {
  return path.join(app.getPath('userData'), 'launcher-settings.json');
}

function readSettings() {
  try {
    return JSON.parse(fs.readFileSync(settingsPath(), 'utf8'));
  } catch {
    return {};
  }
}

function writeSettings(settings) {
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
  fs.writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), 'utf8');
}

function parseAddress(address, defaultPort = 30120) {
  const raw = String(address || '').trim();
  if (!raw) return { valid: false, error: 'Адрес сервера не указан' };
  const parts = raw.match(/^(?:https?:\/\/)?([^:/]+)(?::(\d{1,5}))?$/);
  if (!parts) return { valid: false, error: 'Некорректный адрес сервера' };
  const host = parts[1];
  const port = parts[2] ? Number(parts[2]) : defaultPort;
  if (port < 1 || port > 65535) return { valid: false, error: 'Некорректный порт' };
  return { valid: true, host, port, normalized: `${host}:${port}` };
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 1020,
    minHeight: 640,
    backgroundColor: '#0e0f11',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
      sandbox: true,
    },
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'));
  }
}

function discordPipePayload(payload) {
  const body = JSON.stringify(payload);
  const frame = Buffer.alloc(8 + Buffer.byteLength(body));
  frame.writeUInt32LE(1, 0);
  frame.writeUInt32LE(Buffer.byteLength(body), 4);
  frame.write(body, 8);
  return frame;
}

function syncDiscord(payload) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      runtimeState.discordPayload = payload;
      resolve({ ok: true, payload, syncedAt: new Date().toISOString() });
      return;
    }
    const socket = require('node:net').connect('\\\\\\\\.\\\\pipe\\\\discord-ipc-0');
    socket.once('error', () => {
      runtimeState.discordPayload = payload;
      resolve({ ok: false, payload, error: 'Discord IPC недоступен' });
    });
    socket.once('connect', () => {
      const handshake = JSON.stringify({ v: 1, client_id: payload?.args?.activity?.application_id || '1294827105928374272' });
      const hb = Buffer.alloc(8 + Buffer.byteLength(handshake));
      hb.writeUInt32LE(0, 0);
      hb.writeUInt32LE(Buffer.byteLength(handshake), 4);
      hb.write(handshake, 8);
      socket.write(hb);
      socket.write(discordPipePayload(payload));
      socket.end();
      runtimeState.discordPayload = payload;
      resolve({ ok: true, payload, syncedAt: new Date().toISOString() });
    });
  });
}

ipcMain.handle('sixm:master', async () => {
  const settings = readSettings();
  const masterUrl = settings.masterListUrl || 'https://master.sixm.win/api/servers';
  try {
    const response = await net.fetch(masterUrl, { headers: { Accept: 'application/json' } });
    if (!response.ok) return { ok: false, servers: [] };
    const data = await response.json();
    return { ok: true, servers: Array.isArray(data) ? data : data.servers || [] };
  } catch {
    return { ok: false, servers: [] };
  }
});

ipcMain.handle('sixm:probe', async (_event, address) => {
  const parsed = parseAddress(address);
  if (!parsed.valid) return { ok: false, error: parsed.error };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const infoResponse = await net.fetch(`http://${parsed.host}:${parsed.port}/info.json`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!infoResponse.ok) throw new Error(`HTTP ${infoResponse.status}`);
    const info = await infoResponse.json();
    let playersList = [];
    try {
      const playersResponse = await net.fetch(`http://${parsed.host}:${parsed.port}/players.json`);
      if (playersResponse.ok) playersList = await playersResponse.json();
    } catch {}
    return { ok: true, source: 'live-http', address: parsed.normalized, info, playersList };
  } catch (error) {
    clearTimeout(timeout);
    return { ok: false, address: parsed.normalized, error: `Сервер ${parsed.normalized} не отвечает` };
  }
});

ipcMain.handle('sixm:launch', async (_event, payload) => {
  const settings = { ...readSettings(), ...payload?.settings };
  const parsed = parseAddress(payload?.address);
  if (!parsed.valid) return { ok: false, error: parsed.error };
  const executable = payload?.settings?.clientBinaryPath || settings.clientBinaryPath;
  if (!executable) return { ok: false, error: 'Путь к sixm-client.exe не настроен' };
  const args = [
    '--connect', parsed.normalized,
    '--runtime', payload?.runtime || settings.activeRuntime || 'native',
    '--nick', payload?.nickname || settings.nickname || 'Player',
  ];
  if (payload?.launchArgs) args.push(...payload.launchArgs.trim().split(/\s+/));
  try {
    const child = spawn(executable, args, { detached: false, stdio: 'ignore', windowsHide: false });
    return {
      ok: true,
      pid: child.pid,
      command: [executable, ...args].join(' '),
      steps: [
        `[sixm-launcher] Запуск ${executable}`,
        `[sixm-net] Подключение к ${parsed.normalized}`,
        `[sixm-client] PID ${child.pid}`,
      ],
    };
  } catch (error) {
    return { ok: false, error: `Не удалось запустить sixm-client: ${error.message}` };
  }
});

ipcMain.handle('sixm:save-server', async (_event, server) => {
  const file = path.join(app.getPath('userData'), 'custom-servers.json');
  let servers = [];
  try { servers = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  const index = servers.findIndex((item) => item.id === server.id);
  if (index >= 0) servers[index] = server; else servers.push(server);
  fs.writeFileSync(file, JSON.stringify(servers, null, 2), 'utf8');
  return { ok: true };
});

ipcMain.handle('sixm:host-status', async () => ({
  ok: true,
  host: {
    isRunning: Boolean(hostProcess && !hostProcess.killed),
    lobbyCode: runtimeState.hostLobbyCode || 'SM4K9X',
    port: runtimeState.hostPort || 30120,
    maxPlayers: 30,
    startedAt: runtimeState.hostStartedAt || null,
  },
}));

ipcMain.handle('sixm:host-start', async (_event, payload) => {
  const settings = readSettings();
  const executable = payload?.serverBinaryPath || settings.serverBinaryPath;
  const port = Number(payload?.port) || 30120;
  if (!executable) return { ok: false, error: 'Путь к sixm-server.exe не настроен' };
  try {
    hostProcess = spawn(executable, ['--port', String(port), '--lobby-code', String(payload?.lobbyCode || 'SM4K9X')], {
      detached: false,
      stdio: 'ignore',
      windowsHide: false,
    });
    runtimeState.hostLobbyCode = String(payload?.lobbyCode || 'SM4K9X').toUpperCase();
    runtimeState.hostPort = port;
    runtimeState.hostStartedAt = new Date().toISOString();
    return { ok: true, host: { isRunning: true, lobbyCode: runtimeState.hostLobbyCode, port, maxPlayers: 30, startedAt: runtimeState.hostStartedAt } };
  } catch (error) {
    return { ok: false, error: `Не удалось запустить сервер: ${error.message}` };
  }
});

ipcMain.handle('sixm:host-stop', async () => {
  if (hostProcess && !hostProcess.killed) hostProcess.kill();
  hostProcess = null;
  runtimeState.hostStartedAt = null;
  return { ok: true };
});

ipcMain.handle('sixm:discord-rpc', async (_event, payload) => syncDiscord(payload));

ipcMain.handle('sixm:get-settings', async () => readSettings());
ipcMain.handle('sixm:set-settings', async (_event, settings) => {
  writeSettings(settings);
  return { ok: true };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (hostProcess && !hostProcess.killed) hostProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});
