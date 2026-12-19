# Pip 🐝 a cute screen-time pet

A little blocky pet that lives in the corner of your screen and looks after you:

- 💧 **Drink water**: every hour (you choose) the pet gets thirsty. Press 💧 or <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>W</kbd> when you drink and it **dances**. Daily goal + streak.
- 👀 **Rest your eyes**: after 20 minutes of screen time it gets tired eyes. Look away for 20 seconds and it notices by itself, or click it for a guided 20-second eye break.
- 📵 **Doomscrolling**: it sees which app or website is in front (TikTok, Instagram, Reels, Shorts, Reddit, X…). 15 minutes in, it gets sad. Close it and it cheers.
- 🌙 **Go to sleep**: after your bedtime it yawns and tells you to sleep. 45 minutes later it gets sad about it.
- 🙆 **Stretch**: press 🙆 after a break. Dance again.
- ⭐ **Stars and hats**: every good habit earns a star. Spend them on 8 hats in the hat shop.
- 🏠 **Pip's room**: today's numbers, the last 7 days, pets, hats and all settings.
- 💤 Snooze for meetings or exams. Starts with your computer. Only ever one Pip running.

**9 pets**: Shehdi the bee, Gul the flower, Pip the marshmallow, Chai the tea cup, Mano and Billo the cats, Barfi the penguin, Chippy the computer chip, Khumbi the mushroom.
**2 styles**: blocky 3D (made of little cubes, Minecraft style) or flat pixel. **Grounds**: lilac, grass block, snow block, sand block, stone block or none. 3 sizes.
All our own characters. Everything stays on your computer. No account, no internet, no tracking.

**Using it:** drag the pet to move it. Click it to give it a pat. Hover over it for the buttons. Right-click it (or use the tray / menu-bar icon) for the menu.

**On a Mac**, Pip asks once to "control" Safari/Chrome: that only lets it read the open tab's address for the doomscroll check.

Made by Atika Labs (Atika + Abdullah). Open source, MIT license.

---

## How it's built

| Part | Where | Language |
|---|---|---|
| The brain: moods, timers, stars, hats, saving | `src-tauri/src/brain.rs` | Rust |
| Windows, tray menu, shortcut, start at login | `src-tauri/src/main.rs` | Rust |
| Doomscroll check: app / window / browser tab in front | `src-tauri/src/activity.rs` | Rust |
| The pets: 3D cubes, faces, moods | `src/characters.js` | JavaScript |
| New pets, grounds, hats | `src/extras.js` | JavaScript |
| Pip's room window | `src/room.html`, `room.js`, `room.css` | HTML/JS/CSS |
| Tricks and dances | `src/tricks.js` | JavaScript |
| Showing moods, bubbles, buttons | `src/stage.js`, `src/app.js`, `src/pet.css` | JS + CSS |

The app uses [Tauri](https://tauri.app): the Rust part runs natively on macOS, Windows and Linux, and the pet is drawn by the computer's own web view, so the app stays small.

**Working on the art (Atika):** open `src/index.html` straight in Chrome. Without the Rust brain it pretends. Add `?pet=billo&reason=thirsty&style=pixel&ground=grass&hat=crown` to the address to try things (`reason` = happy, thirsty, tired, bedtime, late, doom, away), `&do=drink` for the water dance or `&do=eye` for the eye break. Right-click switches pets. `src/room.html` also opens in Chrome with made-up numbers.

**Running it (needs Rust + Node):**

```sh
npm install
npm run dev      # opens Pip, reloads when you change things
npm run build    # makes the installer for this computer (src-tauri/target/release/bundle)
```

**Tests:** `cd src-tauri && cargo test` checks the brain's rules (thirst, eye breaks, doomscrolling, snooze, hats).

**Windows installer from a Mac:** needs `brew install llvm lld nsis`, `cargo install cargo-xwin`, `rustup target add x86_64-pc-windows-msvc`, then

```sh
export PATH="/opt/homebrew/opt/llvm/bin:/opt/homebrew/opt/lld/bin:$PATH"
npx tauri build --runner cargo-xwin --target x86_64-pc-windows-msvc
```

The installer lands in `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/`.

**Linux (and all three at once):** push to GitHub and run the `build` workflow (Actions tab). It builds the Mac `.dmg`, Windows `.msi`/`.exe` and Linux `.deb`/`.AppImage`.

Settings and today's counts are saved in `pip.json` in the app's data folder
(Mac: `~/Library/Application Support/com.atikalabs.pip`, Windows: `%APPDATA%\com.atikalabs.pip`, Linux: `~/.local/share/com.atikalabs.pip`).
