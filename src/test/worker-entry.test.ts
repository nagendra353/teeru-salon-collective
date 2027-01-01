import worker from "../worker-entry";
import type { D1Database } from "../lib/teeru-api.server";

describe("worker environment endpoints", () => {
  const db = {
    prepare: (sql: string) => ({
      first: async () => {
        expect(sql).toBe("SELECT 1");
        return { 1: 1 };
      },
    }),
  } as unknown as D1Database;

  const env = {
    BUILD_ID: "build-test",
    RUN_TOKEN: "token-test",
    TEERU_DB: db,
    ASSETS: { fetch: async () => new Response("asset") },
  } as unknown as Parameters<typeof worker.fetch>[1];

  it("returns build and run identity from health without using a binding", async () => {
    const response = await worker.fetch(new Request("http://127.0.0.1/health"), env);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, build: "build-test", token: "token-test" });
  });

  it("checks the database on ready", async () => {
    const response = await worker.fetch(new Request("http://127.0.0.1/ready"), env);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("routes nearby requests through the Worker API and returns JSON", async () => {
    const nearbyDb = {
      prepare: (sql: string) => ({
        bind: (..._values: unknown[]) => ({
          first: async () => null,
          all: async () => ({ results: [] }),
          run: async () => ({ changes: 0 }),
        }),
        first: async () => null,
        all: async () => sql.includes("FROM businesses") ? { results: [] } : { results: [] },
        run: async () => ({ changes: 0 }),
      }),
      batch: async () => [],
    } as unknown as D1Database;
    const nearbyEnv = { ...env, TEERU_DB: nearbyDb };
    const response = await worker.fetch(
      new Request("http://127.0.0.1/api/teeru/salons/nearby?lat=17.4359&lng=78.3915&radiusKm=5"),
      nearbyEnv,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toMatchObject({ salons: [], radiusKm: 5 });
  });
});

