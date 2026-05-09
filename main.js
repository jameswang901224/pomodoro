const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, Notification } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
const gotLock = app.requestSingleInstanceLock();

if (!gotLock) { app.quit(); }
else { app.on('second-instance', () => { if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); } }); }

const CONFIG_PATH = path.join(app.getPath('userData'), 'config.json');
const fs = require('fs');
function loadConfig() { try { return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8')); } catch { return { focusTime: 25, shortBreak: 5, longBreak: 15, sessionsBeforeLong: 4 }; } }
function saveConfig(config) { fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2)); }

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400, height: 540, minWidth: 340, minHeight: 460,
    titleBarStyle: 'hiddenInset', title: '番茄钟',
    backgroundColor: '#1a1a2e',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  mainWindow.loadFile('index.html');
  mainWindow.setWindowButtonVisibility?.(false);
  mainWindow.on('close', (e) => { if (!app.isQuitting) { e.preventDefault(); mainWindow.hide(); } });
}

function createTray() {
  const size = 22;
  const canvas = Buffer.alloc(size * size * 4, 0);
  const cx = size/2, cy = size/2, r = size/2-1;
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) { const dx=x-cx, dy=y-cy; if (dx*dx+dy*dy<=r*r) { const idx=(y*size+x)*4; canvas[idx]=255; canvas[idx+1]=99; canvas[idx+2]=71; canvas[idx+3]=255; } }
  const trayIcon = nativeImage.createFromBuffer(canvas, {width:size, height:size});
  trayIcon.setTemplateImage(true);
  tray = new Tray(trayIcon);
  tray.setToolTip('番茄钟');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '显示番茄钟', click: () => { mainWindow.show(); mainWindow.focus(); } },
    { type: 'separator' },
    { label: '退出', click: () => { app.isQuitting = true; app.quit(); } },
  ]));
  tray.on('click', () => { if (mainWindow.isVisible()) mainWindow.hide(); else { mainWindow.show(); mainWindow.focus(); } });
}

ipcMain.handle('get-config', () => loadConfig());
ipcMain.handle('set-config', (_, config) => { saveConfig(config); return true; });
ipcMain.handle('show-notification', (_, {title, body}) => { if (Notification.isSupported()) { const n=new Notification({title, body}); n.show(); n.on('click', () => { mainWindow.show(); mainWindow.focus(); }); } });
ipcMain.handle('set-badge', (_, {text}) => { if (app.dock) { if (text) app.dock.setBadge(text); else app.dock.setBadge(''); } });
ipcMain.handle('start-tray-update', () => {});
ipcMain.handle('stop-tray-update', () => { tray.setToolTip('番茄钟'); });

app.whenReady().then(() => { createWindow(); createTray(); });
app.on('window-all-closed', () => {});
app.on('before-quit', () => { app.isQuitting = true; });
