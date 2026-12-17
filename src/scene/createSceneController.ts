import type { ArcRotateCamera } from "@babylonjs/core";
import type { SceneControllerType } from "./sceneControllerType";
import { setAxesEnabled } from "./axes";
import type { SceneStoreReaderType } from "./sceneStore";

// NOTE: Камера есть с самого начала (создаётся в createScene), поэтому передаётся сразу. Оси появятся только после загрузки модели.
export const createSceneController = (
  camera: ArcRotateCamera,
  store: SceneStoreReaderType
): SceneControllerType => ({
  getStatus: () => store.getState().status,

  // NOTE: restoreState() возвращает false, если вид не был сохранён через storeState().
  resetView: () => {
    // NOTE: isRestored - был ли сохранён вид через storeState(). Если сохраненного вида нет camera.restoreState() ничего не выполнит, только вернет false
    const isRestored = camera.restoreState();
    if (!isRestored) {
      console.warn(
        "[scene] resetView: исходный вид не сохранён — storeState() не вызывался"
      );
    }
  },

  setAxesVisible: (visible) => {
    const state = store.getState();
    if (state.status === "ready") setAxesEnabled(state.axes, visible);
  },

  // NOTE: Пульт передаёт подписку хранилища как есть
  subscribe: store.subscribe,
});
