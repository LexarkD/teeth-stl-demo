import { useState } from "react";
import type {
  SceneControllerType,
  ModelStatusType,
} from "../scene/sceneControllerType.ts";
import "./ViewerControls.css";

type ViewerControlsPropsType = {
  // Пульт сцены. null — модель ещё грузится, кнопки неактивны.
  controller: SceneControllerType | null;
  status: ModelStatusType;
};

// Панель кнопок поверх просмотрщика. Управляет сценой только через методы пульта.
export const ViewerControls = ({
  controller,
  status,
}: ViewerControlsPropsType) => {
  //NOTE: Храню состояние видимости осей. Начальное значение совпадает со сценой: оси создаются видимыми.
  const [axesVisibleState, setAxesVisibleState] = useState(true);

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
        disabled={status !== "ready"}
        onClick={() => controller?.resetView()}
      >
        Reset view
      </button>
      <button
        type="button"
        disabled={status !== "ready"}
        aria-pressed={axesVisibleState}
        onClick={toggleAxes}
      >
        {axesVisibleState ? "Hide axes" : "Show axes"}
      </button>
    </div>
  );
};
