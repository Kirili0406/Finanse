# FINORA 1.0 — Web + Mobile (Android / iOS)

В проекте две клиентские версии, использующие один Firebase-проект:

- `site/` — сайт HTML/CSS/JavaScript с Firebase Authentication и Realtime Database.
- `mobile/` — мобильное приложение React Native + Expo для Android и iOS.

Обе версии используют один Firebase Authentication и одинаковый путь данных `users/{uid}`. Операции хранятся в `users/{uid}/transactions/{transactionId}`, бюджет — в `users/{uid}/budget`, профиль — в `users/{uid}/profile`.

## 1. Настройки Firebase (один раз)

1. В Firebase Console → Authentication → Sign-in method включить Email/Password.
2. В Realtime Database → Rules опубликовать содержимое `firebase-database-rules.json`.
3. Проверить, что в Firebase указан Realtime Database с URL `https://finanse-f06f3-default-rtdb.firebaseio.com`.
4. Не включать публичные правила `read: true` / `write: true`.

Правила разрешают пользователю читать и менять только узел со своим UID. Это базовый уровень защиты для MVP; перед коммерческим запуском потребуются дополнительные проверки данных, App Check, резервное копирование, политика конфиденциальности и тестирование правил.

## 2. Запуск сайта в VS Code / Chrome

1. Открыть папку `site` в VS Code.
2. Установить расширение Live Server.
3. Открыть `index.html` → правой кнопкой → Open with Live Server.
4. Войти существующим Firebase-аккаунтом.

Сайт использует Firebase compat SDK через CDN, поэтому нужен интернет. Не открывать сайт через `file://`; используйте Live Server или HTTPS-хостинг.

## 3. Запуск мобильного приложения

Нужно установить Node.js LTS и Expo Go на телефон.

В VS Code открыть терминал:

```bash
cd mobile
npm install
npx expo install --fix
npx expo start
```

- Android: открыть Expo Go и отсканировать QR-код.
- iPhone: открыть Expo Go и отсканировать QR-код камерой / через Expo Go.
- Компьютер и телефон обычно должны быть в одной Wi-Fi сети. Если локальная сеть блокирует соединение, запустить `npx expo start --tunnel`.

Для запуска iOS Simulator требуется macOS с Xcode. На Windows можно разрабатывать и тестировать на реальном iPhone через Expo Go, но локальный iOS Simulator недоступен.

## 4. Что уже есть в мобильной версии

- Вход и регистрация через существующий Firebase Authentication.
- Восстановление пароля по email на сайте и в мобильном приложении (Firebase отправляет ссылку на почту).
- Сохранение сессии на устройстве через AsyncStorage.
- Сброс пароля по email.
- Просмотр баланса и месячных доходов/расходов.
- Добавление и удаление операций.
- Просмотр истории.
- Изменение месячного бюджета.
- Синхронизация с сайтом через Realtime Database.

## 5. Важно перед публичным запуском

Это первая интеграционная сборка MVP, а не готовое приложение, опубликованное в App Store / Google Play. Нужны реальные тесты на Android и iPhone, проверка правил базы и сценариев ошибок. Для публикации в магазинах понадобятся сборки EAS, учётные записи разработчика Apple / Google, иконки, скриншоты, описание, возрастной рейтинг и документы о конфиденциальности.

Админ-панель с PIN в веб-версии является демонстрационной и не должна использоваться для управления реальными пользователями или привилегиями. Для настоящей админ-роли нужна серверная проверка (например, Firebase Admin SDK / custom claims), а не PIN в JavaScript.

## 6. Структура

```text
FINORA_1.0/
  README_RU.md
  firebase-database-rules.json
  site/
    index.html
    style.css
    app.js
  mobile/
    App.js
    firebase.js
    app.json
    package.json
```
