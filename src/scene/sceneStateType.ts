import type { AxesViewer } from "@babylonjs/core";

// NOTE: Состояние сцены. Хранит его sceneStore
export type SceneStateType =
  | { status: "loading" }
  | { status: "ready"; axes: AxesViewer }
  | { status: "error"; error: Error };

// NOTE: Только статус, без объектов Babylon. Его видит React
export type SceneStatusType = SceneStateType["status"];

// NOTE: Слушатель смены статуса. Принимает новый статус
export type StatusListenerType = (status: SceneStatusType) => void;
