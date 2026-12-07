import { useEffect, useRef, useState } from "react";
import {
  Engine,
  // EngineStore
} from "@babylonjs/core";
import "./BabylonViewer.css";
import { createScene } from "../scene/createScene";
import type {
  OnModelReadyType,
  SceneControllerType,
} from "../scene/sceneControllerType";

// Просмотрщик Babylon (React-компонент). Отвечает за жизненный цикл Babylon: Engine, render loop, resize, dispose.
// Код сцены — в src/scene/, React в него не вмешивается.
//  React создаёт <canvas> в DOM, через useRef мы получаем на него ссылку и в useEffect отдаём движку.
//  Дальше React в содержимое канваса не вмешивается — рисует Babylon.
// Связь со сценой: когда модель загружена, сцена передаёт пульт через onModelReady.
//  React хранит его в state и отдаёт команды только через методы пульта, к объектам Babylon напрямую не обращается.
//  Вложенность: экран ← канвас (CSS) ← viewport камеры ← то, что камера видит в мире сцены.

export function BabylonViewer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [controller, setController] = useState<SceneControllerType | null>(
    null
  );
  // Видны ли оси. Владелец значения — React: сцена только выполняет команду.
  // Начальное значение совпадает со сценой: оси создаются скрытыми.
  const [axesVisibleState, setAxesVisibleState] = useState(false);

  // Effect запускается после монтирования, когда <canvas> уже в DOM.
  // [] — запускается один раз
  // В dev StrictMode делает mount -> cleanup -> mount - проверка функции очистки.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Engine — посредник между кодом и видеокартой: держит WebGL-контекст канваса,
    // загружает данные на GPU и рисует кадры. true = сглаживание (antialias)
    const engine = new Engine(canvas, true);
    // временно: в шаге 3 заменится на setController.
    const onModelReady: OnModelReadyType = (readyController) => {
      setController(readyController);
    };
    const scene = createScene(engine, onModelReady);

    // Цикл кадров (через requestAnimationFrame): функция вызывается перед каждым обновлением экрана.
    // scene.render() рисует один кадр.
    engine.runRenderLoop(() => {
      scene.render();
    });

    // Следим за размером самого канваса, а не окна.
    // engine.resize() выставляет размер буфера рисования по CSS-размеру канваса.
    // Callback срабатывает и сразу после observe() — буфер верный с первого кадра.
    const resizeObserver = new ResizeObserver(() => {
      engine.resize();
    });
    resizeObserver.observe(canvas);

    // Cleanup: при размонтировании и в StrictMode после первого mount.
    // Сначала отключаем observer, чтобы он не вызвал resize() у уничтоженного движка.
    return () => {
      resizeObserver.disconnect();
      engine.dispose(); // останавливает render loop и уничтожает сцены, меши, материалы
    };
  }, []);

  // Переключает оси: запоминает новое значение и сообщает его сцене.
  function toggleAxes() {
    if (!controller) return; // пульта нет — модель ещё не загружена
    const nextState = !axesVisibleState;
    //setAxesVisibleState -  состояние компонента
    setAxesVisibleState(nextState);
    //setAxesVisible - метод контроллера
    controller.setAxesVisible(nextState);
  }

  return (
    <>
      <canvas ref={canvasRef} className="babylon-canvas" />
      <div className="viewer-controls">
        <button
          type="button"
          disabled={!controller}
          onClick={() => controller?.resetView()}
        >
          Reset view
        </button>
        <button
          type="button"
          disabled={!controller}
          aria-pressed={axesVisibleState}
          onClick={toggleAxes}
        >
          {axesVisibleState ? "Hide axes" : "Show axes"}
        </button>
      </div>
    </>
  );
}

// служебный вывод в консоль - проверка функции очистки
//  if (import.meta.env.DEV) {
//         console.info(
//           "[babylon] cleanup, engines alive:",
// // EngineStore.Instances.length — сколько движков Babylon сейчас живо
//           EngineStore.Instances.length
//         );
//       }
