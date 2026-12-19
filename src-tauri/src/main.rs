// Pip's brain. Runs natively on macOS, Windows and Linux.
//
// Once a second it asks the operating system how long it's been since the
// last mouse/keyboard input, checks the clock, and decides how the pet feels:
//   away     no input for 5 minutes          -> pet naps
//   bedtime  it's past your bedtime          -> pet yawns, tells you to sleep
//   thirsty  no water for `water_min` min    -> pet asks for water
//   tired    `eye_min` min of screen time    -> pet asks you to look away
//   happy    all good
// Looking away for 20 seconds counts as an eye break by itself. Water and
// stretches are logged with the buttons / menu. Each one makes the pet dance.
// Everything is saved in one small JSON file on this computer. No internet.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use chrono::{Local, Timelike};
use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf, sync::Mutex, thread, time::Duration};
use tauri::{
    menu::{CheckMenuItem, IsMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::TrayIconBuilder,
    AppHandle, Emitter, Manager, PhysicalPosition, State, Wry,
};

const EYE_BREAK_SECS: u64 = 20; // look away this long = eye break
const AWAY_SECS: u64 = 300; // no input this long = you're away

const PETS: [(&str, &str); 6] = [
    ("bee", "🐝 Shehdi the bee"),
    ("flower", "🌸 Gul the flower"),
    ("pip", "☁️ Pip the marshmallow"),
    ("cup", "☕ Chai the tea cup"),
    ("mano", "🐱 Mano the grey cat"),
    ("billo", "🧡 Billo the orange cat"),
];
const WATER_CHOICES: [u64; 4] = [30, 45, 60, 90];
const EYE_CHOICES: [u64; 3] = [20, 30, 45];
const BED_CHOICES: [(u32, u32); 5] = [(22, 0), (22, 30), (23, 0), (23, 30), (0, 0)];

#[derive(Serialize, Deserialize, Clone)]
#[serde(default)]
struct Settings {
    character: String,
    water_min: u64,
    eye_min: u64,
    bedtime: Option<(u32, u32)>, // None = no bedtime reminder
    wake: (u32, u32),
}
impl Default for Settings {
    fn default() -> Self {
        Settings { character: "bee".into(), water_min: 60, eye_min: 20, bedtime: Some((23, 30)), wake: (6, 0) }
    }
}

#[derive(Serialize, Deserialize, Clone, Default)]
#[serde(default)]
struct Saved {
    settings: Settings,
    day: String,
    water: u32,
    eye_breaks: u32,
    stretches: u32,
    last_water: i64, // unix seconds
}

struct Brain {
    saved: Saved,
    path: PathBuf,
    active_secs: u64, // screen time since the last eye break
    pending_eye: bool, // eye break done, cheer when they come back
    away: bool,
    reason: String,
}

#[derive(Serialize, Clone)]
struct PetState {
    reason: String,
    character: String,
    water: u32,
    eye_breaks: u32,
    stretches: u32,
}

#[derive(Serialize, Clone)]
struct Celebrate {
    kind: String,
    state: PetState,
}

impl Brain {
    fn load(path: PathBuf) -> Self {
        let saved = fs::read_to_string(&path).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
        Brain { saved, path, active_secs: 0, pending_eye: false, away: false, reason: "happy".into() }
    }
    fn save(&self) {
        if let Some(dir) = self.path.parent() {
            let _ = fs::create_dir_all(dir);
        }
        if let Ok(s) = serde_json::to_string_pretty(&self.saved) {
            let _ = fs::write(&self.path, s);
        }
    }
    fn state(&self) -> PetState {
        PetState {
            reason: self.reason.clone(),
            character: self.saved.settings.character.clone(),
            water: self.saved.water,
            eye_breaks: self.saved.eye_breaks,
            stretches: self.saved.stretches,
        }
    }
    fn new_day_check(&mut self) {
        let now = Local::now();
        let day = now.format("%Y-%m-%d").to_string();
        if self.saved.day != day {
            self.saved.day = day;
            self.saved.water = 0;
            self.saved.eye_breaks = 0;
            self.saved.stretches = 0;
            self.save();
        }
        if self.saved.last_water == 0 {
            self.saved.last_water = now.timestamp();
            self.save();
        }
    }
    fn is_bedtime(&self) -> bool {
        let Some((bh, bm)) = self.saved.settings.bedtime else { return false };
        let (wh, wm) = self.saved.settings.wake;
        let now = Local::now();
        let m = now.hour() * 60 + now.minute();
        let (b, w) = (bh * 60 + bm, wh * 60 + wm);
        if b > w { m >= b || m < w } else { m >= b && m < w }
    }

    /// One second passed. `idle` = seconds since the last mouse/keyboard input.
    /// Returns something to celebrate, if there is one.
    fn tick(&mut self, idle: u64) -> Option<&'static str> {
        self.new_day_check();
        let mut cheer = None;
        let eye_limit = self.saved.settings.eye_min * 60;

        if idle >= EYE_BREAK_SECS {
            if self.active_secs >= eye_limit {
                // they were due an eye break and took it
                self.pending_eye = true;
                self.saved.eye_breaks += 1;
                self.save();
            }
            self.active_secs = 0;
            if idle >= AWAY_SECS {
                self.away = true;
            }
        } else {
            self.active_secs += 1;
            if idle < 3 {
                if self.pending_eye {
                    self.pending_eye = false;
                    self.away = false;
                    cheer = Some("eye");
                } else if self.away {
                    self.away = false;
                    cheer = Some("welcome");
                }
            }
        }

        let thirsty = Local::now().timestamp() - self.saved.last_water >= (self.saved.settings.water_min * 60) as i64;
        self.reason = if self.away {
            "away"
        } else if self.is_bedtime() {
            "bedtime"
        } else if thirsty {
            "thirsty"
        } else if self.active_secs >= eye_limit {
            "tired"
        } else {
            "happy"
        }
        .into();
        cheer
    }
}

type BrainState = Mutex<Brain>;

fn emit_state(app: &AppHandle) {
    let s = app.state::<BrainState>().inner().lock().unwrap().state();
    let _ = app.emit("pet-state", s);
}
fn emit_cheer(app: &AppHandle, kind: &str) {
    let state = app.state::<BrainState>().inner().lock().unwrap().state();
    let _ = app.emit("celebrate", Celebrate { kind: kind.into(), state });
}

// ---------- commands the pet window can call ----------

#[tauri::command]
fn get_state(brain: State<BrainState>) -> PetState {
    brain.lock().unwrap().state()
}

#[tauri::command]
fn drank_water(app: AppHandle) {
    drink(&app);
}
fn drink(app: &AppHandle) {
    {
        let mut b = app.state::<BrainState>().inner().lock().unwrap();
        b.saved.water += 1;
        b.saved.last_water = Local::now().timestamp();
        b.reason = if b.reason == "thirsty" { "happy".into() } else { b.reason.clone() };
        b.save();
    }
    emit_cheer(app, "water");
}

#[tauri::command]
fn took_break(app: AppHandle) {
    stretch(&app);
}
fn stretch(app: &AppHandle) {
    {
        let mut b = app.state::<BrainState>().inner().lock().unwrap();
        b.saved.stretches += 1;
        b.active_secs = 0; // a real break rests the eyes too
        b.save();
    }
    emit_cheer(app, "stretch");
}

#[tauri::command]
fn open_menu(app: AppHandle) {
    if let (Some(win), Ok(menu)) = (app.get_webview_window("pet"), build_menu(&app)) {
        let _ = win.popup_menu(&menu);
    }
}

// ---------- menu (tray icon + right-click on the pet) ----------

fn build_menu(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let s = app.state::<BrainState>().inner().lock().unwrap().saved.clone();
    let visible = app.get_webview_window("pet").and_then(|w| w.is_visible().ok()).unwrap_or(true);

    let pets: Vec<CheckMenuItem<Wry>> = PETS
        .iter()
        .map(|(id, label)| CheckMenuItem::with_id(app, format!("pet:{id}"), *label, true, s.settings.character == *id, None::<&str>))
        .collect::<Result<_, _>>()?;
    let water: Vec<CheckMenuItem<Wry>> = WATER_CHOICES
        .iter()
        .map(|m| CheckMenuItem::with_id(app, format!("water:{m}"), format!("every {m} min"), true, s.settings.water_min == *m, None::<&str>))
        .collect::<Result<_, _>>()?;
    let eyes: Vec<CheckMenuItem<Wry>> = EYE_CHOICES
        .iter()
        .map(|m| CheckMenuItem::with_id(app, format!("eye:{m}"), format!("every {m} min"), true, s.settings.eye_min == *m, None::<&str>))
        .collect::<Result<_, _>>()?;
    let mut bed: Vec<CheckMenuItem<Wry>> = BED_CHOICES
        .iter()
        .map(|(h, m)| {
            let label = if *h == 0 { "midnight".to_string() } else { format!("{}:{:02} pm", h - 12, m) };
            CheckMenuItem::with_id(app, format!("bed:{h}:{m}"), label, true, s.settings.bedtime == Some((*h, *m)), None::<&str>)
        })
        .collect::<Result<_, _>>()?;
    bed.push(CheckMenuItem::with_id(app, "bed:off", "off", true, s.settings.bedtime.is_none(), None::<&str>)?);

    let today = MenuItem::with_id(
        app,
        "today",
        format!("Today: 💧 {}   👀 {}   🙆 {}", s.water, s.eye_breaks, s.stretches),
        false,
        None::<&str>,
    )?;
    Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "drink", "💧 I drank water", true, None::<&str>)?,
            &MenuItem::with_id(app, "break", "🙆 I took a break", true, None::<&str>)?,
            &today,
            &PredefinedMenuItem::separator(app)?,
            &Submenu::with_items(app, "Choose your pet", true, &refs(&pets))?,
            &Submenu::with_items(app, "Water reminder", true, &refs(&water))?,
            &Submenu::with_items(app, "Eye break reminder", true, &refs(&eyes))?,
            &Submenu::with_items(app, "Bedtime", true, &refs(&bed))?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "toggle", if visible { "Hide pet" } else { "Show pet" }, true, None::<&str>)?,
            &MenuItem::with_id(app, "quit", "Quit Pip", true, None::<&str>)?,
        ],
    )
}

fn refs(v: &[CheckMenuItem<Wry>]) -> Vec<&dyn IsMenuItem<Wry>> {
    v.iter().map(|i| i as &dyn IsMenuItem<Wry>).collect()
}

fn refresh_tray(app: &AppHandle) {
    if let (Some(tray), Ok(menu)) = (app.tray_by_id("pip"), build_menu(app)) {
        let _ = tray.set_menu(Some(menu));
    }
}

fn on_menu(app: &AppHandle, id: &str) {
    match id {
        "drink" => drink(app),
        "break" => stretch(app),
        "quit" => app.exit(0),
        "toggle" => {
            if let Some(w) = app.get_webview_window("pet") {
                if w.is_visible().unwrap_or(true) { let _ = w.hide(); } else { let _ = w.show(); }
            }
        }
        _ => {
            let mut b = app.state::<BrainState>().inner().lock().unwrap();
            let st = &mut b.saved.settings;
            if let Some(p) = id.strip_prefix("pet:") {
                st.character = p.into();
            } else if let Some(m) = id.strip_prefix("water:") {
                st.water_min = m.parse().unwrap_or(60);
            } else if let Some(m) = id.strip_prefix("eye:") {
                st.eye_min = m.parse().unwrap_or(20);
            } else if id == "bed:off" {
                st.bedtime = None;
            } else if let Some(t) = id.strip_prefix("bed:") {
                let mut it = t.split(':').filter_map(|x| x.parse().ok());
                st.bedtime = Some((it.next().unwrap_or(23), it.next().unwrap_or(30)));
            } else {
                return;
            }
            b.save();
            drop(b);
            emit_state(app);
        }
    }
    refresh_tray(app);
}

/// Seconds since the last mouse or keyboard input, from the operating system.
fn idle_seconds() -> u64 {
    user_idle::UserIdle::get_time().map(|t| t.as_seconds()).unwrap_or(0)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_state, drank_water, took_break, open_menu])
        .on_menu_event(|app, e| on_menu(app, e.id().as_ref()))
        .setup(|app| {
            // menu-bar / tray app: no Dock icon on the Mac
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let path = app.path().app_data_dir()?.join("pip.json");
            let mut brain = Brain::load(path);
            brain.tick(0);
            app.manage(Mutex::new(brain));

            let handle = app.handle().clone();
            TrayIconBuilder::with_id("pip")
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Pip")
                .menu(&build_menu(&handle)?)
                .show_menu_on_left_click(true)
                .build(app)?;

            // sit in the bottom-right corner of the screen
            if let Some(win) = app.get_webview_window("pet") {
                if let Ok(Some(mon)) = win.current_monitor() {
                    let (ms, mp) = (mon.size(), mon.position());
                    let ws = win.outer_size()?;
                    let x = mp.x + ms.width as i32 - ws.width as i32 - (24.0 * mon.scale_factor()) as i32;
                    let y = mp.y + ms.height as i32 - ws.height as i32 - (70.0 * mon.scale_factor()) as i32;
                    win.set_position(PhysicalPosition::new(x, y))?;
                }
                win.show()?;
            }

            // the heartbeat: once a second
            thread::spawn(move || {
                let mut last = String::new();
                let mut last_today = (0, 0, 0);
                loop {
                    thread::sleep(Duration::from_secs(1));
                    let idle = idle_seconds();
                    let (cheer, state) = {
                        let mut b = handle.state::<BrainState>().inner().lock().unwrap();
                        let c = b.tick(idle);
                        (c, b.state())
                    };
                    if let Some(kind) = cheer {
                        emit_cheer(&handle, kind);
                    }
                    if state.reason != last {
                        last = state.reason.clone();
                        let _ = handle.emit("pet-state", state.clone());
                    }
                    let today = (state.water, state.eye_breaks, state.stretches);
                    if today != last_today {
                        last_today = today;
                        refresh_tray(&handle);
                    }
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Pip could not start");
}
