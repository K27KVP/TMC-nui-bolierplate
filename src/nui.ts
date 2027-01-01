import { Injectable } from '@angular/core';

declare const GetParentResourceName: undefined | (() => string);

export interface Note {
  title: string;
  text: string;
}

export interface Timer {
  label: string;
  duration: number;
}

export interface Notice {
  title: string;
  message: string;
  position: 'top' | 'bottom';
  align: 'left' | 'center' | 'right';
  size: number;
  seconds: number;
  persistent: boolean;
  dismissible: boolean;
}

export type Panel = 'checklist' | 'timer' | 'controls';

type Requests = {
  start: Timer & { session: number };
  ready: {};
  kuzzleReady: {};
  saveNotice: Notice & { session: number };
  save: Note & { session: number };
  dismiss: { session: number };
};

@Injectable({ providedIn: 'root' })
export class Nui {
  private readonly resource = typeof GetParentResourceName === 'function' ? GetParentResourceName() : '';
  readonly browser = !this.resource && !location.hostname.startsWith('cfx-nui-');

  async send<K extends keyof Requests>(action: K, payload: Requests[K]): Promise<boolean> {
    if (!this.resource) return false;
    const controller = new AbortController();
    const expiry = window.setTimeout(() => controller.abort(), 5000);
    try {
      const reply = await fetch('https://' + this.resource + '/' + action, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });
      return reply.ok && (await reply.json()) === true;
    } catch {
      return false;
    } finally {
      window.clearTimeout(expiry);
    }
  }
}
