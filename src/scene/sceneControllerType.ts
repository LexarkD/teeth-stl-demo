import type { AxesViewer } from "@babylonjs/core";

// NOTE: состояние сцены
export type SceneStateType =
  | { status: "loading" }
  | { status: "ready"; axes: AxesViewer }
  | { status: "error"; error: unknown };

// NOTE: статус для React
export type ModelStatusType = SceneStateType["status"];

// NOTE: тип слушателя смены статуса. Принимает новый статус
export type StatusListenerType = (status: ModelStatusType) => void;

export type SceneControllerType = {
  resetView: () => void;
  setAxesVisible: (visible: boolean) => void;
  getStatus: () => ModelStatusType;
  subscribe: (listener: StatusListenerType) => () => void; // NOTE: subscribe метод пульта, получает листенер, возвращает функцию отписки
};
