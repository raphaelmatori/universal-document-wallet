import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DocumentUploadPageRoutingModule } from './document-upload-routing.module';
import { SharedModule } from '../../../../shared/shared.module';

import { DocumentUploadPage } from './document-upload.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DocumentUploadPageRoutingModule,
    DocumentUploadPageRoutingModule,
    TranslateModule,
    SharedModule
  ],
  declarations: [DocumentUploadPage]
})
export class DocumentUploadPageModule { }
