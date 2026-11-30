# Balmy — Per-Monitor Gamma, Color Temperature & RGB Adjustment for Windows

**English** | [Русский](README.ru.md)

**Balmy** is a lightweight desktop utility for **Windows 10 and Windows 11** (`x64` and `ARM64`) that gives you direct, per-monitor control over **gamma**, **color temperature**, **color saturation**, and individual **Red / Green / Blue channels** — with instant profile switching via non-blocking global hotkeys.

Whether you need to brighten crushed dark scenes in games, balance mismatched dual displays without digging through physical monitor buttons, warm up a glaring white screen at night, or toggle task-specific color profiles in one keystroke, Balmy applies smooth software adjustments without requiring hardware calibration probes, GPU vendor panels, or a separate `.NET` runtime installation.

**[Download Balmy v1.0.0 — Latest Release](https://github.com/shicatamo/Balmy/releases/latest)**

![Balmy for Windows — per-monitor gamma, color temperature, and RGB adjustment utility overview](docs/assets/og-preview-en.png)

---

## Download

| Edition | Architecture | File | What You Get |
| :--- | :--- | :--- | :--- |
| **Installer (Recommended)** | Windows 64-bit (`x64`) | `Balmy-Setup-x64.exe` | User-level setup without admin prompts; Start Menu shortcut; upgrades preserve all profiles |
| **Installer** | Windows on ARM (`ARM64`) | `Balmy-Setup-arm64.exe` | Native ARM64 user-level installer |
| **Portable Archive** | Windows 64-bit (`x64`) | `Balmy-Portable-x64.zip` | Extract and run `Balmy.exe`; profiles and logs stay isolated in `Data\` |
| **Portable Archive** | Windows on ARM (`ARM64`) | `Balmy-Portable-arm64.zip` | Native ARM64 portable build |

Get all verified packages directly from the **[Releases page](https://github.com/shicatamo/Balmy/releases/latest)**.

> [!NOTE]
> **Requirements:** Windows 10 (version 1809 or newer) or Windows 11 on `x64` or `ARM64`. All required runtime dependencies are bundled inside the release builds.
>
> **Windows SmartScreen:** Release executables are not signed with a commercial Authenticode certificate yet. On first launch after downloading, Windows may show a SmartScreen warning — click **More info → Run anyway** if you choose to run it.

---

## Why Balmy? Key Capabilities & Honest Scope

Balmy bridges the gap between aging single-purpose gamma tools and heavy vendor control suites:

- **Per-Monitor Calibration Map:** Interactive display topology view lets you tune **gamma (`0.60–2.20`)**, **color temperature (`-100` to `+100`)**, and **RGB channel offsets** independently on each connected monitor, or select multiple screens at once (`Ctrl + Click`, `Shift + Click`, or tile corner checkbox).
- **Desktop Saturation Control:** Adjust color saturation from muted grayscale-leaning tones (`-100`) to heightened vibrance (`+100`) alongside gamma and warmth profiles. *(Technical note: Windows applies Magnification color effects desktop-wide across connected displays, whereas gamma, temperature, and RGB curves are independent per display).*
- **Adjustable LUT Bit Depth (`2–8 bit`):** Configure LUT quantization steps in Settings depending on whether you want smooth 8-bit transitions or coarse banded steps.
- **Unlimited Profiles & Built-in Presets:** Create custom profiles or start from built-in presets (*Neutral*, *Dim*, *Warm*, *Game*, *Bright*), rename inline, reorder, or duplicate.
- **Non-Blocking Global Hotkeys (`WH_KEYBOARD_LL`):** Toggle any profile from anywhere using passthrough low-level hooks — bound keys keep working normally inside games and apps instead of being swallowed. Pressing the active profile's hotkey again smoothly restores your baseline calibration.
- **Baseline Snapshot & Watchdog Safety:** Before modifying any display, Balmy saves your original hardware ramps (`RampSnapshot`) and runs a low-overhead watchdog helper. Pausing, toggling off, or exiting restores your untouched Windows display calibration.
- **Clean Windows 11 Integration:** Follows system Light/Dark mode and Windows Personalization accent colors, stays tidy in the notification area tray, and comes with **30 built-in languages** including RTL layout support.

*Scope note: Balmy provides fast software visual color tuning via Windows 1D display LUTs and desktop color effects — it is not a replacement for colorimeter-based 3D hardware ICC profiling tools such as DisplayCAL.*

---

## Comparison with Other Windows Display Tools

| Tool | Best For | Key Differences vs. Balmy |
| :--- | :--- | :--- |
| **Gamma Panel** | Legacy quick gamma/brightness hotkeys | Unmaintained legacy Win32 utility; lacks Windows 11 theme/accent sync, HDR capability detection, saturation, warmth presets, and native ARM64 support |
| **QuickGamma** | Generating static 2.2 sRGB VCGT ICC profiles | Built for static single-target calibration rather than instant multi-profile hotkey switching, color temperature warmth, or saturation profiles |
| **VibranceGUI** | Auto-boosting saturation per game executable | Focused on NVIDIA/AMD vendor digital vibrance automation; Balmy works across NVIDIA, AMD, and Intel via Windows APIs and adds gamma, temperature, and RGB control |
| **DisplayTune** | Controlling physical monitor OSD over DDC/CI | Adjusts hardware monitor backlight/contrast only when DDC/CI is supported; cannot switch software gamma/warmth/saturation curves cleanly across KVM or laptop displays |
| **f.lux / Redshift / Windows Night Light** | Time-based blue light reduction | Built mainly for automatic sunset warmth schedules rather than per-monitor gaming gamma, saturation, RGB channels, and instant passthrough profile hotkeys |

---

## Common Usage Scenarios

### Lifting Dark Shadows in Games Without ReShade Overhead
Competitive shooters and survival titles often crush shadow detail in dark interiors. Create a *Game* profile with slightly raised midtone gamma (`1.15–1.30`) and optional saturation boost, bind it to an unobtrusive hotkey, and toggle it instantly when entering dark maps — zero shader injection or game file modification.

### Evening Eye Comfort & Custom Warmth Profiles
Unlike Windows Night Light's single warmth slider, Balmy lets you pair warmer color temperature (`+30` to `+70`) with reduced gamma (`0.85–0.95`) for dark-room reading without washing out contrast, then return to neutral color in one click.

### Matching Two Mismatched Monitors Side by Side
When a laptop panel looks cooler or dimmer next to an external monitor, select each screen individually on Balmy's *Display* topology map and balance Red/Green/Blue channel offsets and temperature per panel — copy and paste settings between screens or double-click a tile to flash monitor numbers on screen.

### Instant Work ↔ Gaming Profile Switching
Use Balmy from the system tray or global hotkeys to switch between a color-accurate work profile and a high-visibility gaming profile in under a second without opening driver control panels.

### Zero-Install Portable Setup Across PCs
Extract `Balmy-Portable-x64.zip` or `Balmy-Portable-arm64.zip` onto a USB drive or secondary folder. Because `Balmy.portable` is present, all profiles and logs stay in `Data\` next to `Balmy.exe`, leaving Windows untouched. *(Portable mode intentionally disables Windows registry autostart).*

---

## How to Use

1. **Install or extract:** Run `Balmy-Setup-x64.exe` (or `arm64`) — no admin rights needed — or unpack the Portable ZIP into a dedicated folder.
2. **Pick target displays:** In the **Display** card, click a screen to configure it alone, or toggle multiple screens with `Ctrl + Click`, `Shift + Click`, or the tile's corner check box. Double-click any tile to identify it on screen, or right-click to copy/paste/reset settings.
3. **Tune sliders:** Adjust **Gamma**, **Color Temperature**, **Saturation**, and expand **RGB Channels** for per-color fine-tuning. Click any value box to type exact numbers.
4. **Manage profiles & hotkeys:** Use **+** or the presets button to add profiles. Right-click a profile row to rename, duplicate, move up/down, or delete; click the keyboard badge to record a passthrough hotkey.
5. **Tray & pause controls:**
   - **Left-click** the tray icon to show or hide Balmy.
   - **Right-click** the tray icon to switch profiles, pause/resume color adjustments, or exit safely.
   - Press **Pause / Continue** in the footer (or re-press the active profile hotkey) to restore neutral calibration temporarily.

---

## Supported Languages (30)

Balmy detects your Windows UI language automatically (including Right-to-Left layout for Arabic and Hebrew) or lets you pick any language in Settings:

Arabic (`العربية`) · Chinese Simplified (`简体中文`) · Chinese Traditional (`繁體中文`) · Czech (`Čeština`) · Danish (`Dansk`) · Dutch (`Nederlands`) · English · Finnish (`Suomi`) · French (`Français`) · German (`Deutsch`) · Greek (`Ελληνικά`) · Hebrew (`עברית`) · Hindi (`हिन्दी`) · Hungarian (`Magyar`) · Indonesian (`Bahasa Indonesia`) · Italian (`Italiano`) · Japanese (`日本語`) · Kazakh (`Қазақша`) · Korean (`한국어`) · Norwegian Bokmål (`Norsk bokmål`) · Polish (`Polski`) · Portuguese Brazil (`Português`) · Romanian (`Română`) · Russian (`Русский`) · Spanish (`Español`) · Swedish (`Svenska`) · Thai (`ไทย`) · Turkish (`Türkçe`) · Ukrainian (`Українська`) · Vietnamese (`Tiếng Việt`)

---

## Frequently Asked Questions (FAQ)

**How do I change monitor gamma in Windows 11 without opening system calibration wizards?**
Launch Balmy, select your monitor tile in the *Display* card, and drag the **Gamma** slider (`0.60–2.20`) or click its numeric field to type an exact value. Changes apply smoothly in real time.

**How do I increase or decrease color saturation on Windows?**
Use the **Saturation** slider (`-100` to `+100`) in Balmy's main window. Note that Windows' Magnification color matrix applies saturation globally across all connected monitors, whereas gamma, temperature, and RGB curves stay per-monitor.

**How do I adjust monitor color temperature cleanly?**
Move the **Color Temperature** slider toward warm (`+`) for lower eye fatigue at night or cool (`-`) to compensate for overly yellow panels, independently per screen.

**Can I calibrate two or more monitors separately?**
Yes. Balmy discovers connected monitors via Windows DisplayConfig/EDID and stores independent gamma, temperature, RGB, and LUT precision settings for each monitor inside each profile.

**Can I switch gamma profiles using keyboard shortcuts?**
Yes. Click the hotkey badge beside any profile and press your key or combination. Pressing the same key again toggles the effect off back to neutral calibration.

**Does Balmy work in fullscreen games?**
Balmy works cleanly across the desktop and **Borderless Windowed / Windowed Fullscreen** games using standard Windows LUT and Magnification APIs without DLL injection. Note that some titles running in legacy **Exclusive Fullscreen** mode take direct control of the hardware gamma ramp and may override Windows software LUT adjustments while focused.

**Does Balmy work with NVIDIA, AMD, and Intel graphics?**
Yes. Balmy uses standard Windows display APIs rather than vendor-specific driver hooks, so it works on NVIDIA GeForce, AMD Radeon, Intel UHD/Iris/Arc graphics, and hybrid laptop configurations.

**Does Balmy support Windows HDR displays?**
When **Windows HDR (Advanced Color)** is enabled on a display, Windows and GPU drivers generally lock out legacy 1D GDI gamma LUT APIs (`SetDeviceGammaRamp`). Balmy explicitly flags active HDR displays with an `HDR` badge and `HDR_ACTIVE` status without crashing; disabling HDR or applying profiles to non-HDR displays in the same multi-monitor setup works normally.

**Do I need to install .NET separately?**
No. All official Setup and Portable releases are self-contained (`WinUI 3` + `.NET 8` runtime included).

**Are administrator rights required to install or run Balmy?**
No. Both the per-user installer and the Portable archive run strictly under your standard Windows user account.

**How do I use the Portable version cleanly alongside or without installing?**
Extract all files from `Balmy-Portable-x64.zip` or `Balmy-Portable-arm64.zip` into a writable folder (keep the `Balmy.portable` file intact). Profiles, snapshot recovery files, and logs stay inside `Data\` in that folder.

**Are my profiles and hotkeys saved when updating Balmy?**
Yes. Installing a new version via `Balmy-Setup-*.exe` stops any running instance safely and upgrades the app while preserving `%LocalAppData%\Balmy\profiles.json`.

**Does Balmy restore my original screen colors when closed or paused?**
Yes. Balmy saves a baseline ramp snapshot (`ramp-snapshot.bin`) before making adjustments and restores original display ramps when paused, toggled off via hotkey, exited from the tray, or recovered by its background watchdog.

**How is Balmy different from built-in Windows settings?**
Windows *Calibrate Display Color* modifies a static ICC/gamma calibration once without per-game presets, saturation sliders, or hotkeys, while *Windows Night Light* only shifts warmth without gamma, RGB channels, saturation, or individual per-monitor profiles. Balmy combines all of them in one tray utility with instant hotkey toggling.

**Is Balmy free?**
Yes. Balmy is free to download, install, and use for both personal and commercial/work environments under the terms in [LICENSE.txt](LICENSE.txt).

**How do I uninstall Balmy completely?**
Run Balmy's uninstaller from Windows *Installed Apps / Programs and Features*. User profiles in `%LocalAppData%\Balmy` are preserved by default in case you reinstall later — delete `%LocalAppData%\Balmy` manually if you want a full settings wipe (for Portable, simply delete its folder).

---

## License & Support

- Usage terms: [LICENSE.txt](LICENSE.txt)
- If Balmy is helpful in your daily setup, you can support updates via [Boosty](https://boosty.to/boyareberg/donate) or [DonationAlerts](https://www.donationalerts.com/r/boyartech).
