import { Component, Input, Output, EventEmitter } from '@angular/core';

export interface FilterCategory {
    label: string;
    labelKey: string;
    value: string;
    count: number;
}

@Component({
    selector: 'app-search-filter',
    templateUrl: './search-filter.component.html',
    styleUrls: ['./search-filter.component.scss'],
    standalone: false
})
export class SearchFilterComponent {
    @Input() searchQuery = '';
    @Input() placeholder = 'Search...';
    @Input() categories: FilterCategory[] = [];
    @Input() selectedCategory = 'all';

    @Output() searchChange = new EventEmitter<string>();
    @Output() categoryChange = new EventEmitter<string>();

    onSearch(event: any) {
        const value = event.target.value;
        this.searchChange.emit(value);
    }

    selectCategory(value: string) {
        this.categoryChange.emit(value);
    }
}
