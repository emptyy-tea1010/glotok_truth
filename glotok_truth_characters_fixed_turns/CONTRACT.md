# Контракт проекта «Глоток правды»

## Слои

- `core/data.js` экспортирует `GameData` с шестью гостями и историями.
- `core/model.js` хранит состояние, правила раундов, подсказки, переходы и сохранение.
- `core/index.js` экспортирует `GameCore.createGame({ storage, rng })`.
- `presentation/assets-map.js` сопоставляет ключи гостей, звуков и экранов с ресурсами.
- `presentation/renderer.js` связывает DOM с моделью и управляет звуком.
- `presentation/styles.css` отвечает за внешний вид и адаптивность.

## Ресурсы

Фоны гостей: `presentation/assets/backgrounds/bar-*.png`.
Спрайт кружки: `presentation/assets/beer/beer-cup.png` (два горизонтально расположенных кадра: полная и пустая кружка).
Звуки: `presentation/assets/sounds/{ambient,click,win,drunk}.mp3`.

## Экраны

`AssetsMap.screens` содержит реальные DOM ID экранов: `screen-bar`, `screen-reveal`, `screen-drunk`, `screen-final`. Переключение выполняется по ID через `document.getElementById`.

## Поток игры

1. Presentation создаёт модель через `GameCore.createGame`.
2. Модель загружает состояние из storage.
3. Presentation отображает экран из `state.screen` и соответствующую View-Model.
4. Действия игрока вызываются только через `model.actions`.
5. При `next_guest` и `restart` Presentation явно переключает экран на `bar`, затем обновляет интерфейс.
6. При `reveal` и `drunk` Presentation выдерживает короткую визуальную паузу и показывает соответствующий экран.

## Сохранение и звук

Состояние сохраняется в `localStorage` под ключом `glotok_truth_v2`. Звук разблокируется первым пользовательским действием, что соответствует ограничениям браузеров на autoplay. Фоновая музыка зациклена; на экранах развязки и проигрыша она останавливается и возобновляется при возвращении в бар.

## Запуск

Проект нужно открывать через локальный HTTP-сервер, например `python -m http.server 8000`, затем перейти на `http://localhost:8000`. Открытие через `file://` не поддерживается.
