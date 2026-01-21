import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';

export type AIProvider = 'OpenAI' | 'Gemini';

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    attachments?: { data: string; mimeType: string }[];
}

@Injectable({
    providedIn: 'root'
})
export class AIService {
    private readonly OPENAI_API_URL = 'https://api.openai.com/v1';
    private readonly GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

    constructor(private storageService: StorageService) { }

    async testConnection(provider: AIProvider, apiKey: string): Promise<{ success: boolean; message?: string; model?: string }> {
        if (provider === 'OpenAI') {
            return this.testOpenAI(apiKey);
        } else {
            return this.testGemini(apiKey);
        }
    }

    async generateResponse(messages: ChatMessage[], provider?: AIProvider, apiKey?: string): Promise<string> {
        const aiConfig = await this.storageService.getSetting('ai_config');
        const activeProvider = provider || aiConfig?.provider || 'OpenAI';
        const key = apiKey || aiConfig?.apiKey;

        if (!key) throw new Error(`${activeProvider} API Key not found`);

        if (activeProvider === 'OpenAI') {
            return this.generateOpenAIResponse(messages, key, aiConfig?.model || 'gpt-3.5-turbo');
        } else {
            // Default to flash if legacy model provided
            const model = aiConfig?.model || 'gemini-1.5-flash';
            const targetModel = model === 'gemini-pro' ? 'gemini-1.5-flash' : model;
            return this.generateGeminiResponse(messages, key, targetModel);
        }
    }

    async getActiveProvider(): Promise<AIProvider> {
        const aiConfig = await this.storageService.getSetting('ai_config');
        return aiConfig?.provider || 'OpenAI';
    }

    // OpenAI Logic
    private async testOpenAI(apiKey: string): Promise<{ success: boolean; message?: string; model?: string }> {
        try {
            const response = await fetch(`${this.OPENAI_API_URL}/models`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${apiKey}` }
            });

            if (response.status === 200) return { success: true };

            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.error?.message || `API Error: ${response.statusText}`;
            return { success: false, message: errorMessage };
        } catch (error: any) {
            return { success: false, message: error.message || 'Network error' };
        }
    }

    private async generateOpenAIResponse(messages: ChatMessage[], apiKey: string, model: string): Promise<string> {
        try {
            const response = await fetch(`${this.OPENAI_API_URL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'OpenAI API Error');
            }

            const data = await response.json();
            return data.choices[0]?.message?.content || 'No response.';
        } catch (error) {
            console.error('OpenAI Error:', error);
            throw error;
        }
    }

    // Gemini Logic
    private async testGemini(apiKey: string): Promise<{ success: boolean; message?: string; model?: string }> {
        try {
            // 1. List available models
            const listResponse = await fetch(`${this.GEMINI_API_URL}?key=${apiKey}`);

            if (listResponse.status !== 200) {
                const errorData = await listResponse.json().catch(() => ({}));
                return {
                    success: false,
                    message: errorData.error?.message || `ListModels Failed: ${listResponse.statusText}`
                };
            }

            const listData = await listResponse.json();
            const models = listData.models || [];

            // 2. Find valid models supporting generateContent
            const validModels = models.filter((m: any) =>
                m.supportedGenerationMethods &&
                m.supportedGenerationMethods.includes('generateContent')
            );

            if (validModels.length === 0) {
                return { success: false, message: 'No models found supporting generateContent' };
            }

            // 3. Sort models by preference (Flash -> Pro -> others)
            const sortedModels = validModels.sort((a: any, b: any) => {
                const getScore = (name: string) => {
                    if (name.includes('gemini-1.5-flash')) return 3;
                    if (name.includes('gemini-1.5-pro')) return 2;
                    if (name.includes('gemini-pro')) return 1;
                    return 0;
                };
                return getScore(b.name) - getScore(a.name);
            });

            // 4. Try each model until one works
            let lastError = 'No models worked';

            for (const model of sortedModels) {
                const modelName = model.name.replace('models/', '');
                try {
                    const response = await fetch(`${this.GEMINI_API_URL}/${modelName}:generateContent?key=${apiKey}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            contents: [{ parts: [{ text: 'Hello' }] }]
                        })
                    });

                    if (response.status === 200) {
                        return { success: true, model: modelName };
                    }

                    const errorData = await response.json().catch(() => ({}));
                    lastError = errorData.error?.message || `Error with ${modelName}: ${response.statusText}`;
                    console.warn(`Gemini model ${modelName} failed: ${lastError}`);
                } catch (err: any) {
                    lastError = err.message || `Network error with ${modelName}`;
                    console.warn(`Gemini model ${modelName} failed: ${lastError}`);
                }
            }

            // If we get here, all models failed
            return { success: false, message: `All valid models failed. Last error: ${lastError}` };

        } catch (error: any) {
            return { success: false, message: error.message || 'Network error' };
        }
    }

    private async generateGeminiResponse(messages: ChatMessage[], apiKey: string, model: string): Promise<string> {
        try {
            // Map OpenAI-style messages to Gemini format
            // Gemini uses 'user' and 'model' roles. 'assistant' -> 'model'.
            const contents = messages.map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [
                    { text: m.content },
                    ...(m.attachments || []).map(a => ({
                        inline_data: {
                            data: a.data,
                            mime_type: a.mimeType
                        }
                    }))
                ]
            }));

            // NOTE: Gemini API (rest) requires alternating user/model turns starting with user? 
            // Safe bet: just send the last user message + context if flexible, 
            // but for chat history, we strictly map. 
            // System instructions are in beta or specific format. For now we treat system as user or skip.

            const response = await fetch(`${this.GEMINI_API_URL}/${model}:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'Gemini API Error');
            }

            const data = await response.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            return text || 'No response.';
        } catch (error) {
            console.error('Gemini Error:', error);
            throw error;
        }
    }
}
