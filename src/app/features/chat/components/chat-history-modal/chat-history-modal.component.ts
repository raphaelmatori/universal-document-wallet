import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { ChatHistoryService } from '../../services/chat-history.service';
import { ChatSession } from '../../../../core/models';

@Component({
    selector: 'app-chat-history-modal',
    templateUrl: './chat-history-modal.component.html',
    styleUrls: ['./chat-history-modal.component.scss'],
    standalone: false
})
export class ChatHistoryModalComponent implements OnInit {
    sessions: ChatSession[] = [];
    loading = true;

    constructor(
        private modalController: ModalController,
        private chatHistoryService: ChatHistoryService
    ) { }

    async ngOnInit() {
        await this.loadSessions();
    }

    async loadSessions() {
        this.loading = true;
        this.sessions = await this.chatHistoryService.getSessions();
        this.loading = false;
    }

    close() {
        this.modalController.dismiss();
    }

    selectSession(session: ChatSession) {
        this.modalController.dismiss(session);
    }

    async deleteSession(event: Event, session: ChatSession) {
        event.stopPropagation();
        await this.chatHistoryService.deleteSession(session.id);
        await this.loadSessions();
    }

    formatDate(date: Date): string {
        return new Date(date).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
}
