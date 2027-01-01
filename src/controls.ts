import { A11yModule } from '@angular/cdk/a11y';
import { Component, EventEmitter, Input, OnDestroy, Output, TemplateRef, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Actions } from './actions';
import { config } from './config';
import { Notifications } from './notifications.service';
import { Notice } from './nui';

@Component({
  standalone: true,
  selector: 'ui-controls',
  imports: [A11yModule, ReactiveFormsModule, MatButtonModule, MatCardModule,
    MatCheckboxModule, MatDividerModule, MatInputModule, MatMenuModule, MatRadioModule,
    MatSelectModule, MatSliderModule, MatSlideToggleModule, Actions],
  templateUrl: './controls.html',
  styleUrls: ['./controls.css']
})
export class Controls implements OnDestroy {
  @Input() pending = false;
  @Output() save = new EventEmitter<Notice>();
  @Output() dismiss = new EventEmitter<void>();

  readonly config = config;
  private notifications = inject(Notifications);
  private previewToast?: { close(): void };
  readonly form = inject(FormBuilder).nonNullable.group({
    title: '',
    message: ['', Validators.pattern(/\S/)],
    position: 'bottom' as Notice['position'],
    align: 'center' as Notice['align'],
    size: 14,
    seconds: 4,
    persistent: false,
    dismissible: false
  });
  readonly fields = this.form.controls;

  @Input() set notice(value: Notice | null) {
    if (value) this.form.reset(value);
    else this.form.reset();
    this.keepOpen(this.fields.persistent.value);
  }

  get valid() {
    return this.form.valid && !!this.fields.message.value.trim() && !this.pending;
  }

  keepOpen(on: boolean) {
    if (on) {
      this.fields.dismissible.setValue(true);
      this.fields.dismissible.disable();
      this.fields.seconds.disable();
    } else {
      this.fields.dismissible.enable();
      this.fields.seconds.enable();
    }
  }

  adjust(delta: number) {
    const seconds = this.fields.seconds;
    seconds.setValue(Math.min(30, Math.max(1, seconds.value + delta)));
  }

  reset() {
    this.clear();
    this.notice = null;
  }

  private value(): Notice {
    const data = this.form.getRawValue();
    return { ...data, title: data.title.trim(), message: data.message.trim() };
  }

  preview(template: TemplateRef<unknown>) {
    if (!this.valid) return;
    this.clear();
    this.previewToast = this.notifications.preview(this.value(), template);
  }

  clear() {
    this.previewToast?.close();
    this.previewToast = undefined;
  }

  submit() {
    if (this.valid) this.save.emit(this.value());
  }

  ngOnDestroy() { this.clear(); }
}
