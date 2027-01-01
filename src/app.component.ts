import { CommonModule } from '@angular/common';
import { Component, HostListener, NgZone, inject } from '@angular/core';
import { config } from './config';
import { Notifications } from './notifications.service';
import { KuzzleService } from './kuzzle.service';
import { DevMenu } from './dev-menu';
import { Checklist } from './scratchpad';
import { Controls } from './controls';
import { TimerForm } from './timer';
import { Countdown } from './countdown';
import { sideMotion, dialogMotion, fade } from './motion';
import { Note, Notice, Nui, Panel, Timer } from './nui';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [CommonModule, DevMenu, Checklist, Controls, TimerForm, Countdown],
  animations: [sideMotion, dialogMotion, fade],
  templateUrl: './app.component.html'
})
export class AppComponent {
  readonly config = config;
  private kuzzle = inject(KuzzleService);
  readonly nui = inject(Nui);
  private zone = inject(NgZone);
  private toast = inject(Notifications);
  private session = 0;
  private timerSession = 0;
  note: Note = { title: '', text: '' };
  notice: Notice | null = null;
  panel: Panel | null = null;
  timer: Timer | null = null;
  busy = false;
  scale = 1;

  ngOnInit() {
    if (this.nui.browser) {
      document.body.classList.add('preview');
      return;
    }
    void this.nui.send('ready', {});
    if (config.kuzzle) {
      this.kuzzle.connect().catch(() => console.warn('Kuzzle unavailable. Check core and the player profile.'));
    }
  }

  @HostListener('window:message', ['$event'])
  receive({ data }: MessageEvent) {
    if (this.nui.browser || !data || !Number.isSafeInteger(data.session)) return;
    if (data.action === 'stopTimer') {
      if (data.session === this.timerSession) this.timer = null;
      return;
    }
    if (data.session < this.session) return;
    if (data.action === 'hide' && data.session === this.session) {
      this.panel = null;
    } else if (data.action === 'edit' && typeof data.title === 'string' && typeof data.text === 'string') {
      this.note = { title: data.title, text: data.text };
      this.panel = 'checklist';
    } else if (data.action === 'controls') {
      this.panel = 'controls';
    } else if (data.action === 'timer') {
      this.panel = 'timer';
    } else if (data.action === 'countdown' && typeof data.label === 'string'
        && Number.isInteger(data.duration) && data.duration > 0 && data.duration < 3600) {
      this.timerSession = data.session;
      this.timer = { label: data.label, duration: data.duration };
    } else return;
    this.session = data.session;
    this.busy = false;
  }

  elapsed() {
    this.timer = null;
    if (this.nui.browser) this.toast.show('Timer finished');
  }

  @HostListener('window:keydown.escape', ['$event'])
  escape(event: KeyboardEvent) {
    if (event.defaultPrevented || event.repeat || document.querySelector('.cdk-overlay-pane > *')) return;
    if (this.panel) void this.finish();
  }

  async finish(result?: Note | Notice | Timer) {
    if (this.busy || !this.panel) return;
    if (this.nui.browser) {
      if (result && 'text' in result) {
        this.note = result;
        this.toast.show('Checklist saved');
      } else if (result && 'message' in result) {
        this.notice = result;
        this.toast.show('Notification saved');
      } else if (result) this.timer = result;
      this.panel = null;
      return;
    }

    const session = this.session;
    this.busy = true;
    let ok: boolean;
    if (!result) ok = await this.nui.send('dismiss', { session });
    else if ('text' in result) ok = await this.nui.send('save', { session, ...result });
    else if ('message' in result) ok = await this.nui.send('saveNotice', { session, ...result });
    else ok = await this.nui.send('start', { session, ...result });
    this.zone.run(() => {
      if (session !== this.session) return;
      this.busy = false;
      if (ok) {
        if (result && 'message' in result) this.notice = result;
        this.panel = null;
      } else if (this.panel) this.toast.error('No response from the resource. Try again.');
    });
  }
}
