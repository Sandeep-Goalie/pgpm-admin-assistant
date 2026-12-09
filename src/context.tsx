import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { config, students, announcements } from "./lib/data";
import type { Query, LeaveRequest } from "./types";
const defaults = {
  studentId: students[0].id,
  helper: config.chatHelperEnabledByDefault,
  alerts: true,
  explained: false,
  theme: "light",
  textSize: "normal",
  pilot: false,
  read: announcements.filter((a) => a.read).map((a) => a.id),
  queries: [] as Query[],
  leaves: [] as LeaveRequest[],
};
export type AppState = typeof defaults;
function initial(): AppState {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem("pgpm-demo") || "{}"),
    };
  } catch {
    return defaults;
  }
}
const Context = createContext<{
  state: AppState;
  set: (value: Partial<AppState>) => void;
  reset: () => void;
}>({ state: defaults, set: () => {}, reset: () => {} });
export function Provider({ children }: { children: ReactNode }) {
  const [state, update] = useState(initial);
  useEffect(() => {
    localStorage.setItem("pgpm-demo", JSON.stringify(state));
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.style.fontSize =
      state.textSize === "large" ? "20px" : "16px";
  }, [state]);
  return (
    <Context.Provider
      value={{
        state,
        set: (v) => update((s) => ({ ...s, ...v })),
        reset: () => {
          localStorage.removeItem("pgpm-demo");
          localStorage.removeItem("pgpm-pilot");
          update({ ...defaults });
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useApp = () => useContext(Context);
