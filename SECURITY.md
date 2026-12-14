# Security policy / Политика безопасности

Balmy is closed-source freeware. The official distribution is [GitHub Releases](https://github.com/shicatamo/Balmy/releases). The latest stable release is the supported version.

## Reporting a vulnerability

Please use [GitHub private vulnerability reporting](https://github.com/shicatamo/Balmy/security/advisories/new) when enabled. Do not post exploit details, private logs, credentials or sensitive attachments in public Issues. If the private report form is unavailable, open an issue requesting a private contact channel without including vulnerability details.

Include the affected Balmy version, Windows version, architecture, expected and actual behavior, minimal reproduction steps, and potential impact. Remove personal data. This policy does not promise a response or resolution deadline.

## Verifying downloads

Download only from the official release links. Compare the SHA-256 of your file against the [download page](https://shicatamo.github.io/Balmy/download/) and GitHub release metadata. Current v1.0.0 executables are unsigned; a checksum is not a trusted publisher signature. Do not disable antivirus protection. Stop if a hash differs or security software reports a threat.

The official download page also includes a local browser-based SHA-256 checker (no upload). Windows includes a built-in Command Prompt utility: `certutil -hashfile "C:\path\to\download.exe" SHA256`. Replace the path with the downloaded EXE or ZIP. This optional verification does not require installing anything or changing Windows settings.

Automated checks inspect the official downloads for integrity and scan for known malware. See [Actions](https://github.com/shicatamo/Balmy/actions). A clean scan does not guarantee that software is free of vulnerabilities.

## Сообщение об уязвимости

Поддерживается актуальный стабильный релиз Balmy. Используй [приватную форму GitHub](https://github.com/shicatamo/Balmy/security/advisories/new), если она доступна. Не публикуй детали уязвимости, персональные данные и секреты в открытых Issues. Если форма недоступна, создай обращение с просьбой о приватном канале связи, не раскрывая подробности.

Укажи версию Balmy и Windows, архитектуру, шаги воспроизведения и возможные последствия. Удали персональные данные из вложений.

Скачивай Balmy из [официальных релизов](https://github.com/shicatamo/Balmy/releases). Сверяй SHA-256 с [официальной страницей загрузки](https://shicatamo.github.io/Balmy/ru/download/). У версии v1.0.0 нет доверенной цифровой подписи. Не отключай антивирус и не запускай файл при несовпадении суммы или обнаружении угрозы. Чистый результат сканирования не гарантирует отсутствия уязвимостей.
