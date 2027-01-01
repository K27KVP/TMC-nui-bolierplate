import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, Output, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Notifications } from './notifications.service';
import { Panel } from './nui';
import { applyConfig } from './config';
import { fade } from './motion';

@Component({
  selector: 'dev-menu',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatDividerModule, MatSliderModule, MatTooltipModule],
  animations: [fade],
  templateUrl: './dev-menu.html'
})
export class DevMenu implements OnDestroy {
  @Input() open = false;
  @Input() running = false;
  @Output() launch = new EventEmitter<Panel>();
  @Output() stop = new EventEmitter<void>();
  @Output() scale = new EventEmitter<number>();
  expanded = true;
  percent = 100;
  private imageUrl = '';
  private toast = inject(Notifications);

  resize(percent: number) {
    this.percent = percent;
    document.documentElement.style.setProperty('--ui-scale', String(percent / 100));
    this.scale.emit(percent / 100);
  }

  status = '';

  async configure(file?: File) {
    if (!file) return;
    try {
      const settings = JSON.parse(await file.text());
      if (!settings?.theme) throw new Error();
      applyConfig(settings);
      this.status = 'Loaded ' + file.name;
    } catch {
      this.status = 'Check the theme in your JSON file.';
    }
  }

  async choose(file?: File) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      this.resetImage();
      this.imageUrl = url;
      document.body.style.backgroundImage = 'url("' + url + '")';
    } catch {
      URL.revokeObjectURL(url);
      this.toast.error('Choose a readable image');
    }
  }

  resetImage() {
    if (this.imageUrl) URL.revokeObjectURL(this.imageUrl);
    this.imageUrl = '';
    document.body.style.removeProperty('background-image');
  }

  ngOnDestroy() { this.resetImage(); }
}
