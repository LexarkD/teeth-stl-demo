import { useState } from "react";
import type { SceneControllerType } from "../scene/sceneControllerType.ts";
import type { SceneStatusType } from "../scene/sceneStateType";
import "./ViewerControls.css";

type ViewerControlsPropsType = {
  controller: SceneControllerType | null;
  status: SceneStatusType;
};

// NOTE: Панель кнопок поверх просмотрщика. Управляет сценой только через методы пульта.
export const ViewerControls = ({
  controller,
  status,
}: ViewerControlsPropsType) => {
  //NOTE: Храню состояние видимости осей. Начальное значение совпадает со сценой: оси создаются видимыми.
  const [axesVisibleState, setAxesVisibleState] = useState(true);

  // Переключает оси: запоминает новое значение и сообщает его сцене.
  const toggleAxes = () => {
    if (!controller) return;
    const nextState = !axesVisibleState;
    // NOTE: Cостояние компонента
    setAxesVisibleState(nextState);
    // NOTE: Метод контроллера
    controller.setAxesVisible(nextState);
  };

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
