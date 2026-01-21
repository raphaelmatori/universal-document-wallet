import { Directive, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Directive({
    selector: '[appLongPress]',
    standalone: false
})
export class LongPressDirective {
    @Input() duration: number = 2000;
    @Output() longPress = new EventEmitter<void>();

    private timeout: any;
    private isPressing = false;

    @HostListener('mousedown', ['$event'])
    @HostListener('touchstart', ['$event'])
    onPress(event: Event) {
        this.isPressing = true;
        this.timeout = setTimeout(() => {
            if (this.isPressing) {
                this.longPress.emit();
                // To avoid triggering accidental click after long press
                event.preventDefault();
                event.stopPropagation();
            }
        }, this.duration);
    }

    @HostListener('mouseup')
    @HostListener('mouseleave')
    @HostListener('touchend')
    @HostListener('touchcancel')
    onRelease() {
        this.isPressing = false;
        if (this.timeout) {
            clearTimeout(this.timeout);
        }
    }
}
