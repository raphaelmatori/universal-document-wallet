import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

// Components
import { GlassCardComponent } from './components/glass-card/glass-card.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { CategoryPillComponent } from './components/category-pill/category-pill.component';
import { DocumentCardComponent } from './components/document-card/document-card.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { SearchFilterComponent } from './components/search-filter/search-filter.component';

const COMPONENTS = [
    GlassCardComponent,
    PageHeaderComponent,
    CategoryPillComponent,
    DocumentCardComponent,
    EmptyStateComponent,
    SearchFilterComponent
];

@NgModule({
    declarations: [...COMPONENTS],
    imports: [
        CommonModule,
        IonicModule,
        TranslateModule,
        RouterModule,
        FormsModule
    ],
    exports: [
        ...COMPONENTS,
        CommonModule,
        IonicModule,
        TranslateModule,
        RouterModule,
        FormsModule
    ]
})
export class SharedModule { }
