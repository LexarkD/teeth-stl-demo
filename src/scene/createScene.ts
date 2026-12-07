import {
  ArcRotateCamera,
  Color3,
  Color4,
  HemisphericLight,
  PointLight,
  Scene,
  Vector3,
  AxesViewer,
  ArcRotateCameraPointersInput,
  type AbstractEngine,
} from "@babylonjs/core";
import { loadTeethModel } from "./loadTeethModel";
import { frameCamera } from "./frameCamera";
import { enableNaturalPanning } from "./naturalPanning";
import type {
  OnModelReadyType,
  SceneControllerType,
} from "./sceneControllerType";
import { enableAdaptiveRotation } from "./adaptiveRotation";

export function createScene(
  engine: AbstractEngine,
  onModelReady: OnModelReadyType
): Scene {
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

  // Загрузка асинхронная: сцена возвращается сразу, модель появится, когда скачается.
  // void — явно говорим «промис не ждём»; ошибки ловятся внутри showTeethModel.
  void showTeethModel(scene, camera, onModelReady);
  return scene;
}

// Дожидается модели и настраивает под неё сцену.
async function showTeethModel(
  scene: Scene,
  camera: ArcRotateCamera,
  onModelReady: OnModelReadyType
): Promise<void> {
  try {
    const teeth = await loadTeethModel(scene);
    if (!teeth) return; // сцену уничтожили, пока модель грузилась
    // NOTE: Навожу камеру на модель
    frameCamera(camera, teeth);

    // storeState() сохраняет alpha, beta, radius и target — к ним вернёт restoreState().
    // Для приложение это - "Запомнить вид как исходный"
    // после frameCamera- камера уже наведена на модель.
    // Обязательно до onModelReady: иначе кнопка Reset view станет активной раньше,
    // чем появится вид, к которому можно вернуться.
    camera.storeState();

    // Оси координат: X — красная, Y — зелёная, Z — синяя.
    // Длина осей — радиус модели, чтобы они были соизмеримы с ней.
    // При загрузке оси скрыты
    const axes = new AxesViewer(
      scene,
      teeth.getBoundingInfo().boundingSphere.radiusWorld
    );
    setAxesEnabled(axes, false);

    // Последний шаг: сцена полностью настроена — отдаю пульт в React.
    onModelReady(createSceneController(camera, axes));

    // ОШИБКИ ЛОВЯТСЯ ТУТ:
    // когда файл загрузился, но меша в нём нет
    // ошибка импорта модели (ImportMeshAsync)
  } catch (error) {
    if (scene.isDisposed) return; // ошибка из-за уничтоженной сцены ожидаема
    console.error("[teeth] не удалось загрузить модель:", error); //пока что просто пишу в консоль, позже можно показать сообщение на экране
  }
}

// Создаёт пульт. Вызывается, только когда сцена полностью настроена.

function createSceneController(
  camera: ArcRotateCamera,
  axes: AxesViewer
): SceneControllerType {
  return {
    resetView() {
      // Возвращает камеру к виду, сохранённому storeState() в showTeethModel.
      // инерция обнуляется — камера не «докрутится» после сброса
      //restoreState() возвращает boolean значение - есть ли вид сохраненный через storeState(). Мне это значение не нужно
      camera.restoreState();
    },
    setAxesVisible(visible) {
      setAxesEnabled(axes, visible);
    },
  };
}

// Показывает или скрывает оси. У AxesViewer нет своего переключателя видимости,
// поэтому включаю/выключаю три узла осей (TransformNode).
// setEnabled(false) выключает узел вместе с дочерними мешами — стрелками осей:
// Babylon их не обрабатывает и не рисует.
function setAxesEnabled(axes: AxesViewer, enabled: boolean): void {
  axes.xAxis.setEnabled(enabled);
  axes.yAxis.setEnabled(enabled);
  axes.zAxis.setEnabled(enabled);
}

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
