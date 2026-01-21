import { Injectable } from '@angular/core';
import { ChatMessage, ChatResponse, Citation, DocumentContext } from '../../../core/models';
import { LLMConfig, LLMProvider } from '../../../core/models';

@Injectable({
    providedIn: 'root'
})
export class LlmService {
    private config: LLMConfig = {
        provider: LLMProvider.OPENAI,
        apiKey: '',
        model: 'gpt-4',
        temperature: 0.7,
        maxTokens: 1000
    };

    constructor() { }

    setConfig(config: Partial<LLMConfig>): void {
        this.config = { ...this.config, ...config };
    }

    getConfig(): LLMConfig {
        return { ...this.config };
    }

    async sendMessage(message: string, context?: DocumentContext[]): Promise<ChatResponse> {
        if (!this.config.apiKey) {
            throw new Error('API key not configured');
        }

        try {
            const systemPrompt = context && context.length > 0
                ? this.buildSystemPrompt(context)
                : 'You are a helpful assistant for managing and understanding documents.';

            const response = await this.callAPI(message, systemPrompt);
            const citations = this.extractCitations(response, context || []);

            return {
                content: response,
                citations
            };
        } catch (error) {
            console.error('Error sending message to LLM:', error);
            throw error;
        }
    }

    async testConnection(): Promise<boolean> {
        try {
            await this.sendMessage('Hello', []);
            return true;
        } catch (error) {
            return false;
        }
    }

    private buildSystemPrompt(contexts: DocumentContext[]): string {
        let prompt = 'You are a helpful assistant. Use the following documents as context to answer questions:\n\n';

        contexts.forEach((ctx, index) => {
            prompt += `Document ${index + 1}: ${ctx.title}\n`;
            prompt += `Content: ${ctx.content.substring(0, 2000)}...\n\n`;
        });

        prompt += 'When answering, cite the document by mentioning its title in your response.';

        return prompt;
    }

    private async callAPI(message: string, systemPrompt: string): Promise<string> {
        switch (this.config.provider) {
            case LLMProvider.OPENAI:
                return await this.callOpenAI(message, systemPrompt);
            case LLMProvider.AZURE:
                return await this.callAzureOpenAI(message, systemPrompt);
            case LLMProvider.ANTHROPIC:
                return await this.callAnthropic(message, systemPrompt);
            case LLMProvider.GOOGLE:
                return await this.callGoogle(message, systemPrompt);
            default:
                throw new Error(`Unsupported provider: ${this.config.provider}`);
        }
    }

    private async callOpenAI(message: string, systemPrompt: string): Promise<string> {
        const url = this.config.baseUrl || 'https://api.openai.com/v1/chat/completions';

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({
                model: this.config.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message }
                ],
                temperature: this.config.temperature,
                max_tokens: this.config.maxTokens
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'API request failed');
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    private async callAzureOpenAI(message: string, systemPrompt: string): Promise<string> {
        if (!this.config.baseUrl) {
            throw new Error('Azure base URL not configured');
        }

        const response = await fetch(this.config.baseUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': this.config.apiKey
            },
            body: JSON.stringify({
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message }
                ],
                temperature: this.config.temperature,
                max_tokens: this.config.maxTokens
            })
        });

        if (!response.ok) {
            throw new Error('Azure API request failed');
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    private async callAnthropic(message: string, systemPrompt: string): Promise<string> {
        const url = this.config.baseUrl || 'https://api.anthropic.com/v1/messages';

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.config.apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: this.config.model,
                max_tokens: this.config.maxTokens,
                messages: [
                    { role: 'user', content: `${systemPrompt}\n\n${message}` }
                ]
            })
        });

        if (!response.ok) {
            throw new Error('Anthropic API request failed');
        }

        const data = await response.json();
        return data.content[0].text;
    }

    private async callGoogle(message: string, systemPrompt: string): Promise<string> {
        const url = this.config.baseUrl ||
            `https://generativelanguage.googleapis.com/v1/models/${this.config.model}:generateContent?key=${this.config.apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `${systemPrompt}\n\n${message}`
                    }]
                }],
                generationConfig: {
                    temperature: this.config.temperature,
                    maxOutputTokens: this.config.maxTokens
                }
            })
        });

        if (!response.ok) {
            throw new Error('Google API request failed');
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }

    private extractCitations(content: string, contexts: DocumentContext[]): Citation[] {
        const citations: Citation[] = [];

        // Look for document titles mentioned in the response
        contexts.forEach(ctx => {
            if (content.includes(ctx.title)) {
                // Find the snippet around the mention
                const index = content.indexOf(ctx.title);
                const start = Math.max(0, index - 50);
                const end = Math.min(content.length, index + ctx.title.length + 50);
                const snippet = content.substring(start, end);

                citations.push({
                    documentId: ctx.documentId,
                    documentTitle: ctx.title,
                    snippet: snippet.trim()
                });
            }
        });

        return citations;
    }
}
