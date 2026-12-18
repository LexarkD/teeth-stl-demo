import type { ArcRotateCamera } from "@babylonjs/core";

// NOTE: Подстройка панорамирования: при сдвиге точка модели под пальцем (или курсором) остаётся под ним при любом зуме.
export const enableNaturalPanning = (camera: ArcRotateCamera): void => {
  const scene = camera.getScene();
  const engine = scene.getEngine();

  // NOTE: Отслеживаю реальную высоту канваса. (Здесь высота канваса = высота экрана)
  // Добавляю подписку в onBeforeRenderObservable. Функция будет вызываться перед каждым кадром. Подписка удалится сама вместе со сценой (engine.dispose → scene.dispose).
  scene.onBeforeRenderObservable.add(() => {
    // Получаю высоту канваса в CSS-пикселях по формуле = пиксели буфера рендера * уровень аппаратного масштабирования
    const heightPx =
      engine.getRenderHeight() * engine.getHardwareScalingLevel();
    if (heightPx === 0) return; // канвас ещё не на экране

    // NOTE: Получаю высоту кадра в мм.
    // Поле зрения камеры в разрезе можно представить равнобедренным треугольником:
    // где камера - вершина треугольника, с углом = camera.fov. camera.radius является высотой треугольника, а visibleHeight- основание.
    // Основание находится по формуле b = 2 * h * tg(a/2)
    const visibleHeight = 2 * camera.radius * Math.tan(camera.fov / 2);

    // NOTE: Рассчитано на camera.panningInertia = 0
    // пикселей на 1 мм: точка модели остаётся под пальцем
    camera.panningSensibility = heightPx / visibleHeight;
  });
};

// При дефолтном panningSensibility сдвиг очень медленный
