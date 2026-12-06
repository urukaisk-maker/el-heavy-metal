const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { once } = require("node:events");

process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:5432/test";
process.env.JWT_SECRET = "test-only-secret-that-is-at-least-32-bytes-long";
process.env.VERCEL = "1";

const handler = require("../../api/[...path].js");

test("Vercel catch-all forwards API routes to the Express application", async (t) => {
  const server = http.createServer((request, response) => handler(request, response));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  });

  const { port } = server.address();

  for (const path of ["/api/not-a-route", "/not-a-route"]) {
    const response = await new Promise((resolve, reject) => {
      const request = http.get({ hostname: "127.0.0.1", port, path }, (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => resolve({ statusCode: res.statusCode, body: Buffer.concat(chunks).toString("utf8") }));
      });
      request.on("error", reject);
    });

    assert.equal(response.statusCode, 404);
    assert.deepEqual(JSON.parse(response.body), { error: "Ruta de API no encontrada." });
  }
});
