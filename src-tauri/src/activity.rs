// What's on screen right now: the app in front, its window title and (on
// the Mac, for browsers) the web address. Used to spot doomscrolling.

#[cfg(target_os = "macos")]
use std::process::Command;

pub struct Activity {
    pub app: String,
    /// app name + window title + address, lowercased, for matching
    pub haystack: String,
}

pub fn current() -> Option<Activity> {
    let w = active_win_pos_rs::get_active_window().ok()?;
    let app = w.app_name.clone();
    #[allow(unused_mut)]
    let mut hay = format!("{} {}", w.app_name, w.title);
    #[cfg(target_os = "macos")]
    if let Some(url) = mac_browser_url(&w.app_name) {
        hay.push(' ');
        hay.push_str(&url);
    }
    Some(Activity { app, haystack: hay.to_lowercase() })
}

/// The first site from `sites` found in what's on screen.
pub fn matches(act: &Activity, sites: &[String]) -> Option<String> {
    if act.app.to_lowercase().contains("pip") && act.app.len() < 5 {
        return None; // that's us
    }
    sites
        .iter()
        .map(|s| s.trim().to_lowercase())
        .filter(|s| !s.is_empty())
        .find(|s| act.haystack.contains(s.as_str()))
}

/// On the Mac, other apps' window titles need Screen Recording permission,
/// so for browsers ask the browser itself for the address of the open tab.
/// macOS asks the user once: "Pip wants to control Safari".
#[cfg(target_os = "macos")]
fn mac_browser_url(app: &str) -> Option<String> {
    let script = match app {
        "Safari" | "Safari Technology Preview" => format!("tell application \"{app}\" to return URL of current tab of front window"),
        "Google Chrome" | "Google Chrome Canary" | "Brave Browser" | "Microsoft Edge" | "Arc" | "Vivaldi" | "Opera" | "Chromium" => {
            format!("tell application \"{app}\" to return URL of active tab of front window")
        }
        _ => return None,
    };
    let out = Command::new("osascript").arg("-e").arg(script).output().ok()?;
    if !out.status.success() {
        return None;
    }
    Some(String::from_utf8_lossy(&out.stdout).trim().to_string())
}
