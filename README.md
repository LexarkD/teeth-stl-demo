# Teeth STL Demo

Проект построен на базе Vite, React и TypeScript. Основной фокус: 3D-сцена на Babylon.js — загрузка STL-модели, сенсорное управление камерой и оптимизация для мобильных устройств.

## Демо:

https://teeth-stl-demo.vercel.app


https://github.com/user-attachments/assets/5d679d45-1915-4709-9f72-16e164215a7a

https://github.com/user-attachments/assets/09a5cfed-83d1-4887-9ebb-affc7fd388d0


Требуется Node.js >= 20.19 или >= 22.12 (разработка ведётся на Node.js 24).

# Как начать

## Установка зависимостей

```sh
npm install
```

## Запустить dev-сервер

```sh
npm run dev
```

Приложение откроется на `http://localhost:5173`.

Запуск с доступом из локальной сети — чтобы открыть демо с телефона по IP компьютера:

```sh
npm run dev-host
```

## Сборка и просмотр production-версии

```sh
npm run build
npm run preview
```

`build` проверяет типы и собирает проект в `dist/`, `preview` запускает собранную версию локально.

## Проверка кода

```sh
npm run lint
```

Проверка форматирования Prettier и автоформатирование:

```sh
npx prettier --check .
npx prettier --write .
```

# О приложении

Teeth STL Demo — просмотрщик 3D-модели зубного ряда в браузере. Модель можно вращать, приближать и сдвигать мышью или пальцами на телефоне.

При загрузке модель автоматически центрируется и ставится вертикально, камера наводится на неё.

Размеры реальные: 1 единица сцены = 1 мм, модель не масштабируется. Расстояние камеры, пределы зума и скорость сдвига считаются от размера модели.

Управление мышью: вращение, зум колесом, сдвиг.

Управление на телефоне: один палец — вращение, щипок — зум к точке между пальцами, два пальца — сдвиг вслед за пальцем при любом зуме.

Скорость вращения камеры зависит от ширины экрана: свайп или движение мыши во всю ширину поворачивает модель на 90° — одинаково на телефоне и на мониторе.

Кнопки в правом верхнем углу: «Reset view» возвращает камеру к исходному виду, «Show axes» / «Hide axes» показывает и скрывает оси координат. Кнопки активны только после загрузки модели: пока она грузится или если загрузка не удалась, они неактивны.


## Устройство кода

Код разделён на два слоя. React отвечает за интерфейс и жизненный цикл движка, сцена написана на чистом Babylon.js и о React ничего не знает. Слои общаются через пульт управления — объект с небольшим набором методов.

## Паттерны кода

[Разделение React и Babylon: компонент управляет только жизненным циклом движка](./src/components/BabylonViewer.tsx)

[Публичный интерфейс модуля сцены](./src/scene/index.ts)

[Пульт управления — контракт между сценой и React](./src/scene/controller/sceneControllerType.ts)

[Хранилище состояния «издатель–подписчик» без библиотек](./src/scene/state/sceneStore.ts)

[Раздельный доступ к хранилищу: загрузка только пишет, пульт только читает](./src/scene/createScene.ts)

[Состояние загрузки как размеченное объединение](./src/scene/state/sceneStateType.ts)

[Обработка ошибок и размонтирования во время асинхронной загрузки](./src/scene/model/setupTeethModel.ts)

## Приёмы работы с Babylon.js

[Камера и пределы зума от размера модели](./src/scene/camera/frameCamera.ts)

[Калибровка модели: запекание трансформаций в вершины](./src/scene/model/calibrateMesh.ts)

[Скорость вращения от ширины экрана](./src/scene/camera/adaptiveRotation.ts)

## Модель

File: teeth.stl
Part: Lower (lower denture only; the upper part is not used)
Author: Mike (@Mikester), https://www.printables.com/@Mikester
Source: https://www.printables.com/model/1179476-false-teeth-dentures-upper-and-lower-models-props
Лицензия: [MODEL-LICENSE](https://github.com/LexarkD/teeth-stl-demo/blob/main/public/models/MODEL-LICENSE.txt)

## Используемый технический стек

### 3D

@babylonjs/core

@babylonjs/loaders (загрузчик STL)

### Интерфейс

React 19

CSS без UI-библиотек

### Сборка и деплой

Vite

Vercel

### Качество кода

TypeScript

ESLint

Prettier