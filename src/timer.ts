import { A11yModule } from '@angular/cdk/a11y';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Actions } from './actions';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { Timer } from './nui';

function timePart() {
  return new FormControl('', { nonNullable: true, validators: Validators.pattern(/^[0-5]?\d$/) });
}

@Component({
  selector: 'ui-timer',
  standalone: true,
  imports: [A11yModule, ReactiveFormsModule, MatCardModule, MatInputModule, NgIf, Actions],
  templateUrl: './timer.html'
})
export class TimerForm {
  @Input() pending = false;
  @Output() start = new EventEmitter<Timer>();
  @Output() dismiss = new EventEmitter<void>();
  readonly fields = new FormGroup({
    label: new FormControl('', { nonNullable: true }),
    minutes: timePart(),
    seconds: timePart()
  });

  get duration() {
    const { minutes, seconds } = this.fields.value;
    return Number(minutes) * 60 + Number(seconds);
  }

  submit() {
    if (this.pending || this.fields.invalid || !this.duration) return;
    this.start.emit({ label: this.fields.controls.label.value.trim(), duration: this.duration });
  }
}
