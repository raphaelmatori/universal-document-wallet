import { Component, OnInit } from '@angular/core';
import { StorageService } from './core/services/storage.service';
import { SettingsService } from './core/services/settings.service';
import { ThemeService } from './core/services/theme.service';
import { LanguageService } from './core/services/language.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  initialized = false;

  constructor(
    private storageService: StorageService,
    private settingsService: SettingsService,
    private themeService: ThemeService,
    private languageService: LanguageService
  ) { }

  async ngOnInit() {
    try {
      // Initialize theme and language early
      await this.themeService.initializeTheme();
      await this.languageService.initializeLanguage();

      // Initialize database
      await this.storageService.initDatabase();

      // Simulate a small delay to ensure everything is ready and show loading screen briefly
      await new Promise(resolve => setTimeout(resolve, 1000));

      this.initialized = true;
      console.log('App initialized successfully');
    } catch (error) {
      console.error('Error initializing app:', error);
      // Even on error, we might want to let the app try to render or show error state
      this.initialized = true;
    }
  }
}
