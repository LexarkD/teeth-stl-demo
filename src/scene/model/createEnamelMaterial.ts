import { Color3, StandardMaterial, type Scene } from "@babylonjs/core";

// NOTE: Создает материал «эмаль» для модели зубов
export const createEnamelMaterial = (scene: Scene): StandardMaterial => {
  const enamel = new StandardMaterial("enamel", scene);
  // Основной (рассеянный, diffuse) цвет поверхности
  enamel.diffuseColor = new Color3(0.93, 0.9, 0.82);
  // Цвет блика
  enamel.specularColor = new Color3(0.4, 0.4, 0.38);
  // Острота блика (чем больше значение, тем меньше и резче блик).
  enamel.specularPower = 64;
  return enamel;
};
