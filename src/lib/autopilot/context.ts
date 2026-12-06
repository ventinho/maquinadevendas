import { AsyncLocalStorage } from "node:async_hooks";

// Marks API calls made by the 24/7 scheduler so recordRun tags their AgentRun rows "auto" (counted against the daily budget).
const store = new AsyncLocalStorage<"auto">();

export const runAuto = <T>(fn: () => Promise<T>): Promise<T> => store.run("auto", fn);
export const currentTrigger = (): "auto" | "manual" => store.getStore() ?? "manual";
