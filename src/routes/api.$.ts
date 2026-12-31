import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: () => new Response(JSON.stringify({ error: "API route not found." }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      }),
      POST: () => new Response(JSON.stringify({ error: "API route not found." }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      }),
      PUT: () => new Response(JSON.stringify({ error: "API route not found." }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      }),
      PATCH: () => new Response(JSON.stringify({ error: "API route not found." }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      }),
    },
  },
});

