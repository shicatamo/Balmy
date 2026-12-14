<div align="center">

<img src="docs/assets/balmy-logo.png" alt="" width="68" height="68" />

# Balmy

**Цвет экрана. По твоим правилам.**

Настраивай гамму, насыщенность и температуру цвета. Переключай профили для игр, работы и отдыха.

[![Latest release](https://img.shields.io/github/v/release/shicatamo/Balmy?style=flat-square&label=Release&color=8B7AE8)](https://github.com/shicatamo/Balmy/releases/latest)
![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-4A4D5E?style=flat-square)
![Architecture](https://img.shields.io/badge/Architecture-x64%20%7C%20ARM64-4A4D5E?style=flat-square)
[![Freeware](https://img.shields.io/badge/License-Freeware-4A4D5E?style=flat-square)](LICENSE.ru.txt)

<a href="https://shicatamo.github.io/Balmy/ru/download/"><img src="docs/assets/badge-download-ru.svg" height="40" alt="Скачать Balmy" /></a>

**[Официальный сайт и интерактивное демо](https://shicatamo.github.io/Balmy/ru/)** · [Все релизы](https://github.com/shicatamo/Balmy/releases)

[English](README.md) · **Русский**

<a href="https://shicatamo.github.io/Balmy/ru/"><img src="docs/assets/balmy-profiles.webp" width="680" alt="Интерактивная веб-демонстрация Balmy: профили" /></a>

<sub>Интерактивное веб-демо. Нажми, чтобы попробовать.</sub>

</div>

## Возможности

| | |
| :--- | :--- |
| **Цвет экрана** | Гамма от 0,60 до 2,20, насыщенность, цветовая температура и отдельные каналы RGB. |
| **Игры и повседневные задачи** | Настройка изображения под тёмные сцены, вечернее использование и работу. |
| **Несколько мониторов** | Индивидуальная гамма, температура и RGB для каждого дисплея. |
| **Профили и горячие клавиши** | Сохраняй настройки и переключай их одним сочетанием клавиш. |

Также доступны готовые пресеты, меню в трее, автозапуск, возврат исходных цветов при паузе или обычном выходе, светлая и тёмная темы Windows и интерфейс на 30 языках.

[Все возможности](https://shicatamo.github.io/Balmy/ru/features/) · [Попробовать до / после](https://shicatamo.github.io/Balmy/ru/)

<details>
<summary>Настройки в веб-демо</summary>

<p align="center"><img src="docs/assets/balmy-settings.webp" width="680" alt="Интерактивная веб-демонстрация Balmy: настройки" /></p>

</details>

## Скачать

Windows 10 (1809 или новее) / Windows 11. Установка без прав администратора. Отдельно устанавливать .NET не нужно.

| Версия | x64 | ARM64 |
| :--- | :--- | :--- |
| Установщик | [Скачать EXE](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Setup-x64.exe) | [Скачать EXE](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Setup-arm64.exe) |
| Portable | [Скачать ZIP](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Portable-x64.zip) | [Скачать ZIP](https://github.com/shicatamo/Balmy/releases/latest/download/Balmy-Portable-arm64.zip) |

**x64** подходит большинству ПК и ноутбуков. **ARM64** предназначена для Windows on ARM; на физическом ARM-устройстве сборки пока не проверялись.

> Исполняемые файлы пока не подписаны цифровым сертификатом. Windows SmartScreen может показать предупреждение. Используй официальные ссылки и при необходимости сверяй контрольные суммы.

[Системные требования и SHA-256](https://shicatamo.github.io/Balmy/ru/download/) · [История версий](https://github.com/shicatamo/Balmy/releases)

## Начало работы

1. Установи Balmy или распакуй Portable и запусти `Balmy.exe`.
2. Выбери монитор и настрой изображение. Для точного ввода нажми на числовое значение.
3. Сохрани профиль и назначь горячую клавишу. Повторное нажатие отключает профиль.
4. Управляй профилями и паузой через значок в системном трее.

[Сценарии использования](https://shicatamo.github.io/Balmy/ru/guides/) · [Частые вопросы](https://shicatamo.github.io/Balmy/ru/faq/)

<details>
<summary><b>Совместимость и ограничения</b></summary>

- Гамма, температура и RGB настраиваются отдельно для каждого монитора. Насыщенность применяется ко всему рабочему столу.
- При активном Windows HDR программная регулировка гамма-кривых недоступна на соответствующем дисплее. Глобальная насыщенность остаётся системной.
- Работа цветокоррекции зависит от драйвера, подключения и режима вывода. Эксклюзивный полноэкранный режим может сбрасывать гамму.
- При паузе, отключении профиля или обычном выходе восстанавливаются исходные цвета; при неожиданном завершении фоновый наблюдатель пытается восстановить гамму.
- Balmy не заменяет аппаратную калибровку монитора. Совместимость со всеми играми и античитами не гарантируется.
- Portable хранит данные рядом с приложением в папке `Data`; при отсутствии прав записи используется `%LocalAppData%\Balmy\PortableFallback`. Автозапуск в Portable отключён.

</details>

## Поддержка

[Сообщить об ошибке или предложить функцию](https://github.com/shicatamo/Balmy/issues) · [FAQ](https://shicatamo.github.io/Balmy/ru/faq/)

Balmy бесплатна для личного и коммерческого использования. Если программа полезна, можно поддержать разработку добровольным пожертвованием.

<a href="https://boosty.to/boyareberg/donate"><img src="docs/assets/badge-boosty-ru.svg" alt="Boosty" height="36" /></a>
<a href="https://dalink.to/boyartech"><img src="docs/assets/badge-donationalerts.svg" alt="DonationAlerts" height="36" /></a>

---

[Лицензия Balmy](LICENSE.ru.txt) · [Конфиденциальность сайта](https://shicatamo.github.io/Balmy/privacy-ru.html) · [Сторонние лицензии сайта](docs/THIRD-PARTY-NOTICES.txt)

Balmy распространяется бесплатно в виде готовых сборок. Исходный код приложения закрыт.
