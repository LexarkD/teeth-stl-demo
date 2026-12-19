import type {
  SceneStatusType,
  StatusListenerType,
} from "../state/sceneStateType.ts";

// NOTE: Пульт — контракт между сценой и React. React ничего не знает о сцене и работает со сценой только через эти методы.
export type SceneControllerType = {
  resetView: () => void;
  setAxesVisible: (visible: boolean) => void;
  getStatus: () => SceneStatusType;
  // Получает слушателя, возвращает функцию отписки
  subscribe: (listener: StatusListenerType) => () => void;
};
