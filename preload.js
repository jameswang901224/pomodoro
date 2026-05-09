const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  setConfig: (config) => ipcRenderer.invoke('set-config', config),
  showNotification: (opts) => ipcRenderer.invoke('show-notification', opts),
  setBadge: (opts) => ipcRenderer.invoke('set-badge', opts),
  startTrayUpdate: (opts) => ipcRenderer.invoke('start-tray-update', opts),
  stopTrayUpdate: () => ipcRenderer.invoke('stop-tray-update'),
});
