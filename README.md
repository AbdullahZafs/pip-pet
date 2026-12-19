# Pip: a screen-time pet 🐝

A small pet that lives in the corner of your screen. It reminds you to drink water, rest your eyes and go to bed, and it gets sad, then angry, when you doomscroll. Every good habit makes it dance.

Pip is free and open source. It runs on **macOS** and **Windows** (Linux builds from source), keeps everything on your own computer, and has no account, no ads and no tracking.

![Pets in the Soft, Flat and Outline styles](docs/styles.png)

## Download

Get the latest installer from **[Releases](../../releases/latest)**:

| Computer | File |
|---|---|
| Windows 10 / 11 | `Pip-…-Windows-setup.exe` |
| Mac (Apple silicon) | `Pip-…-Mac.dmg` |

The installers aren't signed yet, so the first launch needs one extra step:
- **Windows:** if SmartScreen appears, click **More info → Run anyway**.
- **Mac:** right-click Pip in Applications and choose **Open**.

## What Pip does

| When… | Pip… |
|---|---|
| you haven't had water for an hour | gets thirsty. Log a glass with 💧 or <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>W</kbd> and it dances |
| you've looked at the screen for 20 minutes | gets tired eyes. Look away for 20 seconds (it notices by itself) or click it for a guided eye break |
| you open Instagram, TikTok, Reels, Shorts, X, Reddit… | gets **sad** straight away |
| you keep scrolling for **10 minutes** | gets **angry** (stomps, red cheeks, Ginger knocks your phone off the table) |
| you close the app | calms down, cheers and gives you a ⭐ |
| it's past your bedtime | yawns and tells you to sleep. Much later, it gets sad about it |
| you're away for 5 minutes | naps until you're back |

![Sad and angry moods](docs/moods.png)

Every good habit earns a ⭐. Spend stars on 8 hats in the Hat Shop.

## Pets and styles

**12 pets:** Honey the bee, Petal the flower, Pip the marshmallow, Cuppa the tea cup, Misty and Ginger the cats, Frost the penguin, Chippy the computer chip, Button the mushroom, and three with extra-expressive faces:
- **Orbit the space critter:** big ears that droop when you scroll, red exhausted eyes after too much screen time.
- **Coco the cheeky monkey:** smug grin, thinks hard about water, panics at reels, plots revenge when angry, big-brain moment after a break.
- **Ember the little dragon:** big gummy grin, derpy tongue-out, puppy eyes when you scroll, side-eye when it's angry.

**5 styles:** Soft, Flat, Outline, Blocky 3D (made of little cubes) and Pixel. Blocky pets can stand on grass, snow, sand or stone blocks. There are three sizes.

![Orbit, Coco and Ember: happy, sad, exhausted, thinking, big brain, angry](docs/new-pets.png)

![Blocky pets with hats and grounds](docs/blocky.png)

## Pip's room

Open it from the 🏠 button or the menu-bar / tray icon. It shows today's status, activity rings, a timeline of your good habits, a 7-day chart, pets and styles, the Hat Shop, and every setting: reminder times, water goal, bedtime, the doomscroll list and the angry limit.

![Pip's room](docs/room-today.png)

## Using it

- **Drag** the pet anywhere. It remembers the spot.
- **Click** it to give it a pat. When its eyes are tired, a click starts a 20-second eye break.
- **Hover** over it for the buttons. **Right-click** it, or use the menu-bar / tray icon, for the menu.
- **Snooze** reminders for meetings or exams from the menu.

**Mac note:** the first time Safari or Chrome is open, Pip asks to "control" the browser. That only lets it read the address of the open tab, to spot reels. If you say no, Pip only sees app names.

**Privacy:** everything stays in one small file (`pip.json`) on your computer:
Mac `~/Library/Application Support/com.abdullahzafar.pip`, Windows `%APPDATA%\com.abdullahzafar.pip`, Linux `~/.local/share/com.abdullahzafar.pip`.

---

## For developers

Pip is a [Tauri 2](https://tauri.app) app. The core is **Rust**, and the pets are drawn with HTML, CSS and SVG in the system's own web view, so the installers are about 2 MB.

| Part | File |
|---|---|
| The brain: moods, timers, doomscroll rules, stars, hats, saving | `src-tauri/src/brain.rs` |
| Which app or website is in front | `src-tauri/src/activity.rs` |
| Windows, tray menu, shortcut, start at login | `src-tauri/src/main.rs` |
| Blocky pets, faces, moods | `src/characters.js`, `src/extras.js` |
| Soft / Flat / Outline pets | `src/vector.js` |
| Tricks and dances | `src/tricks.js` |
| Pet window | `src/index.html`, `src/app.js`, `src/stage.js`, `src/pet.css`, `src/pets.css` |
| Pip's room | `src/room.html`, `src/room.js`, `src/room.css` |
| Line icons | `src/icons.js` |

```sh
npm install
npm run dev                   # run Pip, reloads on changes
npm run build                 # installer for this computer
cd src-tauri && cargo test    # the brain's rules
```

**Working on the art without building:** open `src/index.html` in a browser. It fakes the brain, so you can add `?pet=billo&style=soft&reason=angry&hat=crown` (`reason` = happy, thirsty, tired, bedtime, late, doom, angry, away) or `&do=drink`. `src/room.html` also opens with made-up numbers.

**Windows installer from a Mac:** `brew install llvm lld nsis`, `cargo install cargo-xwin`, `rustup target add x86_64-pc-windows-msvc`, then

```sh
PATH="/opt/homebrew/opt/llvm/bin:/opt/homebrew/opt/lld/bin:$PATH" \
  npx tauri build --runner cargo-xwin --target x86_64-pc-windows-msvc
```

Build the Mac app *without* those LLVM folders on `PATH`.

**All platforms at once:** run the `build` workflow from the Actions tab. It builds the Mac, Windows and Linux installers into a draft release.

## Credits

Made by **Abdullah Zafar**. All characters are original designs: the blocky style is inspired by voxel games, but none of the characters come from a game, film or show.

MIT license. See [LICENSE](LICENSE).
