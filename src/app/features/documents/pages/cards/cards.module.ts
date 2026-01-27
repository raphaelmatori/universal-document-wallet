import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';
import { CardsPageRoutingModule } from './cards-routing.module';
import { CardsPage } from './cards.page';
import { LongPressDirective } from '../../../../core/directives/long-press.directive';

@NgModule({
    imports: [
        SharedModule,
        CardsPageRoutingModule
    ],
    declarations: [CardsPage, LongPressDirective],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CardsPageModule { }
