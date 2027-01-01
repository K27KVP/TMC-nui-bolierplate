# Config

Use Node 22.12+ or 24 LTS. Run `npm ci` then `npm run build`. The first build creates `html/config.json`. Edit that file and restart the resource. Rebuilding keeps your changes.

The dev server uses the same `html/config.json`. Edit it and refresh the preview. **Load config** in the dev menu lets you try a JSON file without saving anything. Use that button if you opened the HTML directly.

| Setting | What it changes |
| --- | --- |
| `theme.accent` | Buttons, focus, checkboxes, sliders and scrollbars |
| `theme.panel` | Cards, dialogs and notifications |
| `theme.background` | Dark surfaces including the running timer |
| `animations` | Turns motion on or off. Reduced motion takes priority. |
| `notifications` | Shows or hides messages |
| `showTimer` | Hides the countdown when false. The timer still runs. |

Use hex colours like `#ffb347` or `#f93`. The defaults live in [src/config.json](src/config.json). To replace your built config with the defaults, run `npm run build -- --reset-config`.

## Controls

Open **Controls** in the dev menu or call `exports['tmc-nui-boilerplate']:OpenControls()` from a client script.

Enter a message and click **Preview**. Try different positions, sizes and durations. **Keep open** turns on the close button. Right-click the heading or use the three dots to dismiss the preview or reset the form.

**Save** keeps the settings for the current session. In game the client event `tmc-nui-boilerplate:controlsClosed` receives the settings on save or `nil` on cancel. The fields are in [Notice](src/nui.ts). Nothing gets posted to other players.
