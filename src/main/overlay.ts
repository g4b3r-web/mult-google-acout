import { BrowserWindow, BrowserView, session } from 'electron';

export interface OverlayState {
  mainWindow: BrowserWindow | null;
  views: Map<string, BrowserView>;
  currentActiveId: string | null;
  TOP_BAR_HEIGHT: number;
  getSidebarWidth: () => number;
}

export function setupOverlayHandler(state: OverlayState): void {
  const { views, currentActiveId, TOP_BAR_HEIGHT, getSidebarWidth } = state;

  function updateViewBounds(): void {
    if (!state.mainWindow || !state.currentActiveId) return;
    const view = views.get(state.currentActiveId);
    if (!view) return;

    const sidebarWidth = getSidebarWidth();
    const bounds = state.mainWindow.getContentBounds();
    view.setBounds({
      x: sidebarWidth,
      y: TOP_BAR_HEIGHT,
      width: bounds.width - sidebarWidth,
      height: bounds.height - TOP_BAR_HEIGHT
    });
  }

  // Overlay handler - hides BrowserView when modals open
  require('electron').ipcMain.on('set-overlay-open', (_, open: boolean) => {
    if (!state.mainWindow) return;
    if (open) {
      state.mainWindow.setBrowserView(null);
    } else if (state.currentActiveId) {
      const view = views.get(state.currentActiveId);
      if (view) {
        state.mainWindow.setBrowserView(view);
        updateViewBounds();
      }
    }
  });
}