// Пульт управления сценой — всё, что React может попросить у сцены.
// React знает только эти методы и ничего не знает о камере, осях и Babylon.
// Пульт создаётся, когда модель загружена и сцена настроена, и приходит в React через onModelReady.
export type SceneControllerType = {
  resetView(): void;
  setAxesVisible(visible: boolean): void;
};

// Колбэк «модель готова». Сцена вызывает его один раз, когда модель загружена
// и сцена настроена, и передаёт пульт.
// Не вызывается, если сцену уничтожили во время загрузки или загрузка упала.
export type OnModelReadyType = (controller: SceneControllerType) => void;
