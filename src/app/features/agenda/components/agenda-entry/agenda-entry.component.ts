import { Component, Input, Output, EventEmitter } from '@angular/core';
import { AgendaEntry, AgendaEntryType } from '../../../../core/models/agenda.model';

@Component({
    selector: 'app-agenda-entry',
    templateUrl: './agenda-entry.component.html',
    styleUrls: ['./agenda-entry.component.scss'],
    standalone: false
})
export class AgendaEntryComponent {
    @Input() entry!: AgendaEntry;
    @Input() animationDelay = '0s';
    @Input() noBorder = false;
    @Input() transparent = false;

    @Output() clicked = new EventEmitter<AgendaEntry>();
    @Output() delete = new EventEmitter<AgendaEntry>();

    getIcon(): string {
        switch (this.entry.type) {
            case AgendaEntryType.CONTACT: return 'person-outline';
            case AgendaEntryType.ACCOUNT: return 'key-outline';
            case AgendaEntryType.ADDRESS: return 'map-outline';
            default: return 'bookmark-outline';
        }
    }

    onClick() {
        this.clicked.emit(this.entry);
    }

    onDelete(event: Event) {
        event.stopPropagation();
        this.delete.emit(this.entry);
    }
}
