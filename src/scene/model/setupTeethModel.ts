import { loadTeethModel } from "./loadTeethModel.ts";
import { calibrateMesh } from "./calibrateMesh.ts";
import { createEnamelMaterial } from "./createEnamelMaterial.ts";
import { ArcRotateCamera, Scene, Vector3 } from "@babylonjs/core";
import { frameCamera } from "../camera/frameCamera.ts";
import { createAxes } from "../helpers/axes.ts";
import { type SetSceneStateType } from "../state/sceneStore.ts";

// NOTE: Доворот модели зубов на 180° вокруг Y. Подобран вручную под teeth.stl
const MODEL_ROTATION = new Vector3(0, Math.PI, 0);

//NOTE: Загружает модель и по шагам настраивает под неё сцену.
// Порядок шагов важен!
export const setupTeethModel = async (
  scene: Scene,
  camera: ArcRotateCamera,
  setSceneState: SetSceneStateType
): Promise<void> => {
  try {
    const teeth = await loadTeethModel(scene);
    // Проверка, сцену могли уничтожить
    if (!teeth) return;

    // NOTE: Калибровка модели. Строго до frameCamera и createAxes
    calibrateMesh(teeth, MODEL_ROTATION);

    // Создание материала. Порядок относительно других шагов не важен
    teeth.material = createEnamelMaterial(scene);

    // Наводит камеру на модель
    frameCamera(camera, teeth);

    // Сохраняет вид камеры
    camera.storeState();

    // Создает оси
    const axes = createAxes(scene, teeth);

    // NOTE: Сохраняет оси в хранилище и сообщает, что сцена готова
    setSceneState({ status: "ready", axes });

    // NOTE: Ловит ошибки
  } catch (error) {
    // ошибка из-за уничтоженной сцены ожидаема
    if (scene.isDisposed) return;
    const sceneError =
      error instanceof Error
        ? error
        : new Error("Не удалось загрузить модель", { cause: error });
    console.error("[teeth] не удалось загрузить модель:", sceneError);
    setSceneState({ status: "error", error: sceneError });
  }
};
