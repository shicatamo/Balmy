# <img src="docs/assets/balmy-logo.png" alt="Balmy icon" width="34" height="34" valign="middle" /> Balmy

**English** | [Русский](README.ru.md)

Balmy is a lightweight Windows utility for adjusting screen colors and switching between saved display profiles. Tune gamma, color saturation, color temperature, and RGB channels, then toggle presets whenever you need with a single hotkey.

[![Release](https://img.shields.io/github/v/release/shicatamo/Balmy?style=flat-square&label=Release&color=8B7AE8)](https://github.com/shicatamo/Balmy/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/shicatamo/Balmy/total?style=flat-square&label=Downloads&color=4A4D5E)](https://github.com/shicatamo/Balmy/releases)
![Windows 10 and 11](https://img.shields.io/badge/Windows-10%20%7C%2011-4A4D5E?style=flat-square)
![x64 and ARM64](https://img.shields.io/badge/Arch-x64%20%7C%20ARM64-4A4D5E?style=flat-square)
![Freeware](https://img.shields.io/badge/License-Freeware-4A4D5E?style=flat-square)

**[Download Balmy for Windows](https://github.com/shicatamo/Balmy/releases/latest)**

<!-- Add a real app screenshot to docs/assets/screenshots/main-window.png and enable:
![Balmy main window](docs/assets/screenshots/main-window.png)
-->

## Features

**Core capabilities:**

- Monitor gamma adjustment from 0.60 to 2.20
- Screen saturation control
- Color temperature adjustment for warmer or cooler tones
- Separate Red, Green, and Blue channel tuning
- Individual per-monitor settings for supported parameters on each screen
- Custom profiles and fast profile switching using global hotkeys

**Additional features:**

- Built-in starter presets
- System tray quick menu and pause control
- Automatic restoration of original monitor colors on exit, pause, or abnormal termination
- Optional Windows startup launch
- Automatic adaptation to Windows light or dark mode and accent color
- Portable mode without installation
- Available for x64 and ARM64
- Supports 30 languages: Arabic, Chinese Simplified, Chinese Traditional, Czech, Danish, Dutch, English, Finnish, French, German, Greek, Hebrew, Hindi, Hungarian, Indonesian, Italian, Japanese, Kazakh, Korean, Norwegian Bokmal, Polish, Portuguese Brazil, Romanian, Russian, Spanish, Swedish, Thai, Turkish, Ukrainian, and Vietnamese

## Download and Requirements

All releases are available on the [Releases page](https://github.com/shicatamo/Balmy/releases/latest). Builds include everything needed to run, so no separate .NET installation is required.

| Edition | Architecture | File | Notes |
| :--- | :--- | :--- | :--- |
| Installer | x64 | `Balmy-Setup-x64.exe` | Standard desktops and laptops |
| Installer | ARM64 | `Balmy-Setup-arm64.exe` | Windows on ARM devices (unverified on physical ARM hardware) |
| Portable | x64 | `Balmy-Portable-x64.zip` | Extract and run without installing |
| Portable | ARM64 | `Balmy-Portable-arm64.zip` | Native ARM64 portable archive |

Requires Windows 10 (version 1809 or newer) or Windows 11. Installing for the current user requires no administrator rights.

Official executables are not currently signed with a commercial certificate, so Windows Defender SmartScreen may show a prompt on first launch after downloading. Click More info and then Run anyway if you choose to run the app.

## Quick Start

1. Run the installer or unpack the portable archive into a folder.
2. Select a display in the Display section. Hold Ctrl or Shift, or use the corner checkbox on a monitor tile, to edit several displays together. Double-clicking a tile shows its number on screen.
3. Adjust gamma, color temperature, saturation, and RGB sliders, or click a numeric box to type exact values.
4. Click the key badge on a profile row to assign a hotkey. Press that key again later to turn the active profile off and return to standard colors.
5. Left-click the tray icon to show or hide the window, and right-click to switch profiles, pause, or exit.

## Compatibility and Limitations

- **Per-monitor vs. desktop saturation:** Gamma, color temperature, and RGB channels adjust independently per monitor. Screen saturation applies globally across the whole Windows desktop due to how Windows handles desktop color matrices.
- **HDR displays:** Windows HDR mode normally blocks standard software gamma table updates. Balmy shows HDR monitors in the list and leaves their output untouched while HDR is active. Profiles still apply to non-HDR displays or once HDR is switched off.
- **Graphics drivers:** Balmy uses standard Windows display interfaces, so it works on systems with NVIDIA, AMD, and Intel graphics as long as the active driver and display mode allow standard Windows gamma control.
- **Fullscreen games:** Profiles stay active in desktop mode and Borderless Windowed games. Games running in exclusive fullscreen mode may reset or override display gamma curves while focused.
- **Software adjustment scope:** Balmy provides fast visual display tuning, not hardware ICC profiling with a colorimeter.
- **Portable storage:** Portable builds keep profiles and logs in the `Data` folder next to `Balmy.exe` and disable Windows registry autostart. If the program folder is read-only, Balmy falls back to a folder inside LocalAppData.

## FAQ

**How do I change monitor gamma or saturation in Windows 11?**
Open Balmy, select your monitor in the Display card, and adjust the Gamma or Saturation slider. Changes apply immediately without stepping through Windows calibration wizards.

**Can I use different settings for two monitors?**
Yes, for gamma, color temperature, and RGB channels. Saturation changes apply to all monitors together.

**Will my screen stay altered after closing the app?**
No. Balmy saves your initial display gamma tables before making changes and restores them when you pause, toggle a hotkey off, exit from the tray, or if the main process terminates unexpectedly.

**Do hotkeys stop keys from working in games or typing?**
No. The key is still passed through to the active window when triggering a profile.

**How does updating work, and do I keep my profiles?**
Run a newer installer over the existing copy. It closes the running app if needed and preserves your profiles.

**How do I completely remove Balmy?**
Use Windows Installed Apps to uninstall. Saved profiles in `%LocalAppData%\Balmy` are kept by default so you do not lose settings when reinstalling; delete that folder manually for a full cleanup. For the portable edition, delete its folder.

## Support

Balmy is free to use. If you find it useful, consider supporting its development.

<a href="https://boosty.to/boyareberg/donate"><img src="docs/assets/badge-boosty-en.svg" alt="Support on Boosty" height="36" /></a>
<a href="https://www.donationalerts.com/r/boyartech"><img src="docs/assets/badge-donationalerts.svg" alt="DonationAlerts" height="36" /></a>

## License

Balmy is free to download and use for both personal and commercial work environments under the terms in [LICENSE.txt](LICENSE.txt).
