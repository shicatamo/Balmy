# Balmy

**English** | [Русский](README.ru.md)

**Balmy** is a lightweight freeware utility for **Windows 10 and Windows 11** that lets you adjust **gamma**, **color temperature**, **saturation**, and individual **RGB channels** per connected monitor and switch profiles instantly using global hotkeys.

Ideal for screen color calibration, eye comfort (warm / blue-light reduction modes), creative color tuning, night reading, and gaming presets.

**[Download Latest Release](https://github.com/shicatamo/Balmy/releases/latest)**

## Download

| Edition | Architecture | File | Notes |
| :--- | :--- | :--- | :--- |
| **Installer (Recommended)** | Windows x64 | `Balmy-Setup-x64.exe` | Per-user install without admin rights; in-place upgrades keep all profiles |
| **Installer** | Windows ARM64 | `Balmy-Setup-arm64.exe` | Native ARM64 build for Windows on ARM devices |
| **Portable** | Windows x64 | `Balmy-Portable-x64.zip` | No installation required; settings are stored locally in `Data\` |
| **Portable** | Windows ARM64 | `Balmy-Portable-arm64.zip` | Native ARM64 portable build |

> [!NOTE]
> **System Requirements:** Windows 10 (1809 or newer) or Windows 11 (`x64` / `ARM64`). Self-contained — no separate .NET installation required.
>
> **Windows SmartScreen:** Builds are not signed with a commercial certificate, so Windows may display a SmartScreen prompt on first launch — click **More info → Run anyway**.

## Features

- **Per-Monitor & Multi-Display Control:** Visual monitor layout map lets you tune each screen independently or adjust multiple selected displays together.
- **Fine Color Adjustments:**
  - **Gamma** (`0.60–2.20`) — brighten or dim midtones cleanly.
  - **Color Temperature** — shift smoothly between warm (eye-friendly) and cool tones.
  - **Saturation** — boost or mute display color intensity.
  - **RGB Channels** — independent Red, Green, and Blue channel gamma offsets.
  - **LUT Precision** (`2–8 bit`) — configurable calibration bit depth in Settings.
- **Profiles & Built-in Presets:** Unlimited custom profiles plus ready-made presets (*Neutral*, *Dim*, *Warm*, *Game*, *Bright*).
- **Non-Blocking Global Hotkeys:** Switch profiles from any window or full-screen game without intercepting the key press from active apps; pressing the active profile hotkey again toggles back to default calibration.
- **Tray Integration & Safety:** Smooth ramp transitions, system tray quick menu, optional Windows autostart, and automatic restoration of your original display calibration on pause or exit.
- **Native Windows Theme & 30 Languages:** Automatically adapts to Windows Light/Dark mode and Personalization accent colors, with full RTL support for Arabic and Hebrew.

## Supported Languages (30)

Balmy automatically matches your Windows display language or lets you choose any language manually in Settings:

Arabic (العربية) · Chinese Simplified (简体中文) · Chinese Traditional (繁體中文) · Czech (Čeština) · Danish (Dansk) · Dutch (Nederlands) · English · Finnish (Suomi) · French (Français) · German (Deutsch) · Greek (Ελληνικά) · Hebrew (עברית) · Hindi (हिन्दी) · Hungarian (Magyar) · Indonesian (Bahasa Indonesia) · Italian (Italiano) · Japanese (日本語) · Kazakh (Қазақша) · Korean (한국어) · Norwegian Bokmål (Norsk bokmål) · Polish (Polski) · Portuguese Brazil (Português) · Romanian (Română) · Russian (Русский) · Spanish (Español) · Swedish (Svenska) · Thai (ไทย) · Turkish (Türkçe) · Ukrainian (Українська) · Vietnamese (Tiếng Việt)

## Quick Start

1. **Launch Balmy** via the installer shortcut or unpacked `Balmy.exe` from the portable archive.
2. **Select a monitor** on the *Display* layout card. To adjust several monitors together, use `Ctrl + Click` / `Shift + Click` or the corner checkbox on a display tile; double-clicking a tile highlights its monitor number on screen.
3. **Adjust the picture** using sliders, or click the value box on the right of any slider for exact keyboard input.
4. **Assign a hotkey** by clicking the keyboard icon on a profile row (right-click any profile for rename, duplicate, reorder, and delete).
5. **Control from the system tray:**
   - **Left-click** the Balmy tray icon to show or hide the window.
   - **Right-click** to switch profiles, pause/resume, or exit safely.

## Upgrading & Portable Mode

- **Installer upgrades:** Run a newer `Balmy-Setup-*.exe` over an existing installation — all profiles, hotkeys, and settings are preserved automatically.
- **Portable isolation:** Extract the ZIP archive completely into its own folder. The included `Balmy.portable` marker keeps all configuration and logs isolated inside the adjacent `Data\` directory without interfering with an installed copy.

## FAQ

**Will my screen stay tinted or dimmed after closing Balmy?**
No. Balmy captures your display baseline before applying adjustments and restores the original calibration automatically when paused or exited.

**Do global hotkeys block keys inside games or other apps?**
No. Balmy listens for key triggers without swallowing input, so your keystrokes continue reaching the active application normally.

## License & Support

- Free for personal and commercial use — see [LICENSE.txt](LICENSE.txt).
- Support development: [Boosty](https://boosty.to/boyareberg/donate) | [DonationAlerts](https://www.donationalerts.com/r/boyartech)
