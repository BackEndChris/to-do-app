/** Provided by the Electron preload script; absent in a normal browser. */
export interface Desktop {
  noted(): void;
  resizePopup(height: number): void;
  settingsChanged(): void;
}

declare global {
  interface Window {
    desktop?: Desktop;
  }
}
