import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/** False in the server's HTML, which doesn't know the visitor's mode yet. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
