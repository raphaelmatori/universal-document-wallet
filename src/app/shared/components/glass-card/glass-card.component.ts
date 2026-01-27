import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-glass-card',
    templateUrl: './glass-card.component.html',
    styleUrls: ['./glass-card.component.scss'],
    standalone: false
})
export class GlassCardComponent {
    @Input() strong = false;
    @Input() noPadding = false;
    @Input() hover = false;
    @Input() noBorder = false;
    @Input() transparent = false;
}
