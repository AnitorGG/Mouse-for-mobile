export interface MouseSettings {
  cursorSensitivity: number;    // 0.5 - 3.0
  cursorSizeDp: number;         // 18 - 48
  touchpadSensitivity: number;  // 0.5 - 3.0
  scrollSpeed: number;          // 0.5 - 3.0
  overlayAlpha: number;         // 0.35 - 1.0
  panelWidth: number;           // 216 - 352 px
  panelHeight: number;          // 214 - 440 px
  leftHandedMode: boolean;
  vibrationEnabled: boolean;
  floatingModeEnabled: boolean;
  cursorVisible: boolean;
  startOnBoot: boolean;
}

export const DEFAULT_MOUSE_SETTINGS: MouseSettings = {
  cursorSensitivity: 1.4,
  cursorSizeDp: 28,
  touchpadSensitivity: 1.2,
  scrollSpeed: 1.2,
  overlayAlpha: 0.92,
  panelWidth: 300,
  panelHeight: 276,
  leftHandedMode: false,
  vibrationEnabled: true,
  floatingModeEnabled: true,
  cursorVisible: true,
  startOnBoot: false,
};

export interface GestureDispatchEvent {
  id: string;
  time: string;
  action: string;
  apiCall: string;
  detail: string;
}
