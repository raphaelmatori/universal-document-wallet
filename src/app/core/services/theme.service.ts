import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { StorageService } from './storage.service';

export type AppTheme = 'light' | 'dark' | 'system';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private renderer: Renderer2;
    private currentTheme: AppTheme = 'system';
    private readonly THEME_KEY = 'app_theme';

    constructor(
        private renderFactory: RendererFactory2,
        private storageService: StorageService
    ) {
        this.renderer = this.renderFactory.createRenderer(null, null);
    }

    async initializeTheme(): Promise<void> {
        const savedTheme = await this.storageService.getSetting(this.THEME_KEY);
        if (savedTheme) {
            this.currentTheme = savedTheme;
        }
        this.applyTheme(this.currentTheme);

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            if (this.currentTheme === 'system') {
                this.applyTheme('system');
            }
        });
    }

    getCurrentTheme(): AppTheme {
        return this.currentTheme;
    }

    async setTheme(theme: AppTheme): Promise<void> {
        this.currentTheme = theme;
        await this.storageService.saveSetting(this.THEME_KEY, theme);
        this.applyTheme(theme);
    }

    private applyTheme(theme: AppTheme): void {
        const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

        if (isDark) {
            this.renderer.addClass(document.body, 'dark');
        } else {
            this.renderer.removeClass(document.body, 'dark');
        }
    }
}
