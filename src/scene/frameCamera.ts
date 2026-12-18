import type { AbstractMesh, ArcRotateCamera } from "@babylonjs/core";

// Значение отступа модели от края кадра, по узкой стороне
const FRAME_PADDING = 0.05; // 0.05 = 5%

// Значения для расстрояния отсечения
const NEAR_PLANE_TO_MODEL_RADIUS = 0.01;
const FAR_PLANE_TO_CAMERA_DISTANCE = 10;

// Ограничения зума(выставлено вручную)
// Минимальное расстояние камеры до центра вращения
const MIN_DISTANCE_TO_MODEL_RADIUS = 0.7;
// Максимальное расстояние камеры до центра вращения
const MAX_DISTANCE_TO_START_DISTANCE = 3;

// NOTE: Модель помещается в кадр камеры, адаптировано под разные размеры экранов.  Центр меша в (0,0,0): от этой точки считается panningDistanceLimit.
export const frameCamera = (
  camera: ArcRotateCamera,
  mesh: AbstractMesh
): void => {
  // Радиус сферы, описанной вокруг модели
  const modelRadius = mesh.getBoundingInfo().boundingSphere.radiusWorld;

  // NOTE: Сброс: zoomOn ограничивает результат текущими пределами. На случай, если ранее они уже были изменены
  camera.lowerRadiusLimit = null;
  camera.upperRadiusLimit = null;

  // NOTE: Задаю отступ между краем кадра и сферой, описанной вокруг модели, по узкой стороне кадра. По умолчанию отступа нет - zoomOnFactor = 1
  camera.zoomOnFactor = 1 + FRAME_PADDING;
  // Пересчитывает camera.radius так, чтоб модель помещалась в кадр с учетом нового zoomOnFactor. true — не трогать maxZ, он выставляется ниже в коде
  // Побочный эффект ставит таргет камеры в центр меша(здесь таргет находился в центре меша изначально)
  camera.zoomOn([mesh], true);

  // Пределы для camera.radius. Babylon проверяет их каждый кадр, при любом вводе
  camera.lowerRadiusLimit = modelRadius * MIN_DISTANCE_TO_MODEL_RADIUS;
  camera.upperRadiusLimit = camera.radius * MAX_DISTANCE_TO_START_DISTANCE;

  // расстояние, на которое можно увести центр вращения камеры, ограничено радиусом модели
  camera.panningDistanceLimit = modelRadius;

  // Плоскости отсечения: всё ближе minZ и дальше maxZ камера не рисует
  camera.minZ = modelRadius * NEAR_PLANE_TO_MODEL_RADIUS;
  camera.maxZ = camera.radius * FAR_PLANE_TO_CAMERA_DISTANCE;
};
