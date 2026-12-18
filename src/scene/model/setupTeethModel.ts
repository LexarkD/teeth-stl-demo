import { loadTeethModel } from "./loadTeethModel.ts";
import { ArcRotateCamera, Scene } from "@babylonjs/core";
import { frameCamera } from "../camera/frameCamera.ts";
import { createAxes } from "../helpers/axes.ts";
import { type SetSceneStateType } from "../state/sceneStore.ts";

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
    // - любые ошибки шагов настройки (frameCamera, createAxes и т. д.).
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
