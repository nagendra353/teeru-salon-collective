import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { env as cloudflareEnv } from "cloudflare:workers";
import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";
import { expireRequestedBookings } from "./lib/booking-cron";

type RuntimeOptions = {
  context?: {
    cloudflare?: { env?: TeeruWorkerEnv; context?: { env?: TeeruWorkerEnv } };
    env?: TeeruWorkerEnv;
    [key: string]: unknown;
  };
  cloudflare?: { env?: TeeruWorkerEnv; context?: { env?: TeeruWorkerEnv } };
  env?: TeeruWorkerEnv;
  runtime?: { env?: TeeruWorkerEnv; cloudflare?: { env?: TeeruWorkerEnv } };
  requestContext?: { env?: TeeruWorkerEnv; cloudflare?: { env?: TeeruWorkerEnv } };
  [key: string]: unknown;
};

function getRuntimeEnv(options: RuntimeOptions): TeeruWorkerEnv {
  return (
    options.context?.cloudflare?.env ??
    options.context?.cloudflare?.context?.env ??
    options.context?.env ??
    options.cloudflare?.env ??
    options.cloudflare?.context?.env ??
    options.env ??
    options.runtime?.env ??
    options.runtime?.cloudflare?.env ??
    options.requestContext?.env ??
    options.requestContext?.cloudflare?.env ??
    (cloudflareEnv as unknown as TeeruWorkerEnv) ??
    (globalThis as { __CLOUDFLARE_ENV__?: TeeruWorkerEnv }).__CLOUDFLARE_ENV__ ??
    {}
  );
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
        cloudflare: { ...options.context?.cloudflare, env },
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
