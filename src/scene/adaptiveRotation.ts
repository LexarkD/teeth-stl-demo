import type { ArcRotateCamera } from "@babylonjs/core";

// Свайп (или движение мыши) во всю ширину канваса поворачивает модель на этот угол.
const ROTATION_PER_CANVAS_WIDTH = Math.PI / 2; // 90°

// Скорость вращения зависит от размера канваса, а не от фиксированного числа пикселей.
// По умолчанию angularSensibility = 1000 пикселей на радиан: на узком экране телефона свайп во всю ширину поворачивал модель всего на ~23°.
export function enableAdaptiveRotation(camera: ArcRotateCamera): void {
  const scene = camera.getScene();
  const engine = scene.getEngine();

  // Пересчитываем перед каждым кадром: размер канваса меняется при resize и повороте телефона.
  // Подписка удалится сама вместе со сценой (engine.dispose → scene.dispose).
  scene.onBeforeRenderObservable.add(() => {
    // Ширина канваса в CSS-пикселях — в них же приходит движение пальца и мыши.
    const widthPx = engine.getRenderWidth() * engine.getHardwareScalingLevel();
    if (widthPx === 0) return; // канвас ещё не на экране

    const pixelsPerRadian = widthPx / ROTATION_PER_CANVAS_WIDTH;

    // Инерция досдвигает камеру в 1 / (1 − inertia) раз дальше одного шага.
    // Сейчас inertia = 0 и множитель равен 1, но формула останется верной, если инерция понадобится
    const sensibility = pixelsPerRadian / (1 - camera.inertia);

    // Одинаково по горизонтали и вертикали: градусов на пиксель столько же в обе стороны.
    camera.angularSensibilityX = sensibility;
    camera.angularSensibilityY = sensibility;
  });
}
