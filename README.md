# tmc-nui-boilerplate

Got a bit fed up of seeing people chuck AI slop UIs into TMC servers and calling themselves developers.

This is the NUI boilerplate I’ve used for all the UIs I’ve made for the TMC framework over the last two years. It’s been sat on my PC for a while, and since I’ve now left the framework, I thought I’d make it public.

Hopefully it gives you a starting point for making NUIs that actually fit in with TMC, and saves you some time messing about with fonts, colours and scrollbars every time you start something new.

I’ve left a checklist, a timer and a menu for testing notifications in here. Have a look through them, pull them apart and replace them with whatever you’re making.

## Getting started

From the resource folder, run

```bash
npm ci
npm start
```

Head over to [127.0.0.1:4200](http://127.0.0.1:4200) and pick **Checklist**, **Timer** or **Controls** from the dev menu in the top left. Anything you save in the preview gets cleared when you refresh.

You can change the scale and pick a screenshot from your PC as the background. Click the percentage to reset the scale. If you want the same background each time, put a `preview.local.jpg` next to `package.json` before starting the dev server. It stays local.

After making a change in `src`, wait for it to rebuild and refresh your browser.

## Using it in game

```bash
npm run build
```

That updates `html/`. Put `tmc-nui-boilerplate` in your resources folder and add this to your server.cfg.

```cfg
ensure tmc-nui-boilerplate
```

The UI stays hidden until your client opens it. The dev menu won’t show in game.

### Checklist

```lua
exports['tmc-nui-boilerplate']:Open()
```

You can also pass in a table containing `title` and `text`. Put each task on a new line in `text`. Use `[x]` for a ticked task and `[ ]` for an unticked one. Save or Ctrl+Enter sends the list back to your client script. Cancel, Esc and the `Close` export send back `nil`.

```lua
AddEventHandler('tmc-nui-boilerplate:closed',
    ---@param note? { title: string, text: string }
    function(note)
        if note then
            print(note.title)
        end
    end
)
```

The callback stays on the client. You’ll need to handle saving the note yourself.

### Timer

```lua
exports['tmc-nui-boilerplate']:OpenTimer()
```

Enter minutes, seconds or both. The label’s optional. Start gives you control of the game back and leaves the countdown in the top right.

Listen for `tmc-nui-boilerplate:timerFinished` to get the label when it runs out. Use the `StopTimer` export to stop it early.

### Controls

```lua
exports['tmc-nui-boilerplate']:OpenControls()
```

Type a message, pick where it goes and hit **Preview**. Right-click the heading and pick **Reset fields** to start again. **Save** sends the settings back through `tmc-nui-boilerplate:controlsClosed`.

## Adding your own NUI

1. Start with [scratchpad.ts](src/scratchpad.ts) and [scratchpad.html](src/scratchpad.html). The shared styles are in [styles.css](src/styles.css) and the animations are in [motion.ts](src/motion.ts).
2. Add your panel name to [nui.ts](src/nui.ts). Import the component in [app.component.ts](src/app.component.ts), handle the message in `receive()` and add the panel to [app.component.html](src/app.component.html).
3. Add a button in [dev-menu.html](src/dev-menu.html) so you can open it locally.
4. Hook up your export and callbacks in [client.lua](client.lua). Have a look at the timer if you need to leave something on screen after releasing focus.

Run `npm test` to rebuild and check the output.

## What’s included

- **Checklist** for adding, ticking off and removing tasks.
- **Timer** runs a countdown that gives the player control back as soon as they hit **Start**.
- **Controls** for trying out the dropdowns, radio buttons, slider, switches and context menu.

If you’ve changed your TMC colours, edit `accent`, `panel` and `background` in `html/config.json` after the first build. Use **Load config** in the dev menu to try them out. [Config options](CONFIG.md)

### Stack

- Angular 16.2.12, TypeScript 5.1.6 and RxJS 7.8.2
- Angular Material and CDK 16.2.14, reactive forms and Angular animations
- Bootstrap 4.5.2 for the grid and flex classes
- Roboto, Font Awesome Free, Perfect Scrollbar and Hot Toast
- Angular compiler and esbuild 0.25.12 to bundle the NUI
- Lua for the FiveM exports and NUI callbacks

And please, for everyone’s sake, keep your UIs looking like they belong with the TMC framework x
