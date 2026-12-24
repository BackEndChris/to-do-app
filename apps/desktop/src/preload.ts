import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('desktop', {
  noted: () => ipcRenderer.send('noted'),
  resizePopup: (height: number) => ipcRenderer.send('resize-popup', height),
  settingsChanged: () => ipcRenderer.send('settings-changed'),
});
