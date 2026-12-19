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
import { enableNaturalPanning } from "./camera/naturalPanning.ts";
import { enableAdaptiveRotation } from "./camera/adaptiveRotation.ts";
import { createSceneController } from "./controller/createSceneController.ts";
import { createSceneStore } from "./state/sceneStore.ts";
import { setupTeethModel } from "./model/setupTeethModel.ts";

// NOTE: createScene возвращает сцену и контроллер в компонент сразу, модель появляется после окончания загрузки
export const createScene = (engine: AbstractEngine) => {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.09, 0.09, 0.11, 1);

  const camera = new ArcRotateCamera(
    "camera",
    -Math.PI / 2, // вид спереди: камера стоит на стороне -Z.
    Math.PI / 3, // камера на 30° выше горизонта
    10, //  radius = 10, временное значение: настоящее расстояние посчитает frameCamera, когда станет известен размер модели.
    new Vector3(0, 0, 0), // начальный таргет камеры
    scene
  );

  // Подключает ввод (мышь, тач, колесо, клавиатура) с канваса к камере
  camera.attachControl();
  // Шаг зума пропорционален текущему расстоянию: вблизи мелкий, издалека крупный
  camera.wheelDeltaPercentage = 0.01;
  // Расстояние камеры меняется пропорционально расстоянию пальцев 1:1
  camera.useNaturalPinchZoom = true;
  // NOTE: Инерция сдвига, зума и вращения отключена.
  camera.inertia = 0;
  camera.panningInertia = 0;
  // Отключен дефолтный сброс по двойному тапу и кнопке "\".
  camera.useInputToRestoreState = false;
  // Сдвиг с пальцем 1:1. Дефолтная величина сдвига очень медленная.
  enableNaturalPanning(camera);
  // Вращение - свайп на ширину канваса вращает модель на 90° на любом экране.
  enableAdaptiveRotation(camera);
  // NOTE: Настройка жеста двумя пальцами —  либо режим сдвиг, либо режим зум. Исключает ложные срабатывания на сенсорном экране
  const pointers = camera.inputs.attached["pointers"];
  if (pointers instanceof ArcRotateCameraPointersInput) {
    pointers.multiTouchPanAndZoom = false;
  }
  // NOTE: Порог расстояния в пикселях «сдвиг или зум»
  camera.pinchToPanMaxDistance = 8;

  // NOTE: Заполняющий свет «небо/земля»: сверху светлее, снизу groundColor,
  const ambient = new HemisphericLight("ambient", new Vector3(0, 1, 0), scene);
  ambient.intensity = 0.5;
  ambient.groundColor = new Color3(0.3, 0.3, 0.32);
  ambient.specular = Color3.Black();

  // NOTE: Точечный свет, привязан к камере.  Дает блик
  const headlight = new PointLight("headlight", new Vector3(0, 0, 0), scene);
  // position (0,0,0) считается относительно родителя (здесь родитель камера)
  headlight.parent = camera;
  headlight.intensity = 0.6;

  // NOTE: Хранилище — владелец состояния сцены.
  const store = createSceneStore();
  // NOTE: Контроллер сцены
  const sceneController = createSceneController(camera, {
    getState: store.getState,
    subscribe: store.subscribe,
  });

  // setupTeethModel асинхронная. void — не жду сетап модели, сразу отдаю в react сцену и контроллер.
  // NOTE: Ошибки ловятся внутри setupTeethModel.
  void setupTeethModel(scene, camera, store.setState);
  return { scene, sceneController };
};

// Как идут события:
// 1. BabylonViewer в useEffect создаёт Engine и вызывает createScene(engine).
// 2. createScene настраивает камеру и свет, создаёт хранилище (статус "loading") и пульт,
//    запускает загрузку модели и сразу возвращает { scene, sceneController }:
//    сцена нужна React для render loop, пульт — для кнопок.
// 3. BabylonViewer сохраняет пульт в state и подписывается через него на смену статуса.
//    Пока статус "loading", кнопки неактивны.
// 4. Модель загрузилась. setupTeethModel калибрует её (calibrateMesh: поворот, центр в (0,0,0),
//    запекание в вершины), назначает материал, наводит камеру (frameCamera), запоминает
//    исходный вид (storeState) и создаёт оси (сразу видимыми).
// 5. setupTeethModel записывает в хранилище { status: "ready", axes }. Хранилище оповещает
//    подписчиков, React получает "ready" и перерисовывается — кнопки становятся активными.
// Если загрузка упала, в хранилище записывается { status: "error", error }, кнопки остаются неактивными.
// Если сцену уничтожили во время загрузки (StrictMode), setupTeethModel выходит, не меняя состояние:
//    React к этому моменту уже отписался в cleanup.
