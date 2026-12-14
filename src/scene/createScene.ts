import {
  ArcRotateCamera,
  Color3,
  Color4,
  HemisphericLight,
  PointLight,
  Scene,
  Vector3,
  ArcRotateCameraPointersInput,
  type AbstractEngine,
} from "@babylonjs/core";
import { loadTeethModel } from "./loadTeethModel";
import { frameCamera } from "./frameCamera";
import { enableNaturalPanning } from "./naturalPanning";
import type { OnModelReadyType } from "./sceneControllerType";
import { enableAdaptiveRotation } from "./adaptiveRotation";
import { createSceneController } from "./createSceneController";
import { createAxes } from "./axes";

//NOTE: Создает сцену
export const createScene = (
  engine: AbstractEngine,
  onModelReady: OnModelReadyType
): Scene => {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.09, 0.09, 0.11, 1);

  const camera = new ArcRotateCamera(
    "camera",
    -Math.PI / 2, // смотрим спереди: камера стоит на стороне -Z
    Math.PI / 3, // чуть сверху
    10, //  radius = 10 временный: настоящее расстояние посчитает frameCamera, когда станет известен размер модели
    new Vector3(0, 0, 0),
    scene
  );
  camera.attachControl();

  // Колесо мыши меняет расстояние на 1% от текущего, а не на фиксированную величину.
  // Без этого при модели в миллиметрах один щелчок колеса двигал бы камеру меньше чем на 1 мм.
  camera.wheelDeltaPercentage = 0.01;
  // Естественный зум щипком
  camera.useNaturalPinchZoom = true;
  // Отключил инерцию сдвига, зума и вращения
  camera.inertia = 0; // вращение и зум
  camera.panningInertia = 0; // сдвиг двумя пальцами
  // Отключаю дефолтный сброс по двойному табу и кнопке "\", для этого сделана кнопка "Reset view"
  camera.useInputToRestoreState = false;

  // Сдвиг с пальцем 1:1
  enableNaturalPanning(camera);
  //Вращение - свайп на ширину канваса вращает модель на 90° на любом экране
  enableAdaptiveRotation(camera);

  // Настройка жеста двумя пальцами —  либо режим сдвиг, либо режим зум. Иначе -ложные срабатывания на сенсорном экране
  const pointers = camera.inputs.attached["pointers"];
  if (pointers instanceof ArcRotateCameraPointersInput) {
    pointers.multiTouchPanAndZoom = false;
  }
  // Порог «сдвиг или зум»: на сколько пикселей должно измениться расстояние между пальцами
  // за одно событие касания в начале жеста, чтобы включился зум. По умолчанию 20
  camera.pinchToPanMaxDistance = 8;

  // Заполняющий свет «небо/земля»: сверху светлее, снизу groundColor,
  // чтобы нижняя сторона модели не была чёрной. Бликов от него не нужно.
  const ambient = new HemisphericLight("ambient", new Vector3(0, 1, 0), scene);
  ambient.intensity = 0.5;
  ambient.groundColor = new Color3(0.3, 0.3, 0.32);
  ambient.specular = Color3.Black();

  // Точечный свет привязан к камере
  // position (0,0,0) считается относительно родителя, то есть свет всегда в камере
  // освещает ту сторону модели, на которую мы смотрим. Дает блик
  const headlight = new PointLight("headlight", new Vector3(0, 0, 0), scene);
  headlight.parent = camera;
  headlight.intensity = 0.6;

  // NOTE: Загрузка модели асинхронная, поэтому я могу сразу вернуть сцену, а модель появится, когда скачается
  // void — явно говорим «промис не ждём»; ошибки ловятся внутри showTeethModel.
  void setupTeethModel(scene, camera, onModelReady);
  return scene;
};

//NOTE: Загружает модель и по шагам настраивает под неё сцену
const setupTeethModel = async (
  scene: Scene,
  camera: ArcRotateCamera,
  onModelReady: OnModelReadyType
): Promise<void> => {
  try {
    const teeth = await loadTeethModel(scene);
    if (!teeth) return; // сцену уничтожили, пока модель грузилась

    // NOTE: Навожу камеру на модель
    frameCamera(camera, teeth);

    //NOTE: Сохраняет вид камеры, к нему можно будет вернуться.
    //Шаг нужно выполнить до onModelReady: иначе кнопка Reset view станет активной раньше, чем появится сохраненный вид
    camera.storeState();

    //NOTE: создаю оси
    const axes = createAxes(scene, teeth);

    //NOTE: Последний шаг: сцена полностью настроена — создаю пульт и отдаю в React.
    const readyController = createSceneController(camera, axes);
    onModelReady(readyController);

    // NOTE:ОШИБКИ ЛОВЯТСЯ ТУТ:
    // когда файл загрузился, но меша в нём нет
    // ошибка импорта модели (ImportMeshAsync)
  } catch (error) {
    if (scene.isDisposed) return; // ошибка из-за уничтоженной сцены ожидаема
    console.error("[teeth] не удалось загрузить модель:", error);
  }
};
// сцена создаст методы для управления setAxesVisible и resetView - они будут вызываться в реакт
// onModelReady  - для реакта означает, что сцена собрана и интерфейс может ей управлять(кнопки активны)

// Как идут события:
// 1. BabylonViewer в useEffect создаёт Engine и вызывает createScene(engine, onModelReady).
// 2. createScene настраивает камеру и свет, запускает загрузку модели и сразу возвращает Scene:
//    React нужна сцена для render loop. Пульта ещё нет — кнопки неактивны.
// 3. Модель загрузилась. showTeethModel наводит камеру (frameCamera), запоминает исходный вид (storeState), и создаёт оси — скрытыми.
// 4. Сцена настроена: showTeethModel создаёт пульт (resetView, setAxesVisible) и вызывает onModelReady(controller).
// 5. React сохраняет пульт в state и перерисовывается — кнопки становятся активными.
// Если сцену уничтожили во время загрузки (StrictMode) или загрузка упала, шаги 4–5 не наступают.
