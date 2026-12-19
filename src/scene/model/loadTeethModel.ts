// NOTE: Регистрирует загрузчик STL. Импорт ради побочного эффекта. Нужен, чтобы ImportMeshAsync понимал .stl
import "@babylonjs/loaders/STL";

import { ImportMeshAsync, Mesh, type Scene } from "@babylonjs/core";

const MODEL_URL = "/models/teeth.stl";

// NOTE: Загружает модель зубов. Возвращает null, если сцену уничтожили. Ошибку загрузки ловит вызывающий код
export const loadTeethModel = async (scene: Scene): Promise<Mesh | null> => {
  // Скачивает файл, разбирает его и создаёт меш прямо в сцене.
  const result = await ImportMeshAsync(MODEL_URL, scene);

  // Пока файл качался, сцену могли уничтожить (StrictMode в dev, размонтирование). Тогда результат не нужен.
  if (scene.isDisposed) {
    result.meshes.forEach((m) => m.dispose());
    return null;
  }

  const mesh = result.meshes[0];
  // NOTE: Сужает тип AbstractMesh до Mesh, от Mesh нужен метод «запекание» вершин.
  if (!(mesh instanceof Mesh)) {
    throw new Error("В STL-файле не найден меш");
  }
  mesh.name = "teeth";

  return mesh;
};
