const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeTrack, searchMusic } = require("../src/music");

const appleTrack = {
  wrapperType: "track",
  kind: "song",
  trackId: 123456,
  trackName: "The Trooper",
  artistName: "Iron Maiden",
  collectionName: "Piece of Mind",
  primaryGenreName: "Metal",
  releaseDate: "1983-05-20T07:00:00Z",
  trackTimeMillis: 245000,
  artworkUrl100: "https://is1-ssl.mzstatic.com/image/thumb/Music/100x100bb.jpg",
  previewUrl: "https://audio-ssl.itunes.apple.com/preview.m4a",
  trackViewUrl: "https://music.apple.com/es/album/the-trooper/123"
};

test("normalizes an iTunes song result into the public music model", () => {
  assert.deepEqual(normalizeTrack(appleTrack), {
    id: "123456",
    title: "The Trooper",
    artist: "Iron Maiden",
    album: "Piece of Mind",
    genre: "Metal",
    year: "1983",
    durationMs: 245000,
    artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music/600x600bb.jpg",
    previewUrl: "https://audio-ssl.itunes.apple.com/preview.m4a",
    trackUrl: "https://music.apple.com/es/album/the-trooper/123"
  });
});

test("drops malformed records and rejects non-HTTPS or unrelated media URLs", () => {
  assert.equal(normalizeTrack({ ...appleTrack, trackId: "123" }), null);
  const track = normalizeTrack({
    ...appleTrack,
    previewUrl: "http://audio-ssl.itunes.apple.com/preview.m4a",
    artworkUrl100: "https://attacker.example/image.jpg",
    trackViewUrl: "javascript:alert(1)"
  });
  assert.equal(track.previewUrl, null);
  assert.equal(track.artworkUrl, null);
  assert.equal(track.trackUrl, null);
});

test("searches the Spain music catalog with encoded query and bounded results", async () => {
  let requestedUrl;
  const results = await searchMusic("  Iron   Maiden  ", {
    limit: 99,
    fetchImpl: async (url) => {
      requestedUrl = new URL(url);
      return { ok: true, json: async () => ({ results: [appleTrack] }) };
    }
  });

  assert.equal(requestedUrl.origin + requestedUrl.pathname, "https://itunes.apple.com/search");
  assert.equal(requestedUrl.searchParams.get("term"), "Iron Maiden");
  assert.equal(requestedUrl.searchParams.get("country"), "ES");
  assert.equal(requestedUrl.searchParams.get("limit"), "25");
  assert.equal(results.length, 1);
  assert.equal(results[0].artist, "Iron Maiden");
});

test("reuses a short-lived cache for equivalent queries without sharing mutable objects", async () => {
  const term = `cache-test-${process.pid}-${Date.now()}`;
  let providerCalls = 0;
  const fetchImpl = async () => {
    providerCalls += 1;
    return { ok: true, json: async () => ({ results: [appleTrack] }) };
  };

  const first = await searchMusic(term, { limit: 3, fetchImpl });
  first[0].title = "Mutated by caller";
  const second = await searchMusic(` ${term.toUpperCase()} `, {
    limit: 3,
    fetchImpl: async () => { throw new Error("cached search should not call the provider"); }
  });

  assert.equal(providerCalls, 1);
  assert.equal(second[0].title, "The Trooper");
});

test("rejects too-short search queries before calling the provider", async () => {
  await assert.rejects(() => searchMusic("x", { fetchImpl: async () => { throw new Error("should not run"); } }), /2 y 80/);
});
