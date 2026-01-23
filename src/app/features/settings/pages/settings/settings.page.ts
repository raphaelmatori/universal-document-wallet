import { Component, OnInit } from '@angular/core';
import { ToastController, LoadingController } from '@ionic/angular';
import { StorageService } from '../../../../core/services/storage.service';
import { AIService, AIProvider } from '../../../../core/services/ai.service';
import { ThemeService, AppTheme } from '../../../../core/services/theme.service';
import { LanguageService, AppLanguage } from '../../../../core/services/language.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false
})
export class SettingsPage implements OnInit {
  showApiKey = false;

  settings = {
    apiProvider: 'OpenAI' as AIProvider,
    apiKey: '',
    model: 'gpt-4o',
    ocrEnabled: true,
    autoCategorize: true,
    cloudSync: false,
    biometricLock: false,
    theme: 'system' as AppTheme,
    language: 'en' as AppLanguage
  };

  constructor(
    private languageService: LanguageService,
    private themeService: ThemeService,
    private storageService: StorageService,
    private aiService: AIService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController
  ) { }

  async ngOnInit() {
    await this.loadSettings();
  }

  async loadSettings() {
    // Load AI config
    const aiConfig = await this.storageService.getSetting('ai_config');
    if (aiConfig) {
      this.settings.apiProvider = (aiConfig.provider as AIProvider) || 'OpenAI';
      this.settings.apiKey = aiConfig.apiKey || '';
      this.settings.model = aiConfig.model || 'gpt-4o';
    }

    // Load other settings
    const appSettings = await this.storageService.getSetting('app_settings');
    if (appSettings) {
      this.settings.ocrEnabled = appSettings.ocrEnabled ?? true;
      this.settings.autoCategorize = appSettings.autoCategorize ?? true;
      this.settings.cloudSync = appSettings.cloudSync ?? false;
      this.settings.biometricLock = appSettings.biometricLock ?? false;
      this.settings.theme = appSettings.theme ?? 'system';
      this.settings.language = appSettings.language ?? 'en';
    } else {
      // Defaults from services
      this.settings.theme = this.themeService.getCurrentTheme();
      this.settings.language = this.languageService.getCurrentLanguage();
    }
  }

  async onLanguageChange() {
    await this.languageService.setLanguage(this.settings.language);
    await this.saveSetting('app_settings');
  }

  async onThemeChange() {
    await this.themeService.setTheme(this.settings.theme);
    await this.saveSetting('app_settings');
  }

  onProviderChange() {
    // Reset defaults when switching providers
    this.settings.apiKey = ''; // Clear key on switch for safety/clarity
    if (this.settings.apiProvider === 'OpenAI') {
      this.settings.model = 'gpt-4o';
      // Hardcode key again if switching back to OpenAI (optional, based on previous context but safer to clear or reload)
      // For now, let's keep it clean.
    } else {
      this.settings.model = 'gemini-1.5-flash';
    }
  }

  async saveSetting(key: string) {
    if (key === 'ai_config') {
      await this.storageService.saveSetting('ai_config', {
        provider: this.settings.apiProvider,
        apiKey: this.settings.apiKey,
        model: this.settings.model
      });
    } else {
      await this.storageService.saveSetting('app_settings', {
        ocrEnabled: this.settings.ocrEnabled,
        autoCategorize: this.settings.autoCategorize,
        cloudSync: this.settings.cloudSync,
        biometricLock: this.settings.biometricLock,
        theme: this.settings.theme,
        language: this.settings.language
      });
    }
  }

  async testConnection() {
    if (!this.settings.apiKey) {
      this.showToast('Please enter an API Key first', 'warning');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: `Testing connection to ${this.settings.apiProvider}...`
    });
    await loading.present();

    try {
      const result = await this.aiService.testConnection(
        this.settings.apiProvider,
        this.settings.apiKey
      );
      await loading.dismiss();

      if (result.success) {
        this.showToast('Connection successful!', 'success');
        if (result.model) {
          this.settings.model = result.model;
        }
        this.saveSetting('ai_config'); // Save if valid
      } else {
        this.showToast(`Connection failed: ${result.message}`, 'danger');
      }
    } catch (error) {
      await loading.dismiss();
      this.showToast('Connection error occurred.', 'danger');
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
      buttons: [
        {
          side: 'end',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }

  async exportData() {
    this.showToast('Exporting data...', 'success');
    // Implement actual export logic here
  }

  async deleteData() {
    this.showToast('All data deleted', 'danger');
    // Implement actual delete logic here
  }

  async signOut() {
    this.showToast('Signed out successfully', 'success');
    // Implement actual sign out logic here
  }
}

