import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CardsPageRoutingModule } from './cards-routing.module';

import { CardsPage } from './cards.page';
import { LongPressDirective } from '../../../../core/directives/long-press.directive';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        CardsPageRoutingModule,
        TranslateModule
    ],
    declarations: [CardsPage, LongPressDirective],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CardsPageModule { }
