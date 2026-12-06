import { DefaultNetworks, GHOSTNET } from "@umami/tezos";
import { type Persistor, persistStore } from "redux-persist";

import { VERSION } from "./migrations";
import { makeDesktopStore } from "./store";

const serializePersistedState = (state: Record<string, unknown>) =>
  JSON.stringify(
    Object.fromEntries(
      Object.entries({ ...state, _persist: { version: VERSION, rehydrated: true } }).map(
        ([key, value]) => [key, JSON.stringify(value)]
      )
    )
  );

it("rehydrates desktop root and accounts from localStorage", async () => {
  const networks = { available: DefaultNetworks, current: GHOSTNET };
  const alerts = { isSocialLoginWarningShown: true, isExtensionsWarningShown: true };
  localStorage.setItem("persist:root", serializePersistedState({ networks }));
  localStorage.setItem("persist:accounts", serializePersistedState({ alerts }));

  const store = makeDesktopStore();
  const persistor = await new Promise<Persistor>(resolve => {
    const desktopPersistor = persistStore(store, undefined, () => resolve(desktopPersistor));
  });
  persistor.pause();
  await persistor.flush();

  expect(store.getState().networks).toEqual(networks);
  expect(store.getState().accounts.alerts).toEqual(alerts);
});
