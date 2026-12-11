import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true no navegador, false no servidor (útil para portais no Next.js) */
export function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
