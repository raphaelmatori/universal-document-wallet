import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Document, DocumentFilter, DocumentCategory, ChatSession, DocumentType } from '../models';
import { ChatMessage } from '../models';
import { FileService } from './file.service';

@Injectable({
    providedIn: 'root'
})
export class StorageService {
    private sqlite: SQLiteConnection;
    private db: SQLiteDBConnection | null = null;
    private readonly DB_NAME = 'document_vault';

    constructor(private fileService: FileService) {
        this.sqlite = new SQLiteConnection(CapacitorSQLite);
    }

    async initDatabase(): Promise<void> {
        try {
            const isWeb = Capacitor.getPlatform() === 'web';
            if (isWeb) {
                try {
                    await this.sqlite.initWebStore();
                } catch (err: any) {
                    // Ignore error if directory already exists
                    if (err.message && err.message.includes('already exist')) {
                        console.log('Web store directory already exists, continuing...');
                    } else {
                        throw err;
                    }
                }
            }

            // Create connection
            this.db = await this.sqlite.createConnection(
                this.DB_NAME,
                false,
                'no-encryption',
                1,
                false
            );

            // Open database
            await this.db.open();

            // Create tables
            await this.createTables();

            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Error initializing database:', error);
            throw error;
        }
    }

    private async createTables(): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        // Documents table
        await this.db.execute(`
      CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        issuer TEXT,
        date TEXT,
        type TEXT NOT NULL DEFAULT 'document',
        category TEXT NOT NULL,
        tags TEXT,
        file_path TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        thumbnail_path TEXT,
        is_favorite INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

        // Chat sessions table
        await this.db.execute(`
      CREATE TABLE IF NOT EXISTS chat_sessions (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        context_document_ids TEXT,
        last_message TEXT,
        updated_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

        // Chat messages table
        await this.db.execute(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        context_document_ids TEXT,
        citations TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
      );
    `);

        // Agenda table
        await this.db.execute(`
      CREATE TABLE IF NOT EXISTS agenda (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        name TEXT,
        phone_number TEXT,
        email TEXT,
        address TEXT,
        maps_location TEXT,
        username TEXT,
        password TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

        // Create indexes for better performance
        await this.db.execute(`
      CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);
    `);

        await this.db.execute(`
      CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at DESC);
    `);

        await this.db.execute(`
      CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
    `);

        await this.db.execute(`
      CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at DESC);
    `);

        await this.db.execute(`
      CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated_at ON chat_sessions(updated_at DESC);
    `);

        await this.db.execute(`
      CREATE INDEX IF NOT EXISTS idx_agenda_type ON agenda(type);
    `);

        await this.db.execute(`
      CREATE INDEX IF NOT EXISTS idx_agenda_created_at ON agenda(created_at DESC);
    `);

        // Run migrations for existing databases
        await this.runMigrations();
    }

    private async runMigrations(): Promise<void> {
        if (!this.db) return;

        try {
            // Check if 'type' column exists in 'documents' table
            const tableInfo = await this.db.query("PRAGMA table_info(documents)");
            const columns = tableInfo.values || [];
            const hasTypeColumn = columns.some((col: any) => col.name === 'type');

            if (!hasTypeColumn) {
                console.log("Migrating database: Adding 'type' column to 'documents' table");
                await this.db.execute("ALTER TABLE documents ADD COLUMN type TEXT NOT NULL DEFAULT 'document'");
            }
        } catch (error) {
            console.warn('Migration error (might be expected if table doesn\'t exist yet):', error);
        }
    }



    // Document operations
    async saveDocument(doc: Document): Promise<string> {
        if (!this.db) throw new Error('Database not initialized');

        const query = `
      INSERT INTO documents (
        id, title, issuer, date, type, category, tags, file_path, file_size,
        thumbnail_path, is_favorite, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const values = [
            doc.id,
            doc.title,
            doc.issuer || null,
            doc.date ? doc.date.toISOString() : null,
            doc.type,
            doc.category,
            JSON.stringify(doc.tags),
            doc.filePath,
            doc.fileSize,
            doc.thumbnailPath || null,
            doc.isFavorite ? 1 : 0,
            doc.createdAt.toISOString(),
            doc.updatedAt.toISOString()
        ];

        await this.db.run(query, values);
        await this.persistWebData();
        return doc.id;
    }

    async getDocuments(filter?: DocumentFilter): Promise<Document[]> {
        if (!this.db) throw new Error('Database not initialized');

        let query = 'SELECT * FROM documents WHERE 1=1';
        const values: any[] = [];

        if (filter?.type) {
            query += ' AND type = ?';
            values.push(filter.type);
        }

        if (filter?.category) {
            query += ' AND category = ?';
            values.push(filter.category);
        }

        if (filter?.searchQuery) {
            query += ' AND (title LIKE ? OR issuer LIKE ?)';
            const searchTerm = `%${filter.searchQuery}%`;
            values.push(searchTerm, searchTerm);
        }

        if (filter?.dateFrom) {
            query += ' AND date >= ?';
            values.push(filter.dateFrom.toISOString());
        }

        if (filter?.dateTo) {
            query += ' AND date <= ?';
            values.push(filter.dateTo.toISOString());
        }

        query += ' ORDER BY created_at DESC';

        const result = await this.db.query(query, values);
        return await this.mapToDocuments(result.values || []);
    }

    async getDocumentById(id: string): Promise<Document | null> {
        if (!this.db) throw new Error('Database not initialized');

        const result = await this.db.query('SELECT * FROM documents WHERE id = ?', [id]);
        const docs = await this.mapToDocuments(result.values || []);
        return docs.length > 0 ? docs[0] : null;
    }

    async updateDocument(id: string, updates: Partial<Document>): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        const fields: string[] = [];
        const values: any[] = [];

        if (updates.title !== undefined) {
            fields.push('title = ?');
            values.push(updates.title);
        }
        if (updates.issuer !== undefined) {
            fields.push('issuer = ?');
            values.push(updates.issuer);
        }
        if (updates.date !== undefined) {
            fields.push('date = ?');
            values.push(updates.date ? updates.date.toISOString() : null);
        }
        if (updates.type !== undefined) {
            fields.push('type = ?');
            values.push(updates.type);
        }
        if (updates.category !== undefined) {
            fields.push('category = ?');
            values.push(updates.category);
        }
        if (updates.tags !== undefined) {
            fields.push('tags = ?');
            values.push(JSON.stringify(updates.tags));
        }
        if (updates.isFavorite !== undefined) {
            fields.push('is_favorite = ?');
            values.push(updates.isFavorite ? 1 : 0);
        }

        fields.push('updated_at = ?');
        values.push(new Date().toISOString());

        values.push(id);

        const query = `UPDATE documents SET ${fields.join(', ')} WHERE id = ?`;
        await this.db.run(query, values);
        await this.persistWebData();
    }

    async deleteDocument(id: string): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');
        await this.db.run('DELETE FROM documents WHERE id = ?', [id]);
        await this.persistWebData();
    }

    async getDocumentCount(): Promise<number> {
        if (!this.db) throw new Error('Database not initialized');
        const result = await this.db.query('SELECT COUNT(*) as count FROM documents');
        return result.values?.[0]?.count || 0;
    }

    // Chat operations
    async saveChatSession(session: ChatSession): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        const query = `
      INSERT INTO chat_sessions (
        id, title, context_document_ids, last_message, updated_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        context_document_ids = excluded.context_document_ids,
        last_message = excluded.last_message,
        updated_at = excluded.updated_at
    `;

        const values = [
            session.id,
            session.title,
            JSON.stringify(session.contextDocumentIds),
            session.lastMessage || null,
            session.updatedAt.toISOString(),
            session.createdAt.toISOString()
        ];

        await this.db.run(query, values);
        await this.persistWebData();
    }

    async getChatSessions(): Promise<ChatSession[]> {
        if (!this.db) throw new Error('Database not initialized');
        const result = await this.db.query('SELECT * FROM chat_sessions ORDER BY updated_at DESC');
        return this.mapToChatSessions(result.values || []);
    }

    async getChatSessionById(id: string): Promise<ChatSession | null> {
        if (!this.db) throw new Error('Database not initialized');
        const result = await this.db.query('SELECT * FROM chat_sessions WHERE id = ?', [id]);
        const sessions = this.mapToChatSessions(result.values || []);
        return sessions.length > 0 ? sessions[0] : null;
    }

    async deleteChatSession(id: string): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');
        await this.db.run('DELETE FROM chat_sessions WHERE id = ?', [id]);
        await this.persistWebData();
    }

    // Chat message operations
    async saveChatMessage(message: ChatMessage): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        const query = `
      INSERT INTO chat_messages (
        id, session_id, role, content, context_document_ids, citations, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

        const values = [
            message.id,
            message.sessionId,
            message.role,
            message.content,
            message.contextDocumentIds ? JSON.stringify(message.contextDocumentIds) : null,
            message.citations ? JSON.stringify(message.citations) : null,
            message.createdAt.toISOString()
        ];

        await this.db.run(query, values);

        // Update session's last message and updated_at
        await this.db.run(
            'UPDATE chat_sessions SET last_message = ?, updated_at = ? WHERE id = ?',
            [message.content.substring(0, 100), message.createdAt.toISOString(), message.sessionId]
        );

        await this.persistWebData();
    }

    async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
        if (!this.db) throw new Error('Database not initialized');

        const query = 'SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC';
        const result = await this.db.query(query, [sessionId]);

        return this.mapToChatMessages(result.values || []);
    }

    async getChatMessageCount(): Promise<number> {
        if (!this.db) throw new Error('Database not initialized');
        const result = await this.db.query('SELECT COUNT(*) as count FROM chat_messages');
        return result.values?.[0]?.count || 0;
    }

    async getChatSessionCount(): Promise<number> {
        if (!this.db) throw new Error('Database not initialized');
        const result = await this.db.query('SELECT COUNT(*) as count FROM chat_sessions');
        return result.values?.[0]?.count || 0;
    }

    async clearChatHistory(): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');
        await this.db.run('DELETE FROM chat_messages');
        await this.db.run('DELETE FROM chat_sessions');
        await this.persistWebData();
    }

    // Agenda operations
    async saveAgendaEntry(entry: any): Promise<string> {
        if (!this.db) throw new Error('Database not initialized');

        const query = `
      INSERT INTO agenda (
        id, type, title, name, phone_number, email, address, maps_location,
        username, password, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        type = excluded.type,
        title = excluded.title,
        name = excluded.name,
        phone_number = excluded.phone_number,
        email = excluded.email,
        address = excluded.address,
        maps_location = excluded.maps_location,
        username = excluded.username,
        password = excluded.password,
        notes = excluded.notes,
        updated_at = excluded.updated_at
    `;

        const values = [
            entry.id,
            entry.type,
            entry.title,
            entry.name || null,
            entry.phoneNumber || null,
            entry.email || null,
            entry.address || null,
            entry.mapsLocation || null,
            entry.username || null,
            entry.password || null,
            entry.notes || null,
            entry.createdAt instanceof Date ? entry.createdAt.toISOString() : new Date(entry.createdAt).toISOString(),
            entry.updatedAt instanceof Date ? entry.updatedAt.toISOString() : new Date(entry.updatedAt).toISOString()
        ];

        await this.db.run(query, values);
        await this.persistWebData();
        return entry.id;
    }

    async getAgendaEntries(type?: string): Promise<any[]> {
        if (!this.db) throw new Error('Database not initialized');

        let query = 'SELECT * FROM agenda';
        const values: any[] = [];

        if (type && type !== 'all') {
            query += ' WHERE type = ?';
            values.push(type);
        }

        query += ' ORDER BY created_at DESC';

        const result = await this.db.query(query, values);
        return (result.values || []).map(row => ({
            id: row.id,
            type: row.type,
            title: row.title,
            name: row.name,
            phoneNumber: row.phone_number,
            email: row.email,
            address: row.address,
            mapsLocation: row.maps_location,
            username: row.username,
            password: row.password,
            notes: row.notes,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
        }));
    }

    async deleteAgendaEntry(id: string): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');
        await this.db.run('DELETE FROM agenda WHERE id = ?', [id]);
        await this.persistWebData();
    }

    // Settings operations (using Capacitor Preferences)
    async saveSetting(key: string, value: any): Promise<void> {
        await Preferences.set({
            key,
            value: JSON.stringify(value)
        });
    }

    async getSetting(key: string): Promise<any> {
        const { value } = await Preferences.get({ key });
        return value ? JSON.parse(value) : null;
    }

    async clearAllData(): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        await this.db.run('DELETE FROM documents');
        await this.db.run('DELETE FROM chat_messages');
        await Preferences.clear();
        await this.persistWebData();
    }

    private async persistWebData(): Promise<void> {
        if (Capacitor.getPlatform() === 'web') {
            await this.sqlite.saveToStore(this.DB_NAME);
        }
    }

    // Helper methods
    private async mapToDocuments(rows: any[]): Promise<Document[]> {
        const documents: Document[] = [];
        for (const row of rows) {
            const thumbnailPath = row.thumbnail_path;
            let thumbnailUrl: string | undefined;
            if (thumbnailPath) {
                thumbnailUrl = await this.fileService.getDisplayUrl(thumbnailPath);
            }

            const filePath = row.file_path;
            let fileUrl: string | undefined;
            if (filePath) {
                fileUrl = await this.fileService.getDisplayUrl(filePath);
            }

            documents.push({
                id: row.id,
                title: row.title,
                issuer: row.issuer,
                date: row.date ? new Date(row.date) : undefined,
                type: (row.type as DocumentType) || DocumentType.DOCUMENT,
                category: row.category,
                tags: row.tags ? JSON.parse(row.tags) : [],
                filePath: filePath,
                fileSize: row.file_size,
                thumbnailPath: thumbnailPath,
                fileUrl: fileUrl,
                thumbnailUrl: thumbnailUrl,
                isFavorite: row.is_favorite === 1,
                createdAt: new Date(row.created_at),
                updatedAt: new Date(row.updated_at)
            });
        }
        return documents;
    }

    private mapToChatMessages(rows: any[]): ChatMessage[] {
        return rows.map(row => ({
            id: row.id,
            sessionId: row.session_id,
            role: row.role,
            content: row.content,
            contextDocumentIds: row.context_document_ids ? JSON.parse(row.context_document_ids) : undefined,
            citations: row.citations ? JSON.parse(row.citations) : undefined,
            createdAt: new Date(row.created_at)
        }));
    }

    private mapToChatSessions(rows: any[]): ChatSession[] {
        return rows.map(row => ({
            id: row.id,
            title: row.title,
            contextDocumentIds: row.context_document_ids ? JSON.parse(row.context_document_ids) : [],
            lastMessage: row.last_message,
            updatedAt: new Date(row.updated_at),
            createdAt: new Date(row.created_at)
        }));
    }
}
