import { BrowserWindow, BrowserView, session } from 'electron';

export interface OverlayState {
  mainWindow: BrowserWindow | null;
  views: Map<string, BrowserView>;
  currentActiveId: string | null;
  TOP_BAR_HEIGHT: number;
  getSidebarWidth: () => number;
}

export function setupOverlayHandler(state: OverlayState): void {
  const { mainWindow, views, currentActiveId, TOP_BAR_HEIGHT, getSidebarWidth } = state;

  function updateViewBounds(): void {
    if (!mainWindow || !state.currentActiveId) return;
    const view = views.get(state.currentActiveId);
    if (!view) return;

    const sidebarWidth = getSidebarWidth();
    const bounds = mainWindow.getContentBounds();
    view.setBounds({
      x: sidebarWidth,
      y: TOP_BAR_HEIGHT,
      width: bounds.width - sidebarWidth,
      height: bounds.height - TOP_BAR_HEIGHT
    });
  }

  // Overlay handler - hides BrowserView when modals open
  require('electron').ipcMain.on('set-overlay-open', (_, open: boolean) => {
    if (!mainWindow) return;
    if (open) {
      mainWindow.setBrowserView(null);
    } else if (state.currentActiveId) {
      const view = views.get(state.currentActiveId);
      if (view) {
        mainWindow.setBrowserView(view);
        updateViewBounds();
      }
    }
  });
}