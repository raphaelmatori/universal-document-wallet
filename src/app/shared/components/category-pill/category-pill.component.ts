import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-category-pill',
    templateUrl: './category-pill.component.html',
    styleUrls: ['./category-pill.component.scss'],
    standalone: false
})
export class CategoryPillComponent {
    @Input() label = '';
    @Input() count = 0;
    @Input() active = false;
    @Output() clicked = new EventEmitter<void>();
}
