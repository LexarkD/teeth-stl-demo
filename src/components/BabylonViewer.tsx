import { useEffect, useRef, useState } from "react";
import { Engine } from "@babylonjs/core";
import "./BabylonViewer.css";
import { createScene } from "../scene/createScene";
import type { SceneControllerType } from "../scene/sceneControllerType.ts";
import type { SceneStatusType } from "../scene/sceneStateType";
import { ViewerControls } from "./ViewerControls";

// Просмотрщик Babylon (React-компонент). Отвечает за жизненный цикл Babylon: Engine, render loop, resize, dispose.
// Код сцены — в src/scene/, React в него не вмешивается.
//  React создаёт <canvas> в DOM, через useRef мы получаем на него ссылку и в useEffect отдаём движку.
//  Дальше React в содержимое канваса не вмешивается — рисует Babylon.
// Вложенность: экран ← канвас (CSS) ← viewport камеры ← то, что камера видит в мире сцены.
// Связь со сценой: createScene сразу возвращает сцену и пульт, модель грузится в фоне.
//  React хранит пульт в state и отдаёт команды только через его методы, к объектам Babylon напрямую не обращается.
//  Статус загрузки (loading / ready / error) React узнаёт, подписавшись через пульт. Кнопки активны только в статусе ready.

export function BabylonViewer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [controller, setController] = useState<SceneControllerType | null>(
    null
  );
  const [status, setStatus] = useState<SceneStatusType>("loading");

  useEffect(() => {
    // NOTE: canvas занимает область на странице и даёт скриптам графического движка поверхность для рисования(буфер рисования)
    const canvas = canvasRef.current;
    // NOTE: проверка нужна:
    // 1. Сужаю тип для TypeScript, дальше canvas точно не null.
    // 2. На будущее. Сейчас useEffect срабатывает, когда <canvas> уже отрендерился. Но в ранйтайме значение null может быть возможено, если в будущем <canvas> рендерится не сразу, а под условием
    if (!canvas) return;

    //NOTE: Engine - посредник между логикой графического движка Babylon и WebGL.
    const engine = new Engine(canvas, true);

    const { scene, sceneController } = createScene(engine);

    // NOTE: Добавляю контролер в состояние компонента
    setController(sceneController);

    const unsubscribe = sceneController.subscribe(setStatus);

    // NOTE: Запускаю цикл рендеров сцены
    // Регистрирую в engine и запускаю цикл отрисовки, () => scene.render() - рисуется каждый кадр и будет выполняться непрерывно
    engine.runRenderLoop(() => {
      scene.render();
    });

    // NOTE: создаю наблюдатель ResizeObserver, который будет вызывать engine.resize() при каждом изменении размера canvas. Это нужно, чтоб размер буфера рисования совпадал с размером canvas
    const resizeObserver = new ResizeObserver(() => {
      engine.resize();
    });
    resizeObserver.observe(canvas);

    // NOTE: отключаю наблюдатель, так как следующим будет отключен и движок
    return () => {
      unsubscribe();
      resizeObserver.disconnect();
      engine.dispose(); // останавливает render loop и уничтожает сцены, меши, материалы
    };
  }, []);

  return (
    <div className="babylon-viewer">
      <canvas ref={canvasRef} className="babylon-canvas" />
      <ViewerControls controller={controller} status={status} />
    </div>
  );
}

// WebGL - графический API браузера.
// Engine (Babylon.js) — посредник между логикой графического движка Babylon и WebGL.
// canvas - HTML-элемент: место на странице, которому принадлежит буфер рисования.
//   Размер на странице (clientWidth/clientHeight) задают CSS и реальный layout отрисовки, единицы - CSS-пиксели.
// Буфер рисования - пиксели картинки, в которые рисует движок.
//   Его разрешение - canvas.width/height. engine.resize() делает его равным размеру canvas на странице.
// Соотношение разрешения буфера и размера на странице определяет плотность пикселей и чёткость картинки.
