# <img src="docs/assets/balmy-logo.png" alt="Balmy" width="34" height="34" valign="middle" /> Balmy
<table>
  <tr>
    <td align="center">
      <img src="https://github.com/user-attachments/assets/75175432-c749-4c04-b716-c08b0a644013" width="987" alt="Interface preview" />
      <br />
      <b>Interface preview</b>
    </td>
    <td align="center">
      <img src="https://github.com/user-attachments/assets/34aaac2f-f077-4ca9-b27e-359182cc1682" width="987" alt="Settings view"/>
      <br />
      <b>Settings view</b>
    </td>
  </tr>
</table>

**Monitor color, gamma, and saturation adjustment for Windows 10 and 11**

**English** | [Русский](README.ru.md)

Balmy is a lightweight Windows utility for adjusting screen colors and switching between saved display profiles. Tune gamma, color saturation, color temperature, and RGB channels, then toggle presets whenever you need with global hotkeys.

[![Release](https://img.shields.io/badge/Release-v1.0.0-8B7AE8?style=flat-square)](https://github.com/shicatamo/Balmy/releases/latest)
![Windows 10 and 11](https://img.shields.io/badge/Windows-10%20%7C%2011-4A4D5E?style=flat-square)
![x64 and ARM64](https://img.shields.io/badge/Arch-x64%20%7C%20ARM64-4A4D5E?style=flat-square)
![Freeware](https://img.shields.io/badge/License-Freeware-4A4D5E?style=flat-square)
<!-- After switching the repository to Public, replace the static Release badge above with dynamic badges:
[![Release](https://img.shields.io/github/v/release/shicatamo/Balmy?style=flat-square&label=Release&color=8B7AE8)](https://github.com/shicatamo/Balmy/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/shicatamo/Balmy/total?style=flat-square&label=Downloads&color=4A4D5E)](https://github.com/shicatamo/Balmy/releases)
-->

<a href="https://github.com/shicatamo/Balmy/releases/latest"><img src="docs/assets/badge-download-en.svg" alt="Download Balmy for Windows" height="40" /></a>

<!-- Add a real screenshot of the app window to docs/assets/screenshots/main-window.png and enable:
![Balmy main window](docs/assets/screenshots/main-window.png)
-->

## Features

**Core capabilities**

- Monitor gamma adjustment from 0.60 to 2.20
- Screen saturation control
- Color temperature adjustment for warmer or cooler tones
- Separate Red, Green, and Blue channel tuning
- Separate gamma, temperature, and RGB settings for each monitor
- Custom profiles and global hotkeys

**Additional options**

- Built-in presets
- System tray quick menu and pause control
- Original color restoration on pause, hotkey toggle-off, or normal exit
- Windows startup launch
- Automatic matching to Windows light or dark mode and accent color
- Portable mode without installation
- Interface available in 30 languages

<details>
<summary>Supported languages (30)</summary>

Arabic, Chinese Simplified, Chinese Traditional, Czech, Danish, Dutch, English, Finnish, French, German, Greek, Hebrew, Hindi, Hungarian, Indonesian, Italian, Japanese, Kazakh, Korean, Norwegian Bokmal, Polish, Portuguese Brazil, Romanian, Russian, Spanish, Swedish, Thai, Turkish, Ukrainian, and Vietnamese.

</details>

## Download and Requirements

All builds are published on the [Releases page](https://github.com/shicatamo/Balmy/releases/latest). Required runtime files are already bundled, so no separate .NET installation is needed.

| Edition | Architecture | File | Notes |
| :--- | :--- | :--- | :--- |
| Installer | x64 | `Balmy-Setup-x64.exe` | Standard desktops and laptops |
| Installer | ARM64 | `Balmy-Setup-arm64.exe` | Windows on ARM devices (unverified on physical ARM64 hardware) |
| Portable | x64 | `Balmy-Portable-x64.zip` | Extract and run without installing |
| Portable | ARM64 | `Balmy-Portable-arm64.zip` | Portable archive for ARM64 (unverified on physical ARM64 hardware) |

Requires Windows 10 (version 1809 or newer) or Windows 11. The installer works without administrator rights.

Release executables do not currently have a commercial digital signature, so Windows Defender SmartScreen may show a warning on first launch. Click More info and then Run anyway.

## Quick Start

1. Run the installer or unpack the portable archive into a folder.
2. Select a display in the Display card. Hold Ctrl or Shift, or use the corner checkbox on a monitor tile, to edit several displays together. Double-clicking a tile shows its number on screen.
3. Adjust gamma, color temperature, saturation, and RGB sliders, or click a number box to type exact values.
4. Click the key badge on a profile row to assign a hotkey. Press that key again later to switch the profile off and return to standard colors.
5. Left-click the tray icon to show or hide the window, and right-click to switch profiles, pause, or exit.

## Compatibility and Limitations

- **Per-monitor vs. desktop saturation:** Gamma, color temperature, and RGB channels adjust independently per display. Screen saturation applies globally across the entire Windows desktop.
- **HDR displays:** When Windows HDR is active on a display, Windows blocks software gamma, color temperature, and RGB curve changes for it. Balmy skips curve updates for active HDR displays while continuing to work on SDR monitors. Global desktop saturation still applies system-wide and can affect output if set away from 0.
- **Graphics drivers:** Balmy relies on standard Windows display interfaces rather than vendor-specific GPU tools. Actual support depends on the graphics driver, display connection, and output mode.
- **Fullscreen games:** Profiles usually remain active in desktop apps and borderless windowed mode. Games using exclusive fullscreen mode often manage or overwrite display gamma on their own.
- **Adjustment scope:** Balmy is intended for quick visual display tuning and does not replace hardware calibration with a colorimeter.
- **Portable storage:** Portable builds keep profiles and logs in the `Data` folder next to `Balmy.exe` and keep Windows startup disabled. If the program folder is read-only, data is written to `%LocalAppData%\Balmy\PortableFallback`.

## FAQ

**How do I change monitor gamma or saturation in Windows 11?**
Open Balmy, pick your monitor in the Display card, and move the Gamma or Saturation slider. Changes apply immediately without stepping through the Windows calibration wizard.

**Can I configure two monitors separately?**
Yes, for gamma, color temperature, and RGB channels. Saturation changes apply across all active displays together.

**Will my screen stay altered after closing the app?**
No. Balmy saves your initial color curves and restores them when you pause, toggle the profile hotkey off, or exit normally. If the main app closes unexpectedly, the background watchdog attempts to restore the saved gamma snapshot.

**Do hotkeys stop keys from working in games or typing?**
No. Balmy reads the key press without intercepting it, so the key continues passing through to the active window.

**How does updating work, and are profiles kept?**
Run a newer installer over the existing copy. It closes the running app if needed and preserves your saved profiles.

**How do I completely remove Balmy?**
Uninstall the app through Windows Installed Apps. Profiles in `%LocalAppData%\Balmy` remain unless you delete that folder manually. For the portable edition, delete its folder along with `Data` inside it; if it ran from a read-only folder, also check `%LocalAppData%\Balmy\PortableFallback`.

## Support

Balmy is free to use. If you find it helpful, you can support its development.

<a href="https://boosty.to/boyareberg/donate"><img src="docs/assets/badge-boosty-en.svg" alt="Support on Boosty" height="36" /></a>
<a href="https://www.donationalerts.com/r/boyartech"><img src="docs/assets/badge-donationalerts.svg" alt="DonationAlerts" height="36" /></a>

## License

Balmy is free to download and use on personal and work computers under the terms in [LICENSE.txt](LICENSE.txt).
