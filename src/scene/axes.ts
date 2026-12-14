import { AxesViewer, type AbstractMesh, type Scene } from "@babylonjs/core";

// Оси координат: X — красная, Y — зелёная, Z — синяя.
// Длина осей — радиус модели, чтобы они были соизмеримы с ней.
// AxesViewer сразу после создания виден
export const createAxes = (scene: Scene, model: AbstractMesh): AxesViewer =>
  new AxesViewer(scene, model.getBoundingInfo().boundingSphere.radiusWorld);

// Показывает или скрывает оси. У AxesViewer нет своего переключателя видимости,
// поэтому использую setEnabled(enabled) на три узла осей (TransformNode):
// enabled = false -> Babylon их не обрабатывает и не рисует
export const setAxesEnabled = (axes: AxesViewer, enabled: boolean): void => {
  axes.xAxis.setEnabled(enabled);
  axes.yAxis.setEnabled(enabled);
  axes.zAxis.setEnabled(enabled);
};
