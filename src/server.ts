import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";
import { expireRequestedBookings } from "./lib/booking-cron";

type RuntimeOptions = {
  context?: {
    cloudflare?: { env?: TeeruWorkerEnv };
    env?: TeeruWorkerEnv;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

function getRuntimeEnv(options: RuntimeOptions): TeeruWorkerEnv {
  return options.context?.cloudflare?.env ?? options.context?.env ?? {};
}

export default createServerEntry({
  async fetch(request: Request, options: RuntimeOptions) {
    const env = getRuntimeEnv(options);
    if (request.url.includes("/api/teeru/")) {
      const response = await handleTeeruApi(request, env);
      if (response) return response;
    }
    return handler.fetch(request, {
      ...options,
      context: {
        ...options.context,
        cloudflare: { env },
        env,
      },
    });
  },
});

export async function scheduled(
  _controller: ScheduledController,
  env: TeeruWorkerEnv,
  _ctx: ExecutionContext,
) {
  await expireRequestedBookings(env.TEERU_DB as any, 2);
}
