import type { ArcRotateCamera } from "@babylonjs/core";

// NOTE: Подстройка панорамирования: при сдвиге точка модели под пальцем (или курсором) остаётся под ним при любом значении зума
export const enableNaturalPanning = (camera: ArcRotateCamera): void => {
  const scene = camera.getScene();
  const engine = scene.getEngine();

  // NOTE: Отслеживаю реальную высоту канваса. (Здесь высота канваса = высота экрана)
  scene.onBeforeRenderObservable.add(() => {
    const heightPx =
      engine.getRenderHeight() * engine.getHardwareScalingLevel();
    if (heightPx === 0) return; // канвас ещё не на экране

    // NOTE: Получаю высоту кадра в мм.
    const visibleHeight = 2 * camera.radius * Math.tan(camera.fov / 2);

    // NOTE: Рассчитано на camera.panningInertia = 0
    camera.panningSensibility = heightPx / visibleHeight;
  });
};
