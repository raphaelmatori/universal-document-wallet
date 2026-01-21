import { Document } from './document.model';

export interface ChatMessage {
    id: string;
    sessionId: string;
    role: 'user' | 'assistant';
    content: string;
    contextDocumentIds?: string[];
    citations?: Citation[];
    createdAt: Date;
}

export interface ChatSession {
    id: string;
    title: string;
    contextDocumentIds: string[];
    lastMessage?: string;
    updatedAt: Date;
    createdAt: Date;
}

export interface Citation {
    documentId: string;
    documentTitle: string;
    snippet: string;
    pageNumber?: number;
}

export interface ChatResponse {
    content: string;
    citations: Citation[];
}

export interface DocumentContext {
    documentId: string;
    title: string;
    content: string; // Extracted or chunked text
}

export interface ChatHistory {
    session: ChatSession;
    messages: ChatMessage[];
}
