import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { NgIf } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { Timer } from './nui';

@Component({
  selector: 'ui-countdown',
  standalone: true,
  imports: [NgIf, MatCardModule],
  template: `
    <mat-card role="timer">
      <i class="fa-solid fa-stopwatch" aria-hidden="true"></i>
      <div>
        <span class="timer-label" *ngIf="timer.label">{{ timer.label }}</span>
        <time>{{ clock }}</time>
      </div>
    </mat-card>`
})
export class Countdown implements OnDestroy {
  @Input({ required: true }) timer!: Timer;
  @Output() elapsed = new EventEmitter<void>();
  private tick?: number;
  clock = '';

  ngOnChanges() {
    window.clearTimeout(this.tick);
    const end = performance.now() + this.timer.duration * 1000;
    const update = () => {
      const remaining = Math.max(0, end - performance.now());
      const seconds = Math.ceil(remaining / 1000);
      this.clock = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
      if (seconds === 0) {
        this.elapsed.emit();
        return;
      }
      const untilNextSecond = remaining - (seconds - 1) * 1000;
      this.tick = window.setTimeout(update, Math.ceil(untilNextSecond));
    };
    update();
  }

  ngOnDestroy() { window.clearTimeout(this.tick); }
}
