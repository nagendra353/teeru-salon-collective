import worker from "../worker-entry";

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
});
