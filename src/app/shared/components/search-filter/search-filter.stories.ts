import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { SearchFilterComponent } from './search-filter.component';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CategoryPillComponent } from '../category-pill/category-pill.component';

const meta: Meta<SearchFilterComponent> = {
    title: 'Components/SearchFilter',
    component: SearchFilterComponent,
    decorators: [
        moduleMetadata({
            declarations: [CategoryPillComponent],
            imports: [
                CommonModule,
                IonicModule.forRoot(),
                FormsModule,
                TranslateModule.forRoot()
            ],
        }),
    ],
};

export default meta;
type Story = StoryObj<SearchFilterComponent>;

const mockCategories = [
    { label: 'All', labelKey: '', value: 'all', count: 12 },
    { label: 'Insurance', labelKey: '', value: 'insurance', count: 5 },
    { label: 'Travel', labelKey: '', value: 'travel', count: 3 },
    { label: 'Health', labelKey: '', value: 'health', count: 4 }
];

export const Default: Story = {
    args: {
        searchQuery: '',
        placeholder: 'Search documents...',
        categories: mockCategories,
        selectedCategory: 'all',
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 20px; background: #121212; height: 100vh;">
        <app-search-filter 
            [searchQuery]="searchQuery" 
            [placeholder]="placeholder" 
            [categories]="categories" 
            [selectedCategory]="selectedCategory">
        </app-search-filter>
      </div>
    `
    })
};

export const WithQuery: Story = {
    args: {
        searchQuery: 'Insurance policy',
        placeholder: 'Search documents...',
        categories: mockCategories,
        selectedCategory: 'insurance',
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 20px; background: #121212; height: 100vh;">
        <app-search-filter 
            [searchQuery]="searchQuery" 
            [placeholder]="placeholder" 
            [categories]="categories" 
            [selectedCategory]="selectedCategory">
        </app-search-filter>
      </div>
    `
    })
};
