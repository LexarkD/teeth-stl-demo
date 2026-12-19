import type { SceneStateType, StatusListenerType } from "./sceneStateType.ts";

// NOTE: Хранилище состояния сцены: хранит состояние, меняет его и оповещает подписчиков. Не имеет связи с Babylon и React
export const createSceneStore = () => {
  //состояние сцены
  let state: SceneStateType = { status: "loading" };

  const listeners = new Set<StatusListenerType>();

  return {
    getState: () => state,
    // NOTE: Меняет состояние и оповещает слушателей
    setState: (next: SceneStateType) => {
      state = next;
      listeners.forEach((listener) => listener(next.status));
    },

    subscribe: (listener: StatusListenerType) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

// ReturnType<typeof createSceneStore> — это тип «то, что возвращает функция». TypeScript выводит его сам
export type SceneStoreType = ReturnType<typeof createSceneStore>;
// Тип одной функции записи, когда кому нужно только менять состояние
export type SetSceneStateType = SceneStoreType["setState"];
// Доступ только на чтение и подписку — для пульта.
export type SceneStoreReaderType = Pick<
  SceneStoreType,
  "getState" | "subscribe"
>;
