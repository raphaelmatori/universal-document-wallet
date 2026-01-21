import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppSettings, DEFAULT_SETTINGS, LLMConfig } from '../models';
import { StorageService } from './storage.service';

@Injectable({
    providedIn: 'root'
})
export class SettingsService {
    private settingsSubject = new BehaviorSubject<AppSettings>(DEFAULT_SETTINGS);
    public settings$ = this.settingsSubject.asObservable();

    private readonly SETTINGS_KEY = 'app_settings';

    constructor(private storageService: StorageService) {
        this.loadSettings();
    }

    async getSettings(): Promise<AppSettings> {
        return this.settingsSubject.value;
    }

    async updateSettings(updates: Partial<AppSettings>): Promise<void> {
        const currentSettings = this.settingsSubject.value;
        const newSettings = { ...currentSettings, ...updates };

        await this.storageService.saveSetting(this.SETTINGS_KEY, newSettings);
        this.settingsSubject.next(newSettings);
    }

    async setApiKey(apiKey: string): Promise<void> {
        await this.updateSettings({ apiKey });
    }

    async getApiKey(): Promise<string> {
        const settings = await this.getSettings();
        return settings.apiKey;
    }

    async setModel(model: string): Promise<void> {
        await this.updateSettings({ model });
    }

    async setProvider(provider: any): Promise<void> {
        await this.updateSettings({ llmProvider: provider });
    }

    async getLLMConfig(): Promise<LLMConfig> {
        const settings = await this.getSettings();
        return {
            provider: settings.llmProvider,
            apiKey: settings.apiKey,
            model: settings.model
        };
    }

    async toggleDarkMode(): Promise<void> {
        const settings = await this.getSettings();
        await this.updateSettings({ darkMode: !settings.darkMode });
        this.applyDarkMode(!settings.darkMode);
    }

    async resetSettings(): Promise<void> {
        await this.storageService.saveSetting(this.SETTINGS_KEY, DEFAULT_SETTINGS);
        this.settingsSubject.next(DEFAULT_SETTINGS);
    }

    private async loadSettings(): Promise<void> {
        try {
            const settings = await this.storageService.getSetting(this.SETTINGS_KEY);
            if (settings) {
                this.settingsSubject.next(settings);
                this.applyDarkMode(settings.darkMode);
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    private applyDarkMode(enabled: boolean): void {
        document.body.classList.toggle('dark', enabled);
    }
}
