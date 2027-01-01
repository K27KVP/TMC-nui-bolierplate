import { Injectable, TemplateRef, inject } from '@angular/core';
import { HotToastService, ToastOptions } from '@ngneat/hot-toast';
import { config } from './config';
import { Notice } from './nui';

@Injectable({ providedIn: 'root' })
export class Notifications {
  private toast = inject(HotToastService);

  show(message: string, options: ToastOptions<unknown> = {}) {
    if (!config.notifications) return;
    return this.toast.show(message, options);
  }

  error(message: string) {
    this.show(message, { dismissible: true });
  }

  preview(notice: Notice, template: TemplateRef<unknown>) {
    if (!config.notifications) return;
    return this.toast.show(template, {
      data: notice,
      position: `${notice.position}-${notice.align}`,
      duration: notice.seconds * 1000,
      autoClose: !notice.persistent,
      dismissible: notice.dismissible,
      style: { fontSize: notice.size + 'px' }
    });
  }
}
