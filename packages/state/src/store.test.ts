import { VERSION } from "./migrations";
import { initializePersistence, makeStore } from "./store";

describe("initializePersistence", () => {
  it("rehydrates desktop state without a session key", async () => {
    const store = makeStore();
    const { accounts, networks } = store.getState();
    const network = { ...networks.current, name: "Test network" };
    const alerts = { ...accounts.alerts, isExtensionsWarningShown: true };
    const metadata = JSON.stringify({ version: VERSION, rehydrated: true });
    localStorage.setItem(
      "persist:root",
      JSON.stringify({
        networks: JSON.stringify({ ...networks, current: network }),
        _persist: metadata,
      })
    );
    localStorage.setItem(
      "persist:accounts",
      JSON.stringify({ alerts: JSON.stringify(alerts), _persist: metadata })
    );

    const { persistor } = initializePersistence(store, null);
    await new Promise<void>(resolve => {
      const unsubscribe = persistor.subscribe(() => {
        if (persistor.getState().bootstrapped) {
          unsubscribe();
          resolve();
        }
      });
    });

    expect(store.getState().networks.current).toEqual(network);
    expect(store.getState().accounts.alerts).toEqual(alerts);
    persistor.pause();
    await persistor.purge();
  });
});
