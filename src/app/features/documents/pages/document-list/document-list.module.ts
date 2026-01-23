import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DocumentListPageRoutingModule } from './document-list-routing.module';

import { DocumentListPage } from './document-list.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DocumentListPageRoutingModule,
    TranslateModule
  ],
  declarations: [DocumentListPage]
})
export class DocumentListPageModule { }
