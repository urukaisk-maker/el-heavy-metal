const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { once } = require("node:events");

process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:5432/test";
process.env.JWT_SECRET = "test-only-secret-that-is-at-least-32-bytes-long";

const { app } = require("../src/server");

test("music search route collapses repeated whitespace before querying the catalog", async (t) => {
  const originalFetch = globalThis.fetch;
  let providerTerm;
  globalThis.fetch = async (input) => {
    providerTerm = new URL(input).searchParams.get("term");
    return {
      ok: true,
      json: async () => ({
        results: [{
          wrapperType: "track",
          trackId: 123,
          trackName: "The Trooper",
          artistName: "Iron Maiden"
        }]
      })
    };
  };

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    globalThis.fetch = originalFetch;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  });

  const { port } = server.address();
  const response = await new Promise((resolve, reject) => {
    const request = http.get({
      hostname: "127.0.0.1",
      port,
      path: "/api/music/search?q=%20%20Iron%20%20%20Maiden%20%20"
    }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({
        statusCode: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString("utf8")
      }));
    });
    request.on("error", reject);
  });

  const payload = JSON.parse(response.body);
  assert.equal(response.statusCode, 200);
  assert.equal(providerTerm, "Iron Maiden");
  assert.equal(payload.query, "Iron Maiden");
  assert.equal(payload.results[0].title, "The Trooper");
  assert.match(response.headers["content-security-policy"], /itunes\.apple\.com/);
});
