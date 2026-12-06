import { initializePersistence } from "@umami/state";

import { store } from "./store";

export const { persistor } = initializePersistence(store, null);
