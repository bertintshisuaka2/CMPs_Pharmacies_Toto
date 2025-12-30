/**
 * Scanner settings management with localStorage persistence
 */

export interface ScannerSettings {
  beepEnabled: boolean;
  vibrationEnabled: boolean;
  autoAdvance: boolean;
  validateFormat: boolean;
  acceptedFormats: string[]; // ['EAN13', 'CODE128', etc.]
}

const SETTINGS_KEY = 'scanner_settings';

const DEFAULT_SETTINGS: ScannerSettings = {
  beepEnabled: true,
  vibrationEnabled: true,
  autoAdvance: false,
  validateFormat: true,
  acceptedFormats: ['EAN13', 'EAN8', 'CODE128', 'CODE39', 'UPC'],
};

/**
 * Load scanner settings from localStorage
 */
export function loadScannerSettings(): ScannerSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Error loading scanner settings:', error);
  }
  return DEFAULT_SETTINGS;
}

/**
 * Save scanner settings to localStorage
 */
export function saveScannerSettings(settings: ScannerSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving scanner settings:', error);
  }
}

/**
 * Play beep sound
 */
export function playBeep(): void {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800; // Hz
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch (error) {
    console.error('Error playing beep:', error);
  }
}

/**
 * Trigger vibration feedback
 */
export function triggerVibration(): void {
  if ('vibrate' in navigator) {
    try {
      navigator.vibrate(100); // 100ms vibration
    } catch (error) {
      console.error('Error triggering vibration:', error);
    }
  }
}

/**
 * Provide feedback based on settings
 */
export function provideScanFeedback(settings: ScannerSettings): void {
  if (settings.beepEnabled) {
    playBeep();
  }
  if (settings.vibrationEnabled) {
    triggerVibration();
  }
}
