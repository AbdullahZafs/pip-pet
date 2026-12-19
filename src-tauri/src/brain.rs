// Pip's brain: settings, today's numbers, history, stars and hats, and the
// once-a-second decision about how the pet feels.
//
//   away     no input for 5 minutes             -> naps
//   doom     a reels / social site is open       -> sad straight away
//   angry    `doom_min` (10) min of scrolling    -> angry (Billo knocks the phone)
//   bedtime  past bedtime                        -> yawns, says go to sleep
//   late     45+ min past bedtime                -> sad, begs you to sleep
//   thirsty  no water for `water_min` min        -> asks for water
//   tired    `eye_min` min of screen time        -> asks you to look away
//   happy    all good (or reminders snoozed)
//
// Good things earn a star and a dance: water, eye break, stretch, and closing
// a doomscroll site after the pet got sad. Stars buy hats.

use chrono::{Local, Timelike};
use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf};

pub const EYE_BREAK_SECS: u64 = 20;
pub const AWAY_SECS: u64 = 300;
const ESCAPE_SECS: u64 = 8; // off the site this long after being sad = "you closed it!"
const DOOM_RESET_SECS: u64 = 120; // short tab switches don't reset the scroll timer

pub const HATS: [(&str, u32); 8] = [
    ("party", 3),
    ("beanie", 5),
    ("flowers", 8),
    ("cap", 10),
    ("chef", 12),
    ("crown", 15),
    ("headphones", 18),
    ("wizard", 20),
];

pub fn default_sites() -> Vec<String> {
    [
        "tiktok", "instagram", "reels", "facebook", "reddit", "twitter.com", "//x.com", " / x", "youtube.com/shorts",
        "shorts - youtube", "snapchat", "threads.net", "9gag", "pinterest", "likee",
    ]
    .iter()
    .map(|s| s.to_string())
    .collect()
}

#[derive(Serialize, Deserialize, Clone, PartialEq)]
#[serde(default)]
pub struct Settings {
    pub character: String,
    pub style: String,  // "blocky" (3D cubes) or "pixel" (flat)
    pub ground: String, // lilac, grass, snow, sand, stone, none
    pub size: String,   // s, m, l
    pub hat: Option<String>,
    pub water_min: u64,
    pub water_goal: u32,
    pub eye_min: u64,
    pub bedtime: Option<(u32, u32)>,
    pub wake: (u32, u32),
    pub doom_on: bool,
    pub doom_min: u64,
    pub doom_sites: Vec<String>,
    pub sound: bool,
    pub autostart: bool,
    pub tricks: bool,
}
impl Default for Settings {
    fn default() -> Self {
        Settings {
            character: "bee".into(),
            style: "blocky".into(),
            ground: "lilac".into(),
            size: "m".into(),
            hat: None,
            water_min: 60,
            water_goal: 8,
            eye_min: 20,
            bedtime: Some((23, 30)),
            wake: (6, 0),
            doom_on: true,
            doom_min: 10,
            doom_sites: default_sites(),
            sound: true,
            autostart: true,
            tricks: true,
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Default, PartialEq)]
#[serde(default)]
pub struct Day {
    pub date: String,
    pub water: u32,
    pub eye_breaks: u32,
    pub stretches: u32,
    pub escapes: u32,
    pub stars: u32,
    pub doom_secs: u64,
    pub screen_secs: u64,
    /// what happened when: (unix seconds, "water" | "eye" | "stretch" | "escape")
    pub events: Vec<(i64, String)>,
}

#[derive(Serialize, Deserialize, Clone, Default)]
#[serde(default)]
pub struct Saved {
    pub settings: Settings,
    pub today: Day,
    pub history: Vec<Day>, // older days, newest last (60 max)
    pub stars: u32,        // stars left to spend
    pub hats: Vec<String>, // hats bought
    pub last_water: i64,   // unix seconds
    pub snooze_until: i64,
    pub pos: Option<(i32, i32)>,
}

/// Everything the windows need to draw themselves.
#[derive(Serialize, Clone)]
pub struct Snapshot {
    pub reason: String,
    pub doom_site: Option<String>,
    pub settings: Settings,
    pub today: Day,
    pub history: Vec<Day>,
    pub stars: u32,
    pub hats: Vec<String>,
    pub hat_prices: Vec<(String, u32)>,
    pub snooze_until: i64,
    pub mins_since_water: i64,
    pub screen_mins_since_break: u64,
    pub doom_mins: u64,
}

pub struct Brain {
    pub saved: Saved,
    path: PathBuf,
    pub active_secs: u64,
    pending_eye: bool,
    away: bool,
    pub reason: String,
    doom_run: u64,
    off_doom: u64,
    doom_site: Option<String>,
    on_site: bool,
    escaped: bool,
    pub dirty: bool,
}

impl Brain {
    pub fn load(path: PathBuf) -> Self {
        let saved = fs::read_to_string(&path).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
        let mut b = Brain {
            saved,
            path,
            active_secs: 0,
            pending_eye: false,
            away: false,
            reason: "happy".into(),
            doom_run: 0,
            off_doom: 0,
            doom_site: None,
            on_site: false,
            escaped: false,
            dirty: false,
        };
        if b.saved.settings.style == "glass" {
            b.saved.settings.style = "soft".into(); // Glass style was removed
        }
        b.new_day_check();
        b
    }
    pub fn save(&mut self) {
        if let Some(dir) = self.path.parent() {
            let _ = fs::create_dir_all(dir);
        }
        if let Ok(s) = serde_json::to_string_pretty(&self.saved) {
            let _ = fs::write(&self.path, s);
        }
        self.dirty = false;
    }

    pub fn snapshot(&self) -> Snapshot {
        let now = Local::now().timestamp();
        Snapshot {
            reason: self.reason.clone(),
            doom_site: self.doom_site.clone(),
            settings: self.saved.settings.clone(),
            today: self.saved.today.clone(),
            history: self.saved.history.clone(),
            stars: self.saved.stars,
            hats: self.saved.hats.clone(),
            hat_prices: HATS.iter().map(|(h, p)| (h.to_string(), *p)).collect(),
            snooze_until: self.saved.snooze_until,
            mins_since_water: (now - self.saved.last_water) / 60,
            screen_mins_since_break: self.active_secs / 60,
            doom_mins: self.doom_run / 60,
        }
    }
    /// The parts that matter for the pet's look. When this changes, the pet is told.
    pub fn key(&self) -> String {
        let t = &self.saved.today;
        serde_json::to_string(&(
            &self.reason,
            &self.doom_site,
            &self.saved.settings,
            (t.water, t.eye_breaks, t.stretches, t.escapes, t.stars),
            self.saved.stars,
            &self.saved.hats,
            self.saved.snooze_until,
        ))
        .unwrap_or_default()
    }

    fn new_day_check(&mut self) {
        let now = Local::now();
        let date = now.format("%Y-%m-%d").to_string();
        if self.saved.today.date != date {
            let old = std::mem::take(&mut self.saved.today);
            if !old.date.is_empty() {
                self.saved.history.push(old);
                let n = self.saved.history.len();
                if n > 60 {
                    self.saved.history.drain(0..n - 60);
                }
            }
            self.saved.today.date = date;
            self.save();
        }
        if self.saved.last_water == 0 {
            self.saved.last_water = now.timestamp();
            self.save();
        }
    }

    fn star(&mut self) {
        self.saved.stars += 1;
        self.saved.today.stars += 1;
    }
    fn log(&mut self, kind: &str) {
        let ev = &mut self.saved.today.events;
        ev.push((Local::now().timestamp(), kind.into()));
        if ev.len() > 300 {
            ev.remove(0);
        }
    }
    pub fn drink(&mut self) {
        self.saved.today.water += 1;
        self.saved.last_water = Local::now().timestamp();
        self.star();
        self.log("water");
        self.save();
    }
    pub fn stretch(&mut self) {
        self.saved.today.stretches += 1;
        self.active_secs = 0;
        self.star();
        self.log("stretch");
        self.save();
    }
    pub fn eye_break(&mut self) {
        self.saved.today.eye_breaks += 1;
        self.active_secs = 0;
        self.pending_eye = false;
        self.star();
        self.log("eye");
        self.save();
    }
    pub fn buy_hat(&mut self, id: &str) -> Result<(), String> {
        let price = HATS.iter().find(|(h, _)| *h == id).map(|(_, p)| *p).ok_or("no such hat")?;
        if self.saved.hats.iter().any(|h| h == id) {
            return Ok(());
        }
        if self.saved.stars < price {
            return Err(format!("needs {price} stars"));
        }
        self.saved.stars -= price;
        self.saved.hats.push(id.into());
        self.saved.settings.hat = Some(id.into());
        self.save();
        Ok(())
    }

    /// Minutes past bedtime, if it's bedtime now.
    fn past_bedtime(&self) -> Option<u32> {
        let (bh, bm) = self.saved.settings.bedtime?;
        let (wh, wm) = self.saved.settings.wake;
        let now = Local::now();
        let m = now.hour() * 60 + now.minute();
        let (b, w) = (bh * 60 + bm, wh * 60 + wm);
        let inside = if b > w { m >= b || m < w } else { m >= b && m < w };
        inside.then(|| (m + 1440 - b) % 1440)
    }

    /// One second passed. `idle` = seconds since the last mouse/keyboard input,
    /// `doom` = the doomscroll site on screen, if any. Returns something to
    /// celebrate, if there is one.
    pub fn tick(&mut self, idle: u64, doom: Option<String>) -> Option<&'static str> {
        self.new_day_check();
        let mut cheer = None;
        let s = self.saved.settings.clone();
        let eye_limit = s.eye_min * 60;
        let doom_limit = s.doom_min * 60;
        if idle < 60 {
            self.saved.today.screen_secs += 1;
        }

        // eyes
        if idle >= EYE_BREAK_SECS {
            if self.active_secs >= eye_limit {
                self.pending_eye = true; // they were due one and took it
                self.saved.today.eye_breaks += 1;
                self.star();
                self.log("eye");
                self.dirty = true;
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

        // doomscrolling: sad as soon as a reels / social site is open, angry after doom_min minutes
        match doom.filter(|_| s.doom_on && idle < 90) {
            Some(site) => {
                self.doom_run += 1;
                self.off_doom = 0;
                self.on_site = true;
                self.escaped = false;
                self.saved.today.doom_secs += 1;
                self.doom_site = Some(site);
            }
            None => {
                self.on_site = false;
                self.off_doom += 1;
                // closed it after scrolling a while: cheer once and give a star
                if self.off_doom == ESCAPE_SECS && self.doom_run >= 60 && !self.escaped {
                    self.escaped = true;
                    self.saved.today.escapes += 1;
                    self.star();
                    self.log("escape");
                    self.dirty = true;
                    cheer = Some("escape");
                }
                if self.off_doom >= DOOM_RESET_SECS {
                    self.doom_run = 0;
                    self.doom_site = None;
                }
            }
        }

        let snoozed = Local::now().timestamp() < self.saved.snooze_until;
        let thirsty = Local::now().timestamp() - self.saved.last_water >= (s.water_min * 60) as i64;
        let bed = self.past_bedtime();
        self.reason = if self.away {
            "away"
        } else if snoozed {
            "happy"
        } else if self.on_site && self.doom_run >= doom_limit {
            "angry"
        } else if self.on_site {
            "doom"
        } else if bed.is_some_and(|m| m >= 45) {
            "late"
        } else if bed.is_some() {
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

#[cfg(test)]
mod tests {
    use super::*;

    fn brain() -> Brain {
        let p = std::env::temp_dir().join(format!("pip-test-{}.json", rand_id()));
        let mut b = Brain::load(p);
        b.saved.settings.bedtime = None; // tests shouldn't depend on the clock
        b
    }
    fn rand_id() -> u128 {
        std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()
    }
    fn run(b: &mut Brain, secs: u64, idle: u64, doom: Option<&str>) -> Vec<&'static str> {
        (0..secs).filter_map(|_| b.tick(idle, doom.map(String::from))).collect()
    }

    #[test]
    fn happy_then_thirsty_then_water_fixes_it() {
        let mut b = brain();
        run(&mut b, 1, 0, None);
        assert_eq!(b.reason, "happy");
        b.saved.last_water -= 61 * 60;
        run(&mut b, 1, 0, None);
        assert_eq!(b.reason, "thirsty");
        b.drink();
        run(&mut b, 1, 0, None);
        assert_eq!(b.reason, "happy");
        assert_eq!((b.saved.today.water, b.saved.stars), (1, 1));
    }

    #[test]
    fn tired_eyes_and_looking_away_counts() {
        let mut b = brain();
        run(&mut b, 20 * 60, 0, None);
        assert_eq!(b.reason, "tired");
        run(&mut b, 1, 25, None); // looked away 25 s
        let cheers = run(&mut b, 1, 0, None); // back
        assert_eq!(cheers, vec!["eye"]);
        assert_eq!(b.reason, "happy");
        assert_eq!(b.saved.today.eye_breaks, 1);
    }

    #[test]
    fn reels_make_sad_at_once_then_angry_after_ten_minutes() {
        let mut b = brain();
        run(&mut b, 3, 0, Some("instagram"));
        assert_eq!(b.reason, "doom");
        run(&mut b, 9 * 60, 0, Some("instagram"));
        assert_eq!(b.reason, "doom");
        run(&mut b, 60, 0, Some("instagram"));
        assert_eq!(b.reason, "angry");
        let cheers = run(&mut b, 10, 0, None);
        assert_eq!(cheers, vec!["escape"]);
        assert_eq!(b.reason, "happy");
        assert_eq!(b.saved.today.escapes, 1);
    }

    #[test]
    fn quick_peek_gives_no_star() {
        let mut b = brain();
        run(&mut b, 20, 0, Some("tiktok"));
        assert!(run(&mut b, 10, 0, None).is_empty());
        assert_eq!(b.saved.stars, 0);
    }

    #[test]
    fn quick_tab_switch_does_not_reset_scroll_timer() {
        let mut b = brain();
        run(&mut b, 8 * 60, 0, Some("tiktok"));
        run(&mut b, 30, 0, None);
        run(&mut b, 3 * 60, 0, Some("tiktok"));
        assert_eq!(b.reason, "angry");
    }

    #[test]
    fn away_naps_and_welcome_back() {
        let mut b = brain();
        run(&mut b, 1, 400, None);
        assert_eq!(b.reason, "away");
        assert_eq!(run(&mut b, 1, 0, None), vec!["welcome"]);
    }

    #[test]
    fn snooze_hides_reminders() {
        let mut b = brain();
        b.saved.last_water -= 3 * 3600;
        b.saved.snooze_until = Local::now().timestamp() + 600;
        run(&mut b, 1, 0, None);
        assert_eq!(b.reason, "happy");
    }

    #[test]
    fn hats_cost_stars() {
        let mut b = brain();
        assert!(b.buy_hat("party").is_err());
        for _ in 0..3 {
            b.drink();
        }
        assert!(b.buy_hat("party").is_ok());
        assert_eq!(b.saved.stars, 0);
        assert_eq!(b.saved.settings.hat.as_deref(), Some("party"));
    }

    #[test]
    fn site_matching() {
        let a = crate::activity::Activity { app: "Google Chrome".into(), haystack: "google chrome reels https://www.instagram.com/reels/x".into() };
        assert_eq!(crate::activity::matches(&a, &default_sites()), Some("instagram".into()));
        let n = crate::activity::Activity { app: "Google Chrome".into(), haystack: "google chrome netflix https://www.netflix.com/browse".into() };
        assert_eq!(crate::activity::matches(&n, &default_sites()), None);
    }
}

#[cfg(test)]
mod live {
    #[test]
    #[ignore]
    fn print_active_window() {
        let a = crate::activity::current();
        println!("ACTIVE: {:?}", a.map(|a| (a.app, a.haystack)));
    }
}
