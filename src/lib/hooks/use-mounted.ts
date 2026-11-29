import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * True once running in the browser, false during SSR and hydration. Built on
 * useSyncExternalStore so it avoids the setState-in-effect pattern.
 */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
