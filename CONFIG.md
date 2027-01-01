# Config

Use Node 22.12+ or 24 LTS. Run `npm ci` then `npm run build`. The first build creates `html/config.json`. Edit that file and restart the resource. Rebuilding keeps your changes.

`npm start` uses [src/config.json](src/config.json). Change it and refresh the preview. Opening the HTML directly uses the bundled defaults.

| Setting | What it changes |
| --- | --- |
| `theme.accent` | Buttons, focus, checkboxes, sliders and scrollbars |
| `theme.panel` | Cards, dialogs and notifications |
| `theme.background` | Dark surfaces including the running timer |
| `animations` | Turns motion on or off. Reduced motion takes priority. |
| `notifications` | Shows or hides messages |
| `showTimer` | Hides the countdown when false. The timer still runs. |
| `kuzzle` | Connects to core in game. Off by default. |

Use six-digit hex colours like `#ffb347`. To replace your built config with the source defaults, run `npm run build -- --reset-config`.

## Kuzzle

Start `core` first. Set `kuzzle` to `true` in `html/config.json` and restart this resource.

Core needs a working secure WebSocket endpoint and a player profile with access to your collection. The JS bridge registers this resource and asks core for the player's session once they're loaded. The browser preview never connects.

Inject the service in your Angular component. For example, to read a document from a collection your server already uses, add these members to the component class.

```ts
private kuzzle = inject(KuzzleService);

async load(collection: string, id: string) {
  const { client, index } = await this.kuzzle.connect();
  return client.document.get(index, collection, id);
}
```

Import `inject` from `@angular/core` and `KuzzleService` from [src/kuzzle.service.ts](src/kuzzle.service.ts). Calls share one connection. Handle errors if the player is offline or doesn't have access.

Everything in the NUI is public to the player. Keep server keys out of it. Restrict access in Kuzzle and validate privileged actions on the server. The bridge doesn't create collections or change permissions.
