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
import { loadTeethModel } from "./loadTeethModel.ts";
import { frameCamera } from "./frameCamera";
import { enableNaturalPanning } from "./naturalPanning";
import { enableAdaptiveRotation } from "./adaptiveRotation";
import { createAxes } from "./axes";
import { createSceneController } from "./createSceneController";
import { createSceneStore, type SetSceneStateType } from "./sceneStore.ts";

//NOTE: Создает сцену
export const createScene = (engine: AbstractEngine) => {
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

  // NOTE: Хранилище — владелец состояния сцены. Пульт его читает, подготовка модели в него пишет.
  const store = createSceneStore();
  // NOTE: Контроллер сцены
  const sceneController = createSceneController(camera, {
    getState: store.getState,
    subscribe: store.subscribe,
  });

  // NOTE: Загрузка модели асинхронная, поэтому я могу сразу вернуть сцену, а модель появится, когда скачается
  // void — явно говорим «промис не ждём»; ошибки ловятся внутри setupTeethModel.
  void setupTeethModel(scene, camera, store.setState);
  return { scene, sceneController };
};

//NOTE: Загружает модель и по шагам настраивает под неё сцену
const setupTeethModel = async (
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

// Как идут события:
// 1. BabylonViewer в useEffect создаёт Engine и вызывает createScene(engine).
// 2. createScene настраивает камеру и свет, создаёт хранилище (статус "loading") и пульт,
//    запускает загрузку модели и сразу возвращает { scene, sceneController }:
//    сцена нужна React для render loop, пульт — для кнопок.
// 3. BabylonViewer сохраняет пульт в state и подписывается через него на смену статуса.
//    Пока статус "loading", кнопки неактивны.
// 4. Модель загрузилась. setupTeethModel наводит камеру (frameCamera), запоминает
//    исходный вид (storeState) и создаёт оси (сразу видимыми).
// 5. setupTeethModel записывает в хранилище { status: "ready", axes }. Хранилище оповещает
//    подписчиков, React получает "ready" и перерисовывается — кнопки становятся активными.
// Если загрузка упала, в хранилище записывается { status: "error", error }, кнопки остаются неактивными.
// Если сцену уничтожили во время загрузки (StrictMode), setupTeethModel выходит, не меняя состояние:
//    React к этому моменту уже отписался в cleanup.
