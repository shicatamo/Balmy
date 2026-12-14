<div align="center">

<img src="docs/assets/balmy-logo.png" alt="" width="68" height="68" />

# Balmy

**Screen colors. On your terms.**

Adjust gamma, saturation and color temperature. Switch profiles for gaming, work and everyday use.

[![Latest release](https://img.shields.io/github/v/release/shicatamo/Balmy?style=flat-square&label=Release&color=8B7AE8)](https://github.com/shicatamo/Balmy/releases/latest)
![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-4A4D5E?style=flat-square)
![Architecture](https://img.shields.io/badge/Architecture-x64%20%7C%20ARM64-4A4D5E?style=flat-square)
[![Freeware](https://img.shields.io/badge/License-Freeware-4A4D5E?style=flat-square)](LICENSE.txt)

<a href="https://shicatamo.github.io/Balmy/download/"><img src="docs/assets/badge-download-en.svg" height="40" alt="Download Balmy" /></a>

**[Official website and interactive demo](https://shicatamo.github.io/Balmy/)** · [All releases](https://github.com/shicatamo/Balmy/releases)

**English** · [Русский](README.ru.md)

<a href="https://shicatamo.github.io/Balmy/"><img src="https://github.com/user-attachments/assets/75175432-c749-4c04-b716-c08b0a644013" width="680" alt="Balmy profiles window with display color controls" /></a>

</div>

## Features

| | |
| :--- | :--- |
| **Screen colors** | Gamma from 0.60 to 2.20, saturation, color temperature and individual RGB channels. |
| **Gaming and everyday use** | Tune the image for dark scenes, evening use or work. |
| **Multiple monitors** | Individual gamma, temperature and RGB settings for each display. |
| **Profiles and hotkeys** | Save your preferred settings and switch them with a keyboard shortcut. |

Balmy also includes built-in presets, a system tray menu, Windows startup, restoration of original colors on pause or normal exit, Windows light and dark themes, and 30 interface languages.

[Explore features](https://shicatamo.github.io/Balmy/features/) · [Try before and after](https://shicatamo.github.io/Balmy/)

<details>
<summary>Application settings</summary>

<p align="center"><img src="https://github.com/user-attachments/assets/34aaac2f-f077-4ca9-b27e-359182cc1682" width="680" alt="Balmy settings window" /></p>

</details>

## Download

Windows 10 (1809 or later) / Windows 11. No administrator rights or separate .NET runtime installation required.

| Edition | x64 | ARM64 |
| :--- | :--- | :--- |
| Installer | [Download EXE](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Setup-x64.exe) | [Download EXE](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Setup-arm64.exe) |
| Portable | [Download ZIP](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Portable-x64.zip) | [Download ZIP](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Portable-arm64.zip) |

**x64** is suitable for most PCs and laptops. **ARM64** is intended for Windows on ARM; builds have not yet been tested on physical ARM hardware.

> Executables are currently unsigned, so Windows SmartScreen may display a warning. Use official download links and check file hashes if needed.

[Requirements and SHA-256](https://shicatamo.github.io/Balmy/download/) · [Release history](https://github.com/shicatamo/Balmy/releases)

## Getting started

1. Install Balmy or extract the portable archive and run `Balmy.exe`.
2. Choose a display and adjust its colors. Click a numeric field to enter an exact value.
3. Save a profile and assign a hotkey. Press it again to turn the profile off.
4. Switch profiles or pause color adjustments from the system tray.

[Usage guides](https://shicatamo.github.io/Balmy/guides/) · [Frequently asked questions](https://shicatamo.github.io/Balmy/faq/)

<details>
<summary><b>Compatibility and limitations</b></summary>

- Gamma, temperature and RGB are adjustable per monitor. Saturation applies across the entire Windows desktop.
- Active Windows HDR blocks software gamma curve adjustments on that display. Global desktop saturation remains system-wide.
- Color control depends on the graphics driver, connection and output mode. Exclusive fullscreen games may override gamma.
- Original colors are restored on pause, profile toggle-off or normal exit. After an unexpected termination, the watchdog attempts to restore gamma.
- Balmy is not a substitute for hardware display calibration. Compatibility with every game or anti-cheat system is not guaranteed.
- Portable mode stores data in the `Data` folder next to the executable; read-only folders fall back to `%LocalAppData%\Balmy\PortableFallback`. Windows startup is disabled in portable mode.

</details>

## Support

[Report an issue or suggest a feature](https://github.com/shicatamo/Balmy/issues) · [FAQ](https://shicatamo.github.io/Balmy/faq/)

Balmy is free for personal and commercial use. If you find it useful, you can support development with an optional donation.

<a href="https://boosty.to/boyareberg/donate"><img src="docs/assets/badge-boosty-en.svg" alt="Boosty" height="36" /></a>
<a href="https://dalink.to/boyartech"><img src="docs/assets/badge-donationalerts.svg" alt="DonationAlerts" height="36" /></a>

---

[Balmy license](LICENSE.txt) · [Website privacy](https://shicatamo.github.io/Balmy/privacy-en.html) · [Website third-party licenses](docs/THIRD-PARTY-NOTICES.txt)

Balmy is distributed as free-to-use binaries. The application source code is not public.
