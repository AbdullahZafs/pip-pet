# Pip 🐝 a cute screen-time pet

A little blocky pet that lives in the corner of your screen and looks after you:

- 💧 **Drink water**: every hour (you can change it) the pet gets thirsty and asks for water. Press 💧 when you drink and it **dances**.
- 👀 **Rest your eyes**: after 20 minutes of screen time it gets tired eyes. Look away for 20 seconds and it notices by itself and cheers (the 20-20-20 rule).
- 🌙 **Go to sleep**: after your bedtime (11:30 pm unless you change it) it yawns and tells you to sleep.
- 🙆 **Stretch**: press 🙆 after a break. Dance again.
- 😴 Step away for 5 minutes and it naps until you come back.

Six pets to choose from: Shehdi the bee, Gul the flower, Pip the marshmallow, Chai the tea cup, Mano and Billo the cats.
Everything stays on your computer. No account, no internet, no tracking.

**Using it:** drag the pet to move it. Click it to give it a pat. Hover over it for the buttons. Right-click it (or use the tray / menu-bar icon) to choose a pet, change reminder times or quit.

Made by Atika Labs (Atika + Abdullah). Open source, MIT license.

---

## How it's built

| Part | Where | Language |
|---|---|---|
| The brain: timers, idle detection, tray menu, saving | `src-tauri/src/main.rs` | Rust |
| The pets: 3D cubes, faces, moods | `src/characters.js` | JavaScript |
| Tricks and dances | `src/tricks.js` | JavaScript |
| Showing moods, bubbles, buttons | `src/stage.js`, `src/app.js`, `src/pet.css` | JS + CSS |

The app uses [Tauri](https://tauri.app): the Rust part runs natively on macOS, Windows and Linux, and the pet is drawn by the computer's own web view, so the app stays small.

**Working on the art (Atika):** open `src/index.html` straight in Chrome. Without the Rust brain it pretends. Add `?pet=billo&reason=thirsty` to the address to see a pet and reminder (`reason` = happy, thirsty, tired, bedtime, away), or `&do=drink` to see the water dance. Right-click switches pets.

**Running it (needs Rust + Node):**

```sh
npm install
npm run dev      # opens Pip, reloads when you change things
npm run build    # makes the installer for this computer (src-tauri/target/release/bundle)
```

**Windows + Linux installers:** push to GitHub and run the `build` workflow (Actions tab). It builds the Mac `.dmg`, Windows `.msi`/`.exe` and Linux `.deb`/`.AppImage`.

Settings and today's counts are saved in `pip.json` in the app's data folder
(Mac: `~/Library/Application Support/com.atikalabs.pip`, Windows: `%APPDATA%\com.atikalabs.pip`, Linux: `~/.local/share/com.atikalabs.pip`).
