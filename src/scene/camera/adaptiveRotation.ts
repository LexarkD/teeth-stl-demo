import type { ArcRotateCamera } from "@babylonjs/core";

// NOTE: По умолчанию скорость вращения камеры(angularSensibilityX, angularSensibilityY) = 1000 пикселей расстояние движения жестом или мышью перемещает камеру на 1 радиан(прим.57,3°)
// На узких экранах, пермещение получается медленным. Телефон 390 px: 390 / 1000 = 0,39 рад ≈ 22° за свайп через весь экран
// Самоятоятельно выставляю скорость поворота камеры, взависимости от реального значения ширины экрана и желаемого угла поворота ROTATION_PER_CANVAS_WIDTH

// NOTE: Угол поворота за свайп на всю ширину экрана
const ROTATION_PER_CANVAS_WIDTH = Math.PI / 2; // получается 1,57 радиана (или 90 градусов)

export const enableAdaptiveRotation = (camera: ArcRotateCamera): void => {
  const scene = camera.getScene();
  const engine = scene.getEngine();

  // NOTE: Отслеживаю реальную ширину канваса. (Здесь шрина канваса = ширина экрана)
  // Добавляю подписку в onBeforeRenderObservable. Функция будет вызываться перед каждым кадром. Подписка удалится сама вместе со сценой (engine.dispose → scene.dispose).
  scene.onBeforeRenderObservable.add(() => {
    // Получаю ширину канваса в CSS-пикселях по формуле = пиксели буфера рендера * уровень аппаратного масштабирования
    const widthPx = engine.getRenderWidth() * engine.getHardwareScalingLevel();
    if (widthPx === 0) return; // если канваса ещё нет на экране

    // NOTE: Чувствительность вращения камеры = ширина канваса / искомые радианы поворота. Рассчитано на camera.inertia = 0
    const sensibility = widthPx / ROTATION_PER_CANVAS_WIDTH;

    // Одинаково по горизонтали и вертикали
    camera.angularSensibilityX = sensibility;
    camera.angularSensibilityY = sensibility;
  });
};
