import { useSyncExternalStore } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import type { AppDispatch, AppStore, RootState } from "./makeStore";
import { selectSessionStatus, selectSessionUser, type SessionState } from "./slices/session";

// Typed versions of the react-redux hooks. Use these, never the untyped ones.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();

const subscribeNever = () => () => {};

/** False on the server and while React hydrates its HTML; true from then on. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

const SERVER_SESSION: SessionState & { signedIn: boolean } = {
  status: "unknown",
  user: null,
  signedIn: false,
};

/**
 * The session, for anything that renders from it. Use this, not the session
 * selectors, in components.
 *
 * The server never knows the session, so its HTML always shows "unknown". The
 * auth client can report a session before every part of the page has
 * hydrated; rendering it then would make the client's markup differ from the
 * server's (a hydration error). Until hydration finishes this returns what
 * the server rendered, then the real session.
 */
export function useSession(): SessionState & { signedIn: boolean } {
  const hydrated = useHydrated();
  const status = useAppSelector(selectSessionStatus);
  const user = useAppSelector(selectSessionUser);
  if (!hydrated) return SERVER_SESSION;
  return { status, user, signedIn: status === "signedIn" };
}
