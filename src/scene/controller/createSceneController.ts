import type { ArcRotateCamera } from "@babylonjs/core";
import type { SceneControllerType } from "./sceneControllerType.ts";
import { setAxesEnabled } from "../helpers/axes.ts";
import type { SceneStoreReaderType } from "../state/sceneStore.ts";

// NOTE: Камера есть с самого начала (создаётся в createScene), поэтому передаётся сразу. Оси появятся только после загрузки модели.
export const createSceneController = (
  camera: ArcRotateCamera,
  store: SceneStoreReaderType
): SceneControllerType => ({
  getStatus: () => store.getState().status,

  // NOTE: restoreState() возвращает false, если вид не был сохранён через storeState().
  resetView: () => {
    // isRestored - был ли сохранён вид через storeState(). Если сохраненного вида нет camera.restoreState() ничего не выполнит, только вернет false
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

  // Пульт передаёт подписку хранилища как есть
  subscribe: store.subscribe,
});
