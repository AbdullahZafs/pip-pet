<img src="docs/board.png" alt="Pip, a desktop pet with opinions about your screen time: Honey asks for water, Coco calls your break genius, Orbit notices when you open Reels, and Ember is not impressed by ten minutes of scrolling" width="100%">

<p align="center">
  <a href="https://github.com/AbdullahZafs/pip-pet/releases/latest/download/Pip-Windows-setup.exe"><img src="docs/btn-win.png" height="54" alt="Download for Windows"></a>
  &nbsp;&nbsp;
  <a href="https://github.com/AbdullahZafs/pip-pet/releases/latest/download/Pip-Mac.dmg"><img src="docs/btn-mac.png" height="54" alt="Download for Mac"></a>
</p>

<p align="center"><sub>About 2 MB. Free and open source. Windows 10 and 11, Macs with Apple silicon.</sub></p>

<br>

Pip sits in the corner of your screen and keeps an eye on you. It gets thirsty when you haven't had water for a while, tired when you've stared at the screen for too long, and sleepy once it's past your bedtime.

Open Instagram or TikTok and it looks sad straight away. Keep scrolling for ten minutes and it gets properly angry. Close the app and it cheers, and you earn a star to spend on hats.

<br>

<img src="docs/chips.png" alt="Twelve pets: Honey the honeybee, Petal the flower, Pip the marshmallow cube, Cuppa the tea cup, Misty the grey cat, Ginger the orange tabby, Frost the penguin, Chippy the computer chip, Button the mushroom, Orbit the space critter, Coco the cheeky monkey and Ember the little dragon" width="100%">

Every pet has its own voice. Honey buzzes about nectar, Cuppa worries that your tea is going cold, Ginger threatens to knock your phone off the table, and Coco is always plotting something.

<br>

<img src="docs/studio.png" alt="Pip's room with today's rings and timeline, next to the five styles: Soft, Flat, Outline, Blocky and Pixel" width="100%">

## Getting started

**Windows.** Run `Pip-Windows-setup.exe`. Pip isn't signed yet, so Windows may show a blue SmartScreen box. Click *More info*, then *Run anyway*.

**Mac.** Open `Pip-Mac.dmg` and drag Pip into Applications. The first time, right-click Pip and choose *Open*.

From then on Pip lives in the corner of your screen and in the menu bar. Drag it wherever you like, click it for a pat and right-click it for the menu. Pip's room has your day, the hat shop and every setting.

## Make it yours

You decide how often Pip asks for water and how many glasses make a good day, how long until it wants an eye break, when your bedtime is, which apps count as doomscrolling and how many minutes it takes before Pip gets angry. Out of the box that last one is ten.

## Your data stays with you

Pip works offline. There's no account and nothing is sent anywhere: your numbers live in one small file on your own computer. On a Mac, Pip asks once for permission to read the open tab in Safari or Chrome, so it can tell Reels apart from work.

<details>
<summary><b>For developers</b></summary>

<br>

Pip is a [Tauri 2](https://tauri.app) app. The core is written in Rust, and the pets are drawn with HTML, CSS and SVG in the system's own web view, which keeps the download around 2 MB.

| Part | Where |
|---|---|
| Moods, timers, doomscroll rules, stars and hats | `src-tauri/src/brain.rs` |
| Which app or website is in front | `src-tauri/src/activity.rs` |
| Windows, tray menu, shortcut, start at login | `src-tauri/src/main.rs` |
| Blocky and pixel pets | `src/characters.js`, `src/extras.js` |
| Soft, Flat and Outline pets | `src/vector.js` |
| Pet window and Pip's room | `src/index.html`, `src/app.js`, `src/room.html`, `src/room.js` |
| README artwork | `tools/board.html`, rendered by `tools/press.sh` |

```sh
npm install
npm run dev                   # run Pip with live reload
npm run build                 # installer for this computer
cd src-tauri && cargo test    # the brain's rules
./tools/press.sh              # redraw the README images
```

Open `src/index.html` in a browser to work on the pets without building, for example `?pet=monkey&style=soft&reason=angry`.

To build the Windows installer on a Mac, install `llvm`, `lld` and `nsis` with Homebrew, `cargo-xwin` with Cargo and the `x86_64-pc-windows-msvc` target with rustup, then run
`PATH="/opt/homebrew/opt/llvm/bin:/opt/homebrew/opt/lld/bin:$PATH" npx tauri build --runner cargo-xwin --target x86_64-pc-windows-msvc`.
The `build` workflow under Actions builds Mac, Windows and Linux in one go.

</details>

## License

MIT. Designed and built by Abdullah Zafar. Every character is original.
