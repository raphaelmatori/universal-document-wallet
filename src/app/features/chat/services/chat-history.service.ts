import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { ChatMessage, ChatSession } from '../../../core/models';
import { StorageService } from '../../../core/services';

@Injectable({
    providedIn: 'root'
})
export class ChatHistoryService {
    private currentSessionSubject = new BehaviorSubject<ChatSession | null>(null);
    public currentSession$ = this.currentSessionSubject.asObservable();

    private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
    public messages$ = this.messagesSubject.asObservable();

    constructor(private storageService: StorageService) { }

    async getSessions(): Promise<ChatSession[]> {
        return await this.storageService.getChatSessions();
    }

    async loadSession(sessionId: string): Promise<ChatSession | null> {
        const session = await this.storageService.getChatSessionById(sessionId);
        if (session) {
            this.currentSessionSubject.next(session);
            await this.loadMessages(sessionId);
        }
        return session;
    }

    async updateSession(sessionId: string, updates: Partial<ChatSession>): Promise<void> {
        const session = await this.storageService.getChatSessionById(sessionId);
        if (session) {
            const updatedSession = {
                ...session,
                ...updates,
                updatedAt: new Date()
            };
            await this.storageService.saveChatSession(updatedSession);

            // Update currentSession if it's the one being updated
            if (this.currentSessionSubject.value?.id === sessionId) {
                this.currentSessionSubject.next(updatedSession);
            }
        }
    }

    async createSession(title: string, documentIds: string[]): Promise<ChatSession> {
        const session: ChatSession = {
            id: uuidv4(),
            title: title || 'New Chat',
            contextDocumentIds: documentIds,
            updatedAt: new Date(),
            createdAt: new Date()
        };

        await this.storageService.saveChatSession(session);
        this.currentSessionSubject.next(session);
        this.messagesSubject.next([]);
        return session;
    }

    async addMessage(
        sessionId: string,
        role: 'user' | 'assistant',
        content: string,
        contextDocumentIds?: string[],
        citations?: any[]
    ): Promise<ChatMessage> {
        const message: ChatMessage = {
            id: uuidv4(),
            sessionId,
            role,
            content,
            contextDocumentIds,
            citations,
            createdAt: new Date()
        };

        await this.storageService.saveChatMessage(message);

        // If it's the current session, update message list
        const currentSession = this.currentSessionSubject.value;
        if (currentSession && currentSession.id === sessionId) {
            const currentMessages = this.messagesSubject.value;
            this.messagesSubject.next([...currentMessages, message]);
        }

        return message;
    }

    async getMessages(sessionId: string): Promise<ChatMessage[]> {
        return await this.storageService.getChatMessages(sessionId);
    }

    async deleteSession(sessionId: string): Promise<void> {
        await this.storageService.deleteChatSession(sessionId);
        if (this.currentSessionSubject.value?.id === sessionId) {
            this.currentSessionSubject.next(null);
            this.messagesSubject.next([]);
        }
    }

    async clearAllHistory(): Promise<void> {
        await this.storageService.clearChatHistory();
        this.currentSessionSubject.next(null);
        this.messagesSubject.next([]);
    }

    async getMessageCount(): Promise<number> {
        return await this.storageService.getChatMessageCount();
    }

    async getSessionCount(): Promise<number> {
        return await this.storageService.getChatSessionCount();
    }

    private async loadMessages(sessionId: string): Promise<void> {
        try {
            const messages = await this.getMessages(sessionId);
            this.messagesSubject.next(messages);
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    }
}
