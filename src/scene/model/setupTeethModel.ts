import { loadTeethModel } from "./loadTeethModel.ts";
import { calibrateMesh } from "./calibrateMesh.ts";
import { createEnamelMaterial } from "./createEnamelMaterial.ts";
import { ArcRotateCamera, Scene, Vector3 } from "@babylonjs/core";
import { frameCamera } from "../camera/frameCamera.ts";
import { createAxes } from "../helpers/axes.ts";
import { type SetSceneStateType } from "../state/sceneStore.ts";

// NOTE: Доворот модели зубов на 180° вокруг Y. Подобран вручную под teeth.stl
const MODEL_ROTATION = new Vector3(0, Math.PI, 0);

//NOTE: Загружает модель и по шагам настраивает под неё сцену
export const setupTeethModel = async (
  scene: Scene,
  camera: ArcRotateCamera,
  setSceneState: SetSceneStateType
): Promise<void> => {
  try {
    const teeth = await loadTeethModel(scene);
    // NOTE: Проверка, сцену уничтожили, пока модель грузилась
    if (!teeth) return;

    // NOTE: Калибрую модель. Строго до frameCamera и createAxes: они берут размеры из рамки модели,
    // а калибровка эту рамку меняет (поворот, сдвиг центра).
    calibrateMesh(teeth, MODEL_ROTATION);

    // NOTE: Назначаю материал. Порядок относительно других шагов не важен
    teeth.material = createEnamelMaterial(scene);

    // NOTE: Навожу камеру на модель
    frameCamera(camera, teeth);

    //NOTE: Сохраняет вид камеры, к нему можно будет вернуться.
    camera.storeState();

    //NOTE: создаю оси
    const axes = createAxes(scene, teeth);

    // NOTE: Сохраняю оси в хранилище и сообщаю, что сцена готова
    setSceneState({ status: "ready", axes });

    // NOTE: Сюда попадают:
    // - отклонённый ImportMeshAsync (нет файла, нет сети, файл повреждён);
    // - throw из loadTeethModel (в файле нет меша);
    // - любые ошибки шагов настройки (calibrateMesh, frameCamera, createAxes и т. д.).
  } catch (error) {
    // NOTE: ошибка из-за уничтоженной сцены ожидаема
    if (scene.isDisposed) return;
    // NOTE: привожу изначальный тип error: unknown к типу error: Error
    const sceneError =
      error instanceof Error
        ? error
        : new Error("Не удалось загрузить модель", { cause: error });
    console.error("[teeth] не удалось загрузить модель:", sceneError);
    setSceneState({ status: "error", error: sceneError });
  }
};
