import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AgendaService } from '../../../../core/services/agenda.service';
import { AgendaEntry, AgendaEntryType } from '../../../../core/models/agenda.model';

@Component({
    selector: 'app-agenda-modal',
    templateUrl: './agenda-modal.component.html',
    styleUrls: ['./agenda-modal.component.scss'],
    standalone: false
})
export class AgendaModalComponent implements OnInit {
    @Input() entry?: AgendaEntry;

    isEdit = false;
    entryData: any = {
        title: '',
        type: AgendaEntryType.CONTACT,
        name: '',
        phoneNumber: '',
        email: '',
        address: '',
        mapsLocation: '',
        username: '',
        password: '',
        notes: ''
    };

    types = [
        { labelKey: 'AGENDA.TYPES.CONTACT', value: AgendaEntryType.CONTACT },
        { labelKey: 'AGENDA.TYPES.ACCOUNT', value: AgendaEntryType.ACCOUNT },
        { labelKey: 'AGENDA.TYPES.ADDRESS', value: AgendaEntryType.ADDRESS },
        { labelKey: 'AGENDA.TYPES.OTHER', value: AgendaEntryType.OTHER }
    ];

    constructor(
        private modalController: ModalController,
        private agendaService: AgendaService
    ) { }

    ngOnInit() {
        if (this.entry) {
            this.isEdit = true;
            this.entryData = { ...this.entry };
        }
    }

    dismiss() {
        this.modalController.dismiss();
    }

    async save() {
        if (!this.entryData.title) return;

        if (this.isEdit && this.entry) {
            await this.agendaService.updateEntry(this.entry.id, this.entryData);
        } else {
            await this.agendaService.addEntry(this.entryData);
        }

        this.modalController.dismiss(true);
    }
}
