// NOTE: Регистрирует загрузчик STL. Импорт «ради побочного эффекта. Нужен, чтоб ImportMeshAsync понимал .stl
import "@babylonjs/loaders/STL";

import {
  Color3,
  ImportMeshAsync,
  Mesh,
  StandardMaterial,
  Vector3,
  type Scene,
} from "@babylonjs/core";

const MODEL_URL = "/models/teeth.stl";
// Доворот на 180° вокруг Y. Подобран вручную
const MODEL_ROTATION = new Vector3(0, Math.PI, 0);

// NOTE: Загружает модель зубов. Возвращает null, если сцену ничтожили во время загрузки. Ошибку загрузки ловит вызывающий код
export const loadTeethModel = async (scene: Scene): Promise<Mesh | null> => {
  // Скачивает файл, разбирает его и создаёт меш прямо в сцене.
  const result = await ImportMeshAsync(MODEL_URL, scene);

  // Пока файл качался, сцену могли уничтожить (StrictMode в dev, размонтирование). Тогда результат не нужен.
  if (scene.isDisposed) {
    result.meshes.forEach((m) => m.dispose());
    return null;
  }

  const mesh = result.meshes[0];
  // NOTE: instanceof сужает тип AbstractMesh до Mesh: только у Mesh есть «запекание» вершин.
  if (!(mesh instanceof Mesh)) {
    throw new Error("В STL-файле не найден меш");
  }
  mesh.name = "teeth";
  placeAtOrigin(mesh);
  mesh.material = createEnamelMaterial(scene);

  return mesh;
};

// NOTE: ставит модель в стандартную позу
const placeAtOrigin = (mesh: Mesh): void => {
  // вращение меша
  mesh.rotation = MODEL_ROTATION.clone();
  // выставляет центр
  moveCenterTo(mesh, new Vector3(0, 0, 0));
  // Запекание меша
  mesh.bakeCurrentTransformIntoVertices();
  // Пересчитывает рамку по новым вершинам(после запекания): центр теперь около (0,0,0), размеры коробки могут измениться из-за поворота.
  mesh.refreshBoundingInfo();
};

// NOTE: Передвигает центр рамки меша в таргет
const moveCenterTo = (mesh: Mesh, target: Vector3): void => {
  // Обычно мировая матрица пересчитывается перед кадром. Здесь делаю это сразу,
  // чтобы рамка модели (bounding box) учла поворот сейчас, а не перед отрисовкой. Т.к. далее я буду калибровать центр и мне нужно новое(актуальное) значение
  mesh.computeWorldMatrix(true); // пересчитать принудительно
  const center = mesh.getBoundingInfo().boundingBox.centerWorld;
  // Вектор сдвига = куда − откуда.
  const offset = target.subtract(center);
  mesh.position.addInPlace(offset);
};

// NOTE: Создание материала для меша
const createEnamelMaterial = (scene: Scene): StandardMaterial => {
  const enamel = new StandardMaterial("enamel", scene);
  // Основной (рассеянный, diffuse) цвет поверхности
  enamel.diffuseColor = new Color3(0.93, 0.9, 0.82);
  // Цвет блика
  enamel.specularColor = new Color3(0.4, 0.4, 0.38);
  // Острота блика (чем больше значение, тем меньше и резче блик). Добиваюсь «влажного» глянца.
  enamel.specularPower = 64;
  return enamel;
};

// Порядок действий:
// Калибровка: приводим модель к стандартной позе.
// 1) поворот, 2) центр рамки → (0,0,0), 3) запекание в вершины, 4) пересчёт рамки.
// (Мировая матрица всегда применяет: масштаб → поворот → сдвиг. Поэтому центр ищем после поворота.)
// Цена — один проход по вершинам при загрузке. Исходные координаты из файла теряются, но они нам не нужны.

// У меша стоит различать radius и radiusWorld.
// radius — радиус в локальных координатах меша, как вершины треугольников лежат в буфере(память видеокарты). Это значение по дефолту постоянное
// radiusWorld - Это радиус отрисованного меша в мире сцены. Коротко говоря radius с учётом масштаба(scaling) меша. position и rotation - position и rotation радиус не меняют, только двигают центр (centerWorld).

// Запекание: один раз переносит поворот и сдвиг в координаты вершин,
// после чего position/rotation обнуляются, scaling = 1.
// Итог: локальные координаты меша совпадают с мировыми, центр модели в (0,0,0).
