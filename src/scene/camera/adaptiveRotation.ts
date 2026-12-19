import type { ArcRotateCamera } from "@babylonjs/core";

// NOTE: Угол поворота за свайп на всю ширину канваса = 90
const ROTATION_PER_CANVAS_WIDTH = Math.PI / 2;

// NOTE: Скорость вращения камеры адаптируется под ширину канваса
export const enableAdaptiveRotation = (camera: ArcRotateCamera): void => {
  const scene = camera.getScene();
  const engine = scene.getEngine();

  // NOTE: Отслеживаю реальную ширину канваса. (Здесь шрина канваса = ширина экрана)
  scene.onBeforeRenderObservable.add(() => {
    const widthPx = engine.getRenderWidth() * engine.getHardwareScalingLevel();
    if (widthPx === 0) return;

    // NOTE: Рассчитано на camera.inertia = 0
    const sensibility = widthPx / ROTATION_PER_CANVAS_WIDTH;

    // Одинаково по горизонтали и вертикали
    camera.angularSensibilityX = sensibility;
    camera.angularSensibilityY = sensibility;
  });
};
