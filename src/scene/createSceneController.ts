import type { ArcRotateCamera, AxesViewer } from "@babylonjs/core";
import type { SceneControllerType } from "./sceneControllerType";
import { setAxesEnabled } from "./axes";

// NOTE:createSceneController функия-фабрика, возвращает объект с методами пульта
export const createSceneController = (
  camera: ArcRotateCamera,
  axes: AxesViewer
): SceneControllerType => {
  return {
    //NOTE: Возвращает камеру к виду, сохранённому storeState() в showTeethModel
    resetView: () => camera.restoreState(),
    setAxesVisible: (visible) => setAxesEnabled(axes, visible),
  };
};

//Так же restoreState() возвращает boolean значение - есть ли вид сохраненный через storeState(). Это значение не испольуется
