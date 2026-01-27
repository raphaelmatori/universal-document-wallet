import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-page-header',
    templateUrl: './page-header.component.html',
    styleUrls: ['./page-header.component.scss'],
    standalone: false
})
export class PageHeaderComponent {
    @Input() title = '';
    @Input() backLink = '/dashboard';
    @Input() showBack = true;
    @Input() animate = true;
}
