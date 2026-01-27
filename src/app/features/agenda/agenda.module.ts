import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '../../shared/shared.module';
import { AgendaPageRoutingModule } from './agenda-routing.module';
import { AgendaPage } from './pages/agenda/agenda.page';
import { AgendaModalComponent } from './components/agenda-modal/agenda-modal.component';
import { AgendaEntryComponent } from './components/agenda-entry/agenda-entry.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        SharedModule,
        AgendaPageRoutingModule,
        TranslateModule
    ],
    declarations: [AgendaPage, AgendaModalComponent, AgendaEntryComponent]
})
export class AgendaPageModule { }
