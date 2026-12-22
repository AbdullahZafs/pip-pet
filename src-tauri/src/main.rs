// Pip: a cute screen-time pet. Runs natively on macOS, Windows and Linux.
//
//   brain.rs     settings, stats, stars + hats, how the pet feels
//   activity.rs  which app / website is in front (doomscroll check)
//   main.rs      windows, tray + right-click menu, shortcuts, the heartbeat
//
// Two windows: "pet" (see-through, always on top, the pet itself) and
// "room" (Pip's room: stats, hat shop, settings), opened from the menu.
// Everything is saved in pip.json on this computer. No internet.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod activity;
mod brain;

use brain::{Brain, Snapshot};
use chrono::Local;
use std::{sync::Mutex, thread, time::Duration};
use tauri::{
    menu::{CheckMenuItem, IsMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::TrayIconBuilder,
    AppHandle, Emitter, LogicalSize, Manager, PhysicalPosition, WebviewUrl, WebviewWindowBuilder, WindowEvent, Wry,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_global_shortcut::ShortcutState;

const WATER_SHORTCUT: &str = "Ctrl+Alt+W";

const PETS: [(&str, &str); 13] = [
    ("bee", "🐝 Honey the bee"),
    ("flower", "🌸 Petal the flower"),
    ("pip", "☁️ Pip the marshmallow"),
    ("cup", "☕ Cuppa the tea cup"),
    ("mano", "🐱 Misty the grey cat"),
    ("billo", "🧡 Ginger the orange cat"),
    ("penguin", "🐧 Frost the penguin"),
    ("chip", "💾 Chippy the computer chip"),
    ("shroom", "🍄 Button the mushroom"),
    ("orbit", "🪐 Orbit the space critter"),
    ("monkey", "🐒 Coco the cheeky monkey"),
    ("dragon", "🐉 Ember the little dragon"),
    ("ninja", "🥷 Plum the ninja owl"),
];

type BrainState = Mutex<Brain>;
fn brain(app: &AppHandle) -> std::sync::MutexGuard<'_, Brain> {
    app.state::<BrainState>().inner().lock().unwrap()
}

#[derive(serde::Serialize, Clone)]
struct Celebrate {
    kind: String,
    state: Snapshot,
}

fn emit_state(app: &AppHandle) {
    let s = brain(app).snapshot();
    let _ = app.emit("pet-state", s);
}
fn cheer(app: &AppHandle, kind: &str) {
    let state = brain(app).snapshot();
    let _ = app.emit("celebrate", Celebrate { kind: kind.into(), state });
    refresh_tray(app);
}

fn window_size(size: &str) -> (f64, f64) {
    match size {
        "s" => (240.0, 280.0),
        "l" => (380.0, 440.0),
        _ => (300.0, 350.0),
    }
}

// ---------- commands the windows can call ----------

#[tauri::command]
fn get_state(app: AppHandle) -> Snapshot {
    brain(&app).snapshot()
}
#[tauri::command]
fn drank_water(app: AppHandle) {
    brain(&app).drink();
    cheer(&app, "water");
}
#[tauri::command]
fn took_break(app: AppHandle) {
    brain(&app).stretch();
    cheer(&app, "stretch");
}
#[tauri::command]
fn eye_break_done(app: AppHandle) {
    brain(&app).eye_break();
    cheer(&app, "eye");
}
#[tauri::command]
fn start_eye_break(app: AppHandle) {
    if let Some(w) = app.get_webview_window("pet") {
        let _ = w.show();
    }
    let _ = app.emit_to("pet", "start-eye-break", ());
}
#[tauri::command]
fn buy_hat(app: AppHandle, id: String) -> Result<(), String> {
    brain(&app).buy_hat(&id)?;
    emit_state(&app);
    Ok(())
}
#[tauri::command]
fn snooze(app: AppHandle, minutes: i64) {
    set_snooze(&app, minutes);
}
fn set_snooze(app: &AppHandle, minutes: i64) {
    {
        let mut b = brain(app);
        b.saved.snooze_until = if minutes <= 0 {
            0
        } else if minutes >= 24 * 60 {
            // until tomorrow morning (wake-up time)
            let (wh, wm) = b.saved.settings.wake;
            let now = Local::now();
            let mut t = now.date_naive().and_hms_opt(wh, wm, 0).unwrap();
            if t <= now.naive_local() {
                t += chrono::Duration::days(1);
            }
            t.and_local_timezone(Local).single().map(|d| d.timestamp()).unwrap_or(0)
        } else {
            Local::now().timestamp() + minutes * 60
        };
        b.save();
    }
    emit_state(app);
    refresh_tray(app);
}

/// Change some settings. `patch` holds only the fields to change.
#[tauri::command]
fn save_settings(app: AppHandle, patch: serde_json::Value) -> Result<(), String> {
    let (old, new) = {
        let mut b = brain(&app);
        let old = b.saved.settings.clone();
        let mut v = serde_json::to_value(&old).map_err(|e| e.to_string())?;
        if let (Some(obj), Some(p)) = (v.as_object_mut(), patch.as_object()) {
            for (k, val) in p {
                obj.insert(k.clone(), val.clone());
            }
        }
        let mut new: brain::Settings = serde_json::from_value(v).map_err(|e| format!("bad setting: {e}"))?;
        if let Some(h) = &new.hat {
            if !b.saved.hats.contains(h) {
                new.hat = old.hat.clone();
            }
        }
        b.saved.settings = new.clone();
        b.save();
        (old, new)
    };
    if old.size != new.size {
        if let Some(w) = app.get_webview_window("pet") {
            let (wd, ht) = window_size(&new.size);
            let _ = w.set_size(LogicalSize::new(wd, ht));
        }
    }
    if old.autostart != new.autostart {
        apply_autostart(&app, new.autostart);
    }
    emit_state(&app);
    refresh_tray(&app);
    Ok(())
}

#[tauri::command]
fn reset_sites(app: AppHandle) {
    brain(&app).saved.settings.doom_sites = brain::default_sites();
    brain(&app).save();
    emit_state(&app);
}

#[tauri::command]
fn open_menu(app: AppHandle) {
    if let (Some(win), Ok(menu)) = (app.get_webview_window("pet"), build_menu(&app)) {
        let _ = win.popup_menu(&menu);
    }
}

#[tauri::command]
fn open_room(app: AppHandle, tab: Option<String>) {
    show_room(&app, tab.as_deref());
}
fn show_room(app: &AppHandle, tab: Option<&str>) {
    if let Some(w) = app.get_webview_window("room") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
        if let Some(t) = tab {
            let _ = app.emit_to("room", "room-tab", t);
        }
        return;
    }
    let url = format!("room.html#{}", tab.unwrap_or("today"));
    let b = WebviewWindowBuilder::new(app, "room", WebviewUrl::App(url.into()))
        .title("Pip's room")
        .inner_size(980.0, 720.0)
        .min_inner_size(780.0, 560.0)
        .center()
        .focused(true);
    // macOS look: traffic lights over the content, frosted sidebar (like System Settings)
    #[cfg(target_os = "macos")]
    let b = b
        .title_bar_style(tauri::TitleBarStyle::Overlay)
        .hidden_title(true)
        .transparent(true)
        .effects(
            tauri::window::EffectsBuilder::new()
                .effect(tauri::window::Effect::Sidebar)
                .state(tauri::window::EffectState::FollowsWindowActiveState)
                .build(),
        );
    let _ = b.build();
}

fn apply_autostart(app: &AppHandle, on: bool) {
    // only the installed app registers itself, not test builds
    if cfg!(debug_assertions) {
        return;
    }
    let m = app.autolaunch();
    let _ = if on { m.enable() } else { m.disable() };
}

// ---------- menu (tray icon + right-click on the pet) ----------

fn refs(v: &[CheckMenuItem<Wry>]) -> Vec<&dyn IsMenuItem<Wry>> {
    v.iter().map(|i| i as &dyn IsMenuItem<Wry>).collect()
}

fn build_menu(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let saved = brain(app).saved.clone();
    let s = &saved.settings;
    let t = &saved.today;
    let visible = app.get_webview_window("pet").and_then(|w| w.is_visible().ok()).unwrap_or(true);
    let snoozed = Local::now().timestamp() < saved.snooze_until;

    let pets: Vec<CheckMenuItem<Wry>> = PETS
        .iter()
        .map(|(id, label)| CheckMenuItem::with_id(app, format!("pet:{id}"), *label, true, s.character == *id, None::<&str>))
        .collect::<Result<_, _>>()?;
    let styles: Vec<CheckMenuItem<Wry>> = [("soft", "Soft"), ("flat", "Flat"), ("outline", "Outline"), ("blocky", "Blocky 3D"), ("pixel", "Pixel")]
        .iter()
        .map(|(id, label)| CheckMenuItem::with_id(app, format!("style:{id}"), *label, true, s.style == *id, None::<&str>))
        .collect::<Result<_, _>>()?;
    let grounds: Vec<CheckMenuItem<Wry>> = [
        ("lilac", "💜 Lilac"),
        ("grass", "🌱 Grass block"),
        ("snow", "❄️ Snow block"),
        ("sand", "🏝️ Sand block"),
        ("stone", "🪨 Stone block"),
        ("none", "No ground"),
    ]
    .iter()
    .map(|(id, label)| CheckMenuItem::with_id(app, format!("ground:{id}"), *label, true, s.ground == *id, None::<&str>))
    .collect::<Result<_, _>>()?;
    let sizes: Vec<CheckMenuItem<Wry>> = [("s", "Small"), ("m", "Medium"), ("l", "Large")]
        .iter()
        .map(|(id, label)| CheckMenuItem::with_id(app, format!("size:{id}"), *label, true, s.size == *id, None::<&str>))
        .collect::<Result<_, _>>()?;
    let snooze_items = [
        MenuItem::with_id(app, "snooze:30", "for 30 minutes", true, None::<&str>)?,
        MenuItem::with_id(app, "snooze:60", "for 1 hour", true, None::<&str>)?,
        MenuItem::with_id(app, "snooze:120", "for 2 hours", true, None::<&str>)?,
        MenuItem::with_id(app, "snooze:1440", "until tomorrow", true, None::<&str>)?,
        MenuItem::with_id(app, "snooze:0", "turn reminders back on", snoozed, None::<&str>)?,
    ];
    let snooze_refs: Vec<&dyn IsMenuItem<Wry>> = snooze_items.iter().map(|i| i as &dyn IsMenuItem<Wry>).collect();

    let today = MenuItem::with_id(
        app,
        "today",
        format!("Today: 💧 {}/{}   👀 {}   🙆 {}   ⭐ {}", t.water, s.water_goal, t.eye_breaks, t.stretches, saved.stars),
        false,
        None::<&str>,
    )?;
    Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "drink", "💧 I drank water", true, Some(WATER_SHORTCUT))?,
            &MenuItem::with_id(app, "eye", "👀 Eye break (20 seconds)", true, None::<&str>)?,
            &MenuItem::with_id(app, "break", "🙆 I took a break", true, None::<&str>)?,
            &today,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "room", "🏠 Pip's room (stats, hats, settings)…", true, None::<&str>)?,
            &Submenu::with_items(app, "Choose your pet", true, &refs(&pets))?,
            &Submenu::with_items(app, "Style", true, &refs(&styles))?,
            &Submenu::with_items(app, "Ground", true, &refs(&grounds))?,
            &Submenu::with_items(app, "Size", true, &refs(&sizes))?,
            &Submenu::with_items(app, if snoozed { "Reminders snoozed 💤" } else { "Snooze reminders" }, true, &snooze_refs)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "toggle", if visible { "Hide pet" } else { "Show pet" }, true, None::<&str>)?,
            &MenuItem::with_id(app, "quit", "Quit Pip", true, None::<&str>)?,
        ],
    )
}

fn refresh_tray(app: &AppHandle) {
    if let (Some(tray), Ok(menu)) = (app.tray_by_id("pip"), build_menu(app)) {
        let _ = tray.set_menu(Some(menu));
    }
}

fn on_menu(app: &AppHandle, id: &str) {
    let patch = |k: &str, v: serde_json::Value| {
        let _ = save_settings(app.clone(), serde_json::json!({ k: v }));
    };
    match id {
        "drink" => drank_water(app.clone()),
        "break" => took_break(app.clone()),
        "eye" => start_eye_break(app.clone()),
        "room" => show_room(app, None),
        "quit" => {
            brain(app).save();
            app.exit(0)
        }
        "toggle" => {
            if let Some(w) = app.get_webview_window("pet") {
                if w.is_visible().unwrap_or(true) {
                    let _ = w.hide();
                } else {
                    let _ = w.show();
                }
            }
            refresh_tray(app);
        }
        _ => {
            if let Some(v) = id.strip_prefix("pet:") {
                patch("character", v.into());
            } else if let Some(v) = id.strip_prefix("style:") {
                patch("style", v.into());
            } else if let Some(v) = id.strip_prefix("ground:") {
                patch("ground", v.into());
            } else if let Some(v) = id.strip_prefix("size:") {
                patch("size", v.into());
            } else if let Some(v) = id.strip_prefix("snooze:") {
                set_snooze(app, v.parse().unwrap_or(0));
            }
        }
    }
}

/// Seconds since the last mouse or keyboard input, from the operating system.
fn idle_seconds() -> u64 {
    user_idle::UserIdle::get_time().map(|t| t.as_seconds()).unwrap_or(0)
}

fn place_pet(app: &AppHandle) -> tauri::Result<()> {
    let Some(win) = app.get_webview_window("pet") else { return Ok(()) };
    let (size, pos) = {
        let b = brain(app);
        (b.saved.settings.size.clone(), b.saved.pos)
    };
    let (wd, ht) = window_size(&size);
    win.set_size(LogicalSize::new(wd, ht))?;
    let ws = win.outer_size()?;
    // last place it was dragged to, if that's still on a screen
    let on_screen = |x: i32, y: i32| {
        win.available_monitors().unwrap_or_default().iter().any(|m| {
            let (p, s) = (m.position(), m.size());
            x + 40 >= p.x && y + 40 >= p.y && x + 40 <= p.x + s.width as i32 && y + 40 <= p.y + s.height as i32
        })
    };
    match pos.filter(|(x, y)| on_screen(*x, *y)) {
        Some((x, y)) => win.set_position(PhysicalPosition::new(x, y))?,
        None => {
            if let Some(mon) = win.primary_monitor()?.or(win.current_monitor()?) {
                let (ms, mp, k) = (mon.size(), mon.position(), mon.scale_factor());
                let x = mp.x + ms.width as i32 - ws.width as i32 - (24.0 * k) as i32;
                let y = mp.y + ms.height as i32 - ws.height as i32 - (70.0 * k) as i32;
                win.set_position(PhysicalPosition::new(x, y))?;
            }
        }
    }
    win.show()?;
    Ok(())
}

fn main() {
    tauri::Builder::default()
        // a second launch just shows the pet that's already running
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(w) = app.get_webview_window("pet") {
                let _ = w.show();
            }
            show_room(app, None);
        }))
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_shortcuts([WATER_SHORTCUT])
                .expect("shortcut")
                .with_handler(|app, _, e| {
                    if e.state == ShortcutState::Pressed {
                        drank_water(app.clone());
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            get_state,
            drank_water,
            took_break,
            eye_break_done,
            start_eye_break,
            buy_hat,
            snooze,
            save_settings,
            reset_sites,
            open_menu,
            open_room
        ])
        .on_menu_event(|app, e| on_menu(app, e.id().as_ref()))
        .on_window_event(|win, e| {
            if win.label() == "pet" {
                if let WindowEvent::Moved(p) = e {
                    let mut b = brain(win.app_handle());
                    b.saved.pos = Some((p.x, p.y));
                    b.dirty = true;
                }
            }
        })
        .setup(|app| {
            // tray/menu-bar app: no Dock icon on the Mac
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let path = app.path().app_data_dir()?.join("pip.json");
            // the app id changed from com.atikalabs.pip: bring old settings + stats along once
            if !path.exists() {
                if let Some(old) = path.parent().and_then(|d| d.parent()).map(|d| d.join("com.atikalabs.pip").join("pip.json")) {
                    if old.exists() {
                        let _ = std::fs::create_dir_all(path.parent().unwrap());
                        let _ = std::fs::copy(&old, &path);
                    }
                }
            }
            let mut b = Brain::load(path);
            b.tick(0, None);
            let autostart = b.saved.settings.autostart;
            app.manage(Mutex::new(b));

            let handle = app.handle().clone();
            apply_autostart(&handle, autostart);
            TrayIconBuilder::with_id("pip")
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Pip")
                .menu(&build_menu(&handle)?)
                .show_menu_on_left_click(true)
                .build(app)?;
            place_pet(&handle)?;

            // the heartbeat: once a second
            thread::spawn(move || {
                let mut last_key = String::new();
                let mut doom: Option<String> = None;
                let mut n: u64 = 0;
                loop {
                    thread::sleep(Duration::from_secs(1));
                    n += 1;
                    let idle = idle_seconds();
                    // look at the screen every 3 seconds (cheap, and the Mac browser check runs a script)
                    if n % 3 == 0 {
                        let sites = {
                            let b = brain(&handle);
                            b.saved.settings.doom_on.then(|| b.saved.settings.doom_sites.clone())
                        };
                        doom = sites.and_then(|s| activity::current().and_then(|a| activity::matches(&a, &s)));
                    }
                    let (c, key) = {
                        let mut b = brain(&handle);
                        let c = b.tick(idle, doom.clone());
                        if (b.dirty && n % 10 == 0) || n % 60 == 0 {
                            b.save();
                        }
                        (c, b.key())
                    };
                    if let Some(kind) = c {
                        cheer(&handle, kind);
                    }
                    if key != last_key {
                        last_key = key;
                        emit_state(&handle);
                        refresh_tray(&handle);
                    }
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Pip could not start");
}
