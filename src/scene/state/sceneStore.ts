import type { SceneStateType, StatusListenerType } from "./sceneStateType.ts";

// NOTE: Создает хранилище состояния сцены. Может
// Хранилище состояния сцены: хранит состояние, меняет его и оповещает подписчиков. Не имеет связи с Babylon и React
export const createSceneStore = () => {
  // NOTE: Хранит состояние сцены.
  let state: SceneStateType = { status: "loading" };

  // NOTE: экземпляр Set не позволяет добавить два одинаковых слушателя + имеет удобные методы для работы с коллекцией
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

// NOTE: ReturnType<typeof createSceneStore> — это тип «то, что возвращает функция». TypeScript выводит его сам, и тип не нужно описывать вручную.
export type SceneStoreType = ReturnType<typeof createSceneStore>;
// NOTE: Тип одной функции записи, для тех, кому нужно только менять состояние
export type SetSceneStateType = SceneStoreType["setState"];
// NOTE: Доступ только на чтение и подписку — для пульта.
export type SceneStoreReaderType = Pick<
  SceneStoreType,
  "getState" | "subscribe"
>;
