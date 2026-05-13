import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  saveFile: (data: { content: string; defaultPath?: string }) => ipcRenderer.invoke('dialog:saveFile', data),
})