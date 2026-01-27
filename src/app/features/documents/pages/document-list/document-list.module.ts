import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';

import { DocumentListPageRoutingModule } from './document-list-routing.module';

import { DocumentListPage } from './document-list.page';

@NgModule({
  imports: [
    SharedModule,
    DocumentListPageRoutingModule
  ],
  declarations: [DocumentListPage]
})
export class DocumentListPageModule { }
