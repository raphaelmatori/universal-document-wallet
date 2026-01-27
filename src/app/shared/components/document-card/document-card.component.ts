import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-document-card',
    templateUrl: './document-card.component.html',
    styleUrls: ['./document-card.component.scss'],
    standalone: false
})
export class DocumentCardComponent {
    @Input() doc: any;
    @Input() viewMode: 'list' | 'grid' = 'list';
    @Input() animationDelay = '0s';
    @Output() clicked = new EventEmitter<void>();

    formatFileSize(size: number): string {
        if (!size) return '0 B';
        const i = Math.floor(Math.log(size) / Math.log(1024));
        return (size / Math.pow(1024, i)).toFixed(1) + ' ' + ['B', 'KB', 'MB', 'GB', 'TB'][i];
    }
}
