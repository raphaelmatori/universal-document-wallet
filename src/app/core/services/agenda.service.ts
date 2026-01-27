import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { StorageService } from './storage.service';
import { AgendaEntry, AgendaEntryType } from '../models/agenda.model';

@Injectable({
    providedIn: 'root'
})
export class AgendaService {
    private entriesSubject = new BehaviorSubject<AgendaEntry[]>([]);
    public entries$: Observable<AgendaEntry[]> = this.entriesSubject.asObservable();

    constructor(private storageService: StorageService) { }

    async loadEntries(type?: AgendaEntryType) {
        try {
            const entries = await this.storageService.getAgendaEntries(type);
            this.entriesSubject.next(entries);
        } catch (error) {
            console.error('Error loading agenda entries:', error);
        }
    }

    async addEntry(entry: Omit<AgendaEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
        const newEntry: AgendaEntry = {
            ...entry,
            id: uuidv4(),
            createdAt: new Date(),
            updatedAt: new Date()
        };

        await this.storageService.saveAgendaEntry(newEntry);
        await this.loadEntries(); // Refresh
        return newEntry.id;
    }

    async updateEntry(id: string, updates: Partial<Omit<AgendaEntry, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> {
        const entries = this.entriesSubject.getValue();
        const existing = entries.find(e => e.id === id);
        if (!existing) return;

        const updatedEntry: AgendaEntry = {
            ...existing,
            ...updates,
            updatedAt: new Date()
        };

        await this.storageService.saveAgendaEntry(updatedEntry);
        await this.loadEntries(); // Refresh
    }

    async deleteEntry(id: string): Promise<void> {
        await this.storageService.deleteAgendaEntry(id);
        await this.loadEntries(); // Refresh
    }
}
