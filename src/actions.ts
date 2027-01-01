import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'ui-actions',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <button mat-stroked-button type="submit" color="accent" [disabled]="pending || disabled">
      {{ action }}
    </button>
    <button mat-stroked-button color="warn" type="button" [disabled]="pending" (click)="cancel.emit()">Cancel</button>`,
  styles: [':host { display: flex; gap: 16px; }']
})
export class Actions {
  @Input({ required: true }) action!: string;
  @Input() disabled = false;
  @Input() pending = false;
  @Output() cancel = new EventEmitter<void>();
}
