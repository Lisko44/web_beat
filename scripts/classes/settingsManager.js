import { DEFAULTS_SETTINGS } from '../config.js';

export class SettingsManager {
  constructor() {
    this.storageKey = 'rhythm_game_settings';
    this.settings = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? { ...DEFAULTS_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULTS_SETTINGS };
    } catch {
      return { ...DEFAULTS_SETTINGS };
    }
  }

  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
  }

  set(key, value) {
    this.settings[key] = value;
    this.save();
  }

  get(key) {
    return this.settings[key];
  }
}

export const settings = new SettingsManager();