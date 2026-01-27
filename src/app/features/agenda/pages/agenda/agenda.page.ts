import { Component, OnInit } from '@angular/core';
import { ModalController, AlertController } from '@ionic/angular';
import { AgendaService } from '../../../../core/services/agenda.service';
import { AgendaEntry, AgendaEntryType } from '../../../../core/models/agenda.model';
import { AgendaModalComponent } from 'src/app/features/agenda/components/agenda-modal/agenda-modal.component';

@Component({
    selector: 'app-agenda',
    templateUrl: './agenda.page.html',
    styleUrls: ['./agenda.page.scss'],
    standalone: false
})
export class AgendaPage implements OnInit {
    entries: AgendaEntry[] = [];
    filteredEntries: AgendaEntry[] = [];
    loading = true;
    searchQuery = '';
    selectedType = 'all';

    types = [
        { label: 'All', labelKey: 'AGENDA.TYPES.ALL', value: 'all', count: 0 },
        { label: 'Contacts', labelKey: 'AGENDA.TYPES.CONTACT', value: AgendaEntryType.CONTACT, count: 0 },
        { label: 'Accounts', labelKey: 'AGENDA.TYPES.ACCOUNT', value: AgendaEntryType.ACCOUNT, count: 0 },
        { label: 'Addresses', labelKey: 'AGENDA.TYPES.ADDRESS', value: AgendaEntryType.ADDRESS, count: 0 },
        { label: 'Other', labelKey: 'AGENDA.TYPES.OTHER', value: AgendaEntryType.OTHER, count: 0 }
    ];

    constructor(
        private agendaService: AgendaService,
        private modalController: ModalController,
        private alertController: AlertController
    ) { }

    ngOnInit() {
        this.agendaService.entries$.subscribe((entries: AgendaEntry[]) => {
            this.entries = entries;
            this.updateTypeCounts();
            this.filterEntries();
        });
    }

    async ionViewWillEnter() {
        this.loading = true;
        await this.agendaService.loadEntries();
        this.loading = false;
    }

    updateTypeCounts() {
        this.types.forEach(t => t.count = 0);
        this.entries.forEach(entry => {
            const type = this.types.find(t => t.value === entry.type);
            if (type) type.count++;
        });
        const allType = this.types.find(t => t.value === 'all');
        if (allType) allType.count = this.entries.length;
    }

    filterEntries() {
        let filtered = [...this.entries];

        if (this.selectedType !== 'all') {
            filtered = filtered.filter(e => e.type === this.selectedType);
        }

        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(e =>
                e.title.toLowerCase().includes(query) ||
                e.name?.toLowerCase().includes(query) ||
                e.phoneNumber?.toLowerCase().includes(query) ||
                e.notes?.toLowerCase().includes(query)
            );
        }

        this.filteredEntries = filtered;
    }

    onSearch(query: string) {
        this.searchQuery = query;
        this.filterEntries();
    }

    selectType(type: string) {
        this.selectedType = type;
        this.filterEntries();
    }

    async addEntry() {
        const modal = await this.modalController.create({
            component: AgendaModalComponent
        });
        await modal.present();
    }

    async editEntry(entry: AgendaEntry) {
        const modal = await this.modalController.create({
            component: AgendaModalComponent,
            componentProps: { entry }
        });
        await modal.present();
    }

    async deleteEntry(entry: AgendaEntry) {
        const alert = await this.alertController.create({
            header: 'Delete Entry',
            message: `Are you sure you want to delete "${entry.title}"?`,
            buttons: [
                { text: 'Cancel', role: 'cancel' },
                {
                    text: 'Delete',
                    role: 'destructive',
                    handler: () => {
                        this.agendaService.deleteEntry(entry.id);
                    }
                }
            ]
        });
        await alert.present();
    }

    getIconForType(type: AgendaEntryType): string {
        switch (type) {
            case AgendaEntryType.CONTACT: return 'person-outline';
            case AgendaEntryType.ACCOUNT: return 'key-outline';
            case AgendaEntryType.ADDRESS: return 'map-outline';
            default: return 'bookmark-outline';
        }
    }
}
