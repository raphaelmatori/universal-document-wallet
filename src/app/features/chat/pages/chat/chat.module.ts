import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ChatPageRoutingModule } from './chat-routing.module';
import { SharedModule } from '../../../../shared/shared.module';

import { ChatPage } from './chat.page';
import { ChatHistoryModalComponent } from '../../components/chat-history-modal/chat-history-modal.component';
import { DocumentSelectorModalComponent } from '../../components/document-selector-modal/document-selector-modal.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ChatPageRoutingModule,
    ChatPageRoutingModule,
    TranslateModule,
    SharedModule
  ],
  declarations: [ChatPage, ChatHistoryModalComponent, DocumentSelectorModalComponent]
})
export class ChatPageModule { }
