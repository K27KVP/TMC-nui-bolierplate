# tmc-nui-boilerplate

Got a bit fed up of seeing people chuck AI slop UIs into TMC servers and calling themselves developers.

This is the NUI boilerplate I’ve used for all the UIs I’ve made for the TMC framework over the last two years. It’s been sat on my PC for a while, and since I’ve now left the framework, I thought I’d make it public.

Hopefully it gives you a starting point for making NUIs that actually fit in with TMC, and saves you some time messing about with fonts, colours and scrollbars every time you start something new.

There’s a scratchpad and a timer included. Have a look through them, pull them apart and replace them with whatever you’re making.

## Getting started

Open `html/index.html` for a quick look. If you’re making changes, run the dev server.

```bash
npm ci
npm start
```

Head over to [127.0.0.1:4200](http://127.0.0.1:4200) and pick **Scratchpad** or **Timer** from the dev menu in the top left. Both start empty. Saving a note keeps it there until you refresh the page.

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

### Scratchpad

```lua
exports['tmc-nui-boilerplate']:Open()
```

You can also pass in a table containing `title` and `text`. Save or Ctrl+Enter sends the edited note back to your client script. Cancel, Esc and the `Close` export send back `nil`.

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

## Adding your own NUI

1. Start with [scratchpad.ts](src/scratchpad.ts) and [scratchpad.html](src/scratchpad.html). The shared styles are in [styles.css](src/styles.css) and the animations are in [motion.ts](src/motion.ts).
2. Add your panel name to [nui.ts](src/nui.ts). Import the component in [main.ts](src/main.ts) and show it when your message arrives.
3. Add a button in [dev-menu.html](src/dev-menu.html) so you can open it locally.
4. Hook up your export and callbacks in [client.lua](client.lua). Have a look at the timer if you need to leave something on screen after releasing focus.

Run `npm test` to rebuild and check the output.

## What’s included

Angular 16.2.12 and Angular Material/CDK 16.2.14. Cards, buttons, dividers, tooltips, outlined fields, a slider and a progress bar, plus reactive forms, autosizing text and Angular animations.

Roboto and Font Awesome Free are installed locally. Perfect Scrollbar handles scrolling, Hot Toast is there for notifications and Bootstrap 4.5.2 is included for its grid and flex styles.

And please, for everyone’s sake, keep your UIs looking like they belong with the TMC framework x
