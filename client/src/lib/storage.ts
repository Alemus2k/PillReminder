// Local storage utilities for medication data persistence
export class LocalStorage {
  private static PREFIX = 'medreminder_';

  static set(key: string, value: any): void {
    try {
      localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  }

  static get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(this.PREFIX + key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn('Failed to read from localStorage:', error);
      return defaultValue;
    }
  }

  static remove(key: string): void {
    try {
      localStorage.removeItem(this.PREFIX + key);
    } catch (error) {
      console.warn('Failed to remove from localStorage:', error);
    }
  }

  static clear(): void {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(this.PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('Failed to clear localStorage:', error);
    }
  }
}

// Settings management
export interface AppSettings {
  audioEnabled: boolean;
  snoozeMinutes: number;
  reminderVolume: number;
  darkMode: boolean;
}

export class SettingsManager {
  private static SETTINGS_KEY = 'settings';

  static getSettings(): AppSettings {
    return LocalStorage.get(this.SETTINGS_KEY, {
      audioEnabled: true,
      snoozeMinutes: 15,
      reminderVolume: 0.7,
      darkMode: false,
    });
  }

  static updateSettings(settings: Partial<AppSettings>): void {
    const current = this.getSettings();
    LocalStorage.set(this.SETTINGS_KEY, { ...current, ...settings });
  }
}
