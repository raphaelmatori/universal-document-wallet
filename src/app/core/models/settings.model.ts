export interface AppSettings {
    // AI Configuration
    llmProvider: LLMProvider;
    apiKey: string;
    model: string;

    // Document Settings
    ocrEnabled: boolean;
    autoCategorize: boolean;
    cloudSyncEnabled: boolean;

    // Security
    biometricEnabled: boolean;
    autoLockTimeout: number; // minutes

    // UI
    darkMode: boolean;
    language: string;
}

export enum LLMProvider {
    OPENAI = 'openai',
    AZURE = 'azure',
    ANTHROPIC = 'anthropic',
    GOOGLE = 'google'
}

export interface LLMConfig {
    provider: LLMProvider;
    apiKey: string;
    model: string;
    baseUrl?: string;
    temperature?: number;
    maxTokens?: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
    llmProvider: LLMProvider.OPENAI,
    apiKey: '',
    model: 'gpt-4',
    ocrEnabled: false,
    autoCategorize: true,
    cloudSyncEnabled: false,
    biometricEnabled: false,
    autoLockTimeout: 5,
    darkMode: false,
    language: 'en'
};
