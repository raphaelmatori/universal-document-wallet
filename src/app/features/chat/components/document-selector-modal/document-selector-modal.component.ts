import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Document } from '../../../../core/models';

@Component({
    selector: 'app-document-selector-modal',
    templateUrl: './document-selector-modal.component.html',
    styleUrls: ['./document-selector-modal.component.scss'],
    standalone: false
})
export class DocumentSelectorModalComponent implements OnInit {
    @Input() documents: Document[] = [];
    @Input() selectedDocumentIds: string[] = [];

    private selectedIds: Set<string> = new Set();

    constructor(private modalController: ModalController) { }

    ngOnInit() {
        this.selectedIds = new Set(this.selectedDocumentIds);
    }

    isSelected(docId: string): boolean {
        return this.selectedIds.has(docId);
    }

    toggleDocument(doc: Document) {
        if (this.selectedIds.has(doc.id)) {
            this.selectedIds.delete(doc.id);
        } else {
            this.selectedIds.add(doc.id);
        }
    }

    cancel() {
        this.modalController.dismiss(null);
    }

    apply() {
        const selectedDocs = this.documents.filter(doc => this.selectedIds.has(doc.id));
        this.modalController.dismiss(selectedDocs);
    }
}
