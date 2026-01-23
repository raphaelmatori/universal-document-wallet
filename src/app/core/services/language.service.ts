import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { StorageService } from './storage.service';

export type AppLanguage = 'en' | 'pt-br';

@Injectable({
    providedIn: 'root'
})
export class LanguageService {
    private readonly LANGUAGE_KEY = 'app_language';
    private currentLang: AppLanguage = 'en';

    constructor(
        private translate: TranslateService,
        private storageService: StorageService
    ) { }

    async initializeLanguage(): Promise<void> {
        // Set default language
        this.translate.setDefaultLang('en');

        // Load saved language
        const savedLang = await this.storageService.getSetting(this.LANGUAGE_KEY);

        if (savedLang) {
            this.currentLang = savedLang as AppLanguage;
        } else {
            // Try to detect browser/system language
            const browserLang = this.translate.getBrowserLang();
            if (browserLang && (browserLang === 'pt' || browserLang.startsWith('pt'))) {
                this.currentLang = 'pt-br';
            }
        }

        await this.setLanguage(this.currentLang);
    }

    getCurrentLanguage(): AppLanguage {
        return this.currentLang;
    }

    async setLanguage(lang: AppLanguage): Promise<void> {
        this.currentLang = lang;
        await this.translate.use(lang).toPromise();
        await this.storageService.saveSetting(this.LANGUAGE_KEY, lang);
    }
}
