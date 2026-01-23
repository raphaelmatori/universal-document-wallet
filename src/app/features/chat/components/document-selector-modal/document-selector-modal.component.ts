import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Document } from '../../../../core/models';
import { ChatHistoryService } from '../../services/chat-history.service';

@Component({
    selector: 'app-document-selector-modal',
    templateUrl: './document-selector-modal.component.html',
    styleUrls: ['./document-selector-modal.component.scss'],
    standalone: false
})
export class DocumentSelectorModalComponent implements OnInit {
    @Input() documents: Document[] = [];
    @Input() selectedDocumentIds: string[] = [];
    @Input() currentSessionId: string | null = null;

    private selectedIds: string[] = [];

    constructor(
        private modalController: ModalController,
        private chatHistoryService: ChatHistoryService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.selectedIds = [...this.selectedDocumentIds];
    }

    isSelected(docId: string): boolean {
        return this.selectedIds.includes(docId);
    }

    async toggleDocument(doc: Document) {
        const index = this.selectedIds.indexOf(doc.id);
        if (index > -1) {
            this.selectedIds.splice(index, 1);
        } else {
            this.selectedIds.push(doc.id);
        }

        // 1. Refresh visual state in modal instantly
        this.cdr.detectChanges();

        // 2. Reflect immediately in the background UI if we have a session
        if (this.currentSessionId) {
            await this.chatHistoryService.updateSession(this.currentSessionId, {
                contextDocumentIds: [...this.selectedIds]
            });
        }
    }

    done() {
        const selectedDocs = this.documents.filter(d => this.selectedIds.includes(d.id));
        this.modalController.dismiss(selectedDocs);
    }

    cancel() {
        this.modalController.dismiss();
    }
}
