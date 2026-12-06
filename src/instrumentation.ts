// Next.js runs register() once when the server starts: it launches the 24/7 agents (see src/lib/autopilot).
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { startScheduler } = await import("./lib/autopilot/scheduler");
  startScheduler();
}
