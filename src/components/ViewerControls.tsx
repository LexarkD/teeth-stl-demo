import { useState } from "react";
import type { SceneControllerType } from "../scene/sceneControllerType";
import "./ViewerControls.css";

type ViewerControlsPropsType = {
  // Пульт сцены. null — модель ещё грузится, кнопки неактивны.
  controller: SceneControllerType | null;
};

// Панель кнопок поверх просмотрщика. Управляет сценой только через методы пульта.
export function ViewerControls({ controller }: ViewerControlsPropsType) {
  // Видны ли оси. Владелец значения — ViewerControls: сцена только выполняет команду.
  // Начальное значение совпадает со сценой: оси создаются скрытыми.
  const [axesVisibleState, setAxesVisibleState] = useState(false);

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
  );
}
