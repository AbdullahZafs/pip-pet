<p align="center">
  <img src="docs/banner.png" alt="Pip: a tiny desktop pet that keeps you healthy" width="100%">
</p>

<p align="center">
  <a href="https://github.com/AbdullahZafs/pip-pet/releases/latest/download/Pip-Windows-setup.exe"><img src="https://img.shields.io/badge/Download_for_Windows-0A84FF?style=for-the-badge&logo=windows11&logoColor=white" alt="Download for Windows" height="38"></a>
  &nbsp;
  <a href="https://github.com/AbdullahZafs/pip-pet/releases/latest/download/Pip-Mac.dmg"><img src="https://img.shields.io/badge/Download_for_Mac-1D1D1F?style=for-the-badge&logo=apple&logoColor=white" alt="Download for Mac" height="38"></a>
</p>

<p align="center">
  <a href="https://github.com/AbdullahZafs/pip-pet/releases/latest"><img src="https://img.shields.io/github/v/release/AbdullahZafs/pip-pet?style=flat-square&label=version&color=34c759" alt="Latest version"></a>
  <img src="https://img.shields.io/badge/size-2_MB-8e8e93?style=flat-square" alt="2 MB">
  <img src="https://img.shields.io/badge/license-MIT-8e8e93?style=flat-square" alt="MIT license">
</p>

<br>

<img src="docs/story.png" alt="Happy while you work, sad when you open Reels, angry after 10 minutes, a big-brain moment when you close it" width="100%">

## What it does

- **💧 Water.** Every hour Pip gets thirsty. Log a glass (or press <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>W</kbd> anywhere) and it dances.
- **👀 Eyes.** After 20 minutes of screen time its eyes get tired. Look away for 20 seconds and it notices by itself (the 20-20-20 rule).
- **📵 Doomscrolling.** Sad the moment Instagram, TikTok, Reels, Shorts, X or Reddit is open. Angry after 10 minutes. Close it and it calms down and gives you a star.
- **🌙 Sleep.** After your bedtime it yawns and asks you to go to bed.
- **⭐ Stars and hats.** Every good habit earns a star. Spend them on eight hats.

Every reminder time, the water goal, bedtime and the list of doomscroll apps can be changed.

<br>

<img src="docs/pets.png" alt="Twelve pets: Honey, Petal, Pip, Cuppa, Misty, Ginger, Frost, Chippy, Button, Orbit, Coco and Ember" width="100%">

<img src="docs/styles.png" alt="Five styles: Soft, Flat, Outline, Blocky 3D and Pixel" width="100%">

## Pip's room

Today at a glance, a timeline of your good habits, a weekly chart, pets and styles, the hat shop and all settings, in a native macOS-style window.

<img src="docs/room.png" alt="Pip's room: today's status, activity rings and a timeline" width="100%">

## Install

**Windows 10 / 11:** run `Pip-Windows-setup.exe`. Pip isn't signed yet, so if SmartScreen appears, click **More info → Run anyway**.

**Mac (Apple silicon):** open `Pip-Mac.dmg` and drag Pip to Applications. The first time, right-click Pip and choose **Open**.

Pip then lives in the corner of your screen and in the menu bar / system tray. **Drag** it anywhere, **click** it for a pat, **hover** over it for buttons, **right-click** it for the menu.

On a Mac, Pip asks once to "control" Safari or Chrome. That only lets it read the address of the open tab so it can spot reels. Without it, Pip only sees app names.

## Private by design

No account, no internet connection, no tracking. Your settings and numbers stay in one small file on your computer.

<details>
<summary><b>For developers</b></summary>

<br>

Pip is a [Tauri 2](https://tauri.app) app: a **Rust** core with the pets drawn in HTML, CSS and SVG by the system's own web view, which keeps the installers around 2 MB.

| Part | Where |
|---|---|
| Moods, timers, doomscroll rules, stars, hats, saving | `src-tauri/src/brain.rs` |
| Which app or website is in front | `src-tauri/src/activity.rs` |
| Windows, tray menu, shortcut, start at login | `src-tauri/src/main.rs` |
| Blocky + pixel pets | `src/characters.js`, `src/extras.js` |
| Soft, Flat and Outline pets | `src/vector.js` |
| Pet window / Pip's room | `src/index.html`, `src/app.js` / `src/room.html`, `src/room.js` |

```sh
npm install
npm run dev                   # run Pip with live reload
npm run build                 # installer for this computer
cd src-tauri && cargo test    # the brain's rules
./tools/press.sh              # re-render the README images
```

Open `src/index.html` in a browser to work on the art without building. Try `?pet=monkey&style=soft&reason=angry`.

**Windows installer from a Mac:** `brew install llvm lld nsis`, `cargo install cargo-xwin`, `rustup target add x86_64-pc-windows-msvc`, then
`PATH="/opt/homebrew/opt/llvm/bin:/opt/homebrew/opt/lld/bin:$PATH" npx tauri build --runner cargo-xwin --target x86_64-pc-windows-msvc`.
The `build` workflow in Actions builds Mac, Windows and Linux at once.

</details>

## License

MIT. Made by **Abdullah Zafar**. All characters are original.
