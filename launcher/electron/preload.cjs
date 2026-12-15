const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sixm', {
  master: () => ipcRenderer.invoke('sixm:master'),
  probe: (address) => ipcRenderer.invoke('sixm:probe', address),
  launch: (payload) => ipcRenderer.invoke('sixm:launch', payload),
  saveServer: (server) => ipcRenderer.invoke('sixm:save-server', server),
  hostStatus: () => ipcRenderer.invoke('sixm:host-status'),
  hostStart: (payload) => ipcRenderer.invoke('sixm:host-start', payload),
  hostStop: () => ipcRenderer.invoke('sixm:host-stop'),
  discordRpc: (payload) => ipcRenderer.invoke('sixm:discord-rpc', payload),
  getSettings: () => ipcRenderer.invoke('sixm:get-settings'),
  setSettings: (settings) => ipcRenderer.invoke('sixm:set-settings', settings),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  updaterStatus: () => ipcRenderer.invoke('updater:status'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  onUpdaterStatus: (callback) => {
    const listener = (_event, status) => callback(status);
    ipcRenderer.on('updater:status', listener);
    return () => ipcRenderer.removeListener('updater:status', listener);
  },
});
