import { Injectable, OnDestroy, inject } from '@angular/core';
import { Kuzzle, WebSocket } from 'kuzzle-sdk';
import { config } from './config';
import { Nui } from './nui';

interface Settings {
  host: string;
  port: number;
  ssl: boolean;
  index: string;
  key: string;
}

interface Connection {
  client: Kuzzle;
  index: string;
}

@Injectable({ providedIn: 'root' })
export class KuzzleService implements OnDestroy {
  private nui = inject(Nui);
  private connection?: Promise<Connection>;

  connect(): Promise<Connection> {
    if (this.nui.browser || !config.kuzzle) {
      return Promise.reject(new Error('Kuzzle is disabled or running in preview.'));
    }
    return this.connection ??= this.open().catch(error => {
      this.connection = undefined;
      throw error;
    });
  }

  private async open(): Promise<Connection> {
    const { host, port, ssl, key, index } = await this.settings();
    if (!ssl) throw new Error('Use a secure Kuzzle WebSocket endpoint.');
    const socket = new WebSocket(host, { port, ssl, autoReconnect: true });
    const client = new Kuzzle(socket, { autoResubscribe: true, requestTimeout: 10000 });
    try {
      await client.connect();
      const token = await client.auth.checkToken(key);
      if (!token.valid) throw new Error('Core issued an invalid player token.');
      client.jwt = key;
      client.on('tokenExpired', () => {
        client.disconnect();
        this.connection = undefined;
      });
      return { client, index };
    } catch {
      client.disconnect();
      throw new Error('Could not connect to Kuzzle with the current player session.');
    }
  }

  private settings(): Promise<Settings> {
    return new Promise((resolve, reject) => {
      let timeout = window.setTimeout(() => finish(), 30000);
      function finish(settings?: Settings) {
        window.clearTimeout(timeout);
        window.removeEventListener('message', receive);
        if (settings) resolve(settings);
        else reject(new Error('No Kuzzle settings from core.'));
      }
      function receive({ data }: MessageEvent) {
        if (data?.action === 'kuzzleWaiting') {
          window.clearTimeout(timeout);
          return;
        }
        if (data?.action === 'kuzzlePending') {
          window.clearTimeout(timeout);
          timeout = window.setTimeout(() => finish(), 30000);
          return;
        }
        if (data?.action !== 'kuzzleSetup') return;
        const s = data.settings;
        if (typeof s?.host === 'string' && s.host && Number.isInteger(s.port) &&
            s.port > 0 && s.port <= 65535 && typeof s.ssl === 'boolean' &&
            typeof s.index === 'string' && s.index && typeof s.key === 'string' && s.key) {
          finish(s);
        }
      }
      window.addEventListener('message', receive);
      this.nui.send('kuzzleReady', {}).then(ok => { if (!ok) finish(); });
    });
  }

  ngOnDestroy() {
    this.connection?.then(({ client }) => client.disconnect(), () => {});
  }
}
