import { AxesViewer, type AbstractMesh, type Scene } from "@babylonjs/core";

// NOTE: Создает оси
export const createAxes = (scene: Scene, model: AbstractMesh): AxesViewer =>
  new AxesViewer(scene, model.getBoundingInfo().boundingSphere.radiusWorld);

// NOTE: Показывает или скрывает оси
export const setAxesEnabled = (axes: AxesViewer, enabled: boolean): void => {
  axes.xAxis.setEnabled(enabled);
  axes.yAxis.setEnabled(enabled);
  axes.zAxis.setEnabled(enabled);
};
