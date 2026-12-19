import { useEffect, useRef, useState } from "react";
import { Engine } from "@babylonjs/core";
import "./BabylonViewer.css";
import {
  createScene,
  type SceneControllerType,
  type SceneStatusType,
} from "../scene/index.ts";
import { ViewerControls } from "./ViewerControls.tsx";

// NOTE: Просмотрщик BabylonViewer. Отвечает за жизненный цикл Babylon
export function BabylonViewer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [controller, setController] = useState<SceneControllerType | null>(
    null
  );
  const [status, setStatus] = useState<SceneStatusType>("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    // NOTE: Проверяю наличие канваса, сужаю тип
    if (!canvas) return;

    const engine = new Engine(canvas, true);

    const { scene, sceneController } = createScene(engine);

    // Контролер в состояние компонента
    setController(sceneController);

    // NOTE: Доюавляю слушателя, получаю функцию отписки
    const unsubscribe = sceneController.subscribe(setStatus);

    // Цикл рендеров сцены
    engine.runRenderLoop(() => {
      scene.render();
    });

    // Наблюдатель ResizeObserver, сопоставляет размер буфера рисования с размером canvas
    const resizeObserver = new ResizeObserver(() => {
      engine.resize();
    });
    resizeObserver.observe(canvas);

    // Очистка
    return () => {
      unsubscribe();
      resizeObserver.disconnect();
      engine.dispose();
    };
  }, []);

  return (
    <div className="babylon-viewer">
      <canvas ref={canvasRef} className="babylon-canvas" />
      <ViewerControls controller={controller} status={status} />
    </div>
  );
}
