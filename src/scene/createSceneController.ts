import type { ArcRotateCamera, AxesViewer } from "@babylonjs/core";
import type {
  SceneStateType,
  StatusListenerType,
  SceneControllerType,
} from "./sceneControllerType";
import { setAxesEnabled } from "./axes";

// NOTE: Камера есть с самого начала (создаётся в createScene), поэтому передаётся сразу. Оси появятся только после загрузки модели.
export const createSceneController = (camera: ArcRotateCamera) => {
  // NOTE: Хранит состояние сцены.
  let sceneState: SceneStateType = { status: "loading" };

  // NOTE: экземпляр Set не позволяет добавить два одинаковых слушателя + имеет удобные методы для работы с коллекцией
  // TODO: тут надо подумать над семантикой. Это слушатели состояния, которое хранит пульт или слушатели состояния сцены?
  // можно решить, если разделить хранение состояния сцены и создание контролера для сцены - это разные задачи. Тогда слушатели можно вынести в sceneStore
  const sceneListeners = new Set<StatusListenerType>();

  // NOTE: Меняет состояние и оповещает слушателей
  const changeState = (next: SceneStateType) => {
    sceneState = next;
    sceneListeners.forEach((listener) => listener(next.status));
  };

  // NOTE: Контроллер с методами, для React(подписка) и UI(кнопки управления)
  const sceneController: SceneControllerType = {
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
      if (sceneState.status === "ready")
        setAxesEnabled(sceneState.axes, visible);
    },

    getStatus: () => sceneState.status,

    subscribe: (listener) => {
      sceneListeners.add(listener);
      return () => {
        sceneListeners.delete(listener);
      };
    },
  };

  // NOTE: Сохраняю оси в состоянии и ставлю статус ready
  const markSceneReady = (axes: AxesViewer) =>
    changeState({ status: "ready", axes });

  // NOTE: Сохраняю ошибку в состояние и ставлю статус error. Ошибку пока что не вывожу в UI
  const markSceneError = (error: unknown) => {
    const sceneError =
      error instanceof Error
        ? error
        : new Error("Не удалось загрузить модель", { cause: error });

    changeState({ status: "error", error: sceneError });
  };

  return { sceneController, markSceneReady, markSceneError };
};
