import { Injectable, inject } from '@angular/core';
import { HotToastService } from '@ngneat/hot-toast';
import { config } from './config';

@Injectable({ providedIn: 'root' })
export class Notifications {
  private toast = inject(HotToastService);

  show(message: string, colour = 'var(--accent)') {
    if (!config.notifications) return;
    this.toast.show(message, {
      style: { borderLeft: '3px solid ' + colour, padding: '10px 16px' }
    });
  }

  error(message: string) {
    this.show(message, '#f44336');
  }
}
