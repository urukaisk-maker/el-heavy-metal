const SEARCH_URL = "https://itunes.apple.com/search";
const PREVIEW_DOMAIN = "itunes.apple.com";
const STORE_DOMAIN = "music.apple.com";
const ARTWORK_DOMAIN = "mzstatic.com";
const SEARCH_CACHE_TTL_MS = 2 * 60 * 1000;
const SEARCH_CACHE_MAX_ENTRIES = 100;
const searchCache = new Map();

function cloneResults(results) {
  return results.map((track) => ({ ...track }));
}

function safeHttpsUrl(value, allowedDomain) {
  if (typeof value !== "string" || value.length > 2048) return null;

  try {
    const url = new URL(value);
    const hostMatches = url.hostname === allowedDomain || url.hostname.endsWith(`.${allowedDomain}`);
    if (url.protocol !== "https:" || !hostMatches) return null;
    return url.href;
  } catch {
    return null;
  }
}

function normalizeArtwork(value) {
  const safeUrl = safeHttpsUrl(value, ARTWORK_DOMAIN);
  return safeUrl ? safeUrl.replace(/\/\d+x\d+bb\./i, "/600x600bb.") : null;
}

function normalizeTrack(track) {
  if (
    !track ||
    track.wrapperType !== "track" ||
    !Number.isSafeInteger(track.trackId) ||
    typeof track.trackName !== "string" ||
    typeof track.artistName !== "string"
  ) {
    return null;
  }

  const releasedYear = typeof track.releaseDate === "string"
    ? track.releaseDate.match(/^(\d{4})/)?.[1] || null
    : null;

  return {
    id: String(track.trackId),
    title: track.trackName.trim().slice(0, 180),
    artist: track.artistName.trim().slice(0, 120),
    album: typeof track.collectionName === "string" ? track.collectionName.trim().slice(0, 180) : "Sencillo",
    genre: typeof track.primaryGenreName === "string" ? track.primaryGenreName.trim().slice(0, 80) : "Metal",
    year: releasedYear,
    durationMs: Number.isFinite(track.trackTimeMillis) ? Math.max(0, Math.min(track.trackTimeMillis, 86_400_000)) : null,
    artworkUrl: normalizeArtwork(track.artworkUrl100),
    previewUrl: safeHttpsUrl(track.previewUrl, PREVIEW_DOMAIN),
    trackUrl: safeHttpsUrl(track.trackViewUrl, STORE_DOMAIN)
  };
}

async function searchMusic(query, { limit = 12, fetchImpl = globalThis.fetch, cache = true } = {}) {
  const term = typeof query === "string" ? query.trim().replace(/\s+/g, " ") : "";
  if (term.length < 2 || term.length > 80) {
    throw new TypeError("La búsqueda debe tener entre 2 y 80 caracteres.");
  }
  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch no está disponible en este servidor.");
  }

  const resultLimit = Number.isFinite(Number(limit))
    ? Math.max(1, Math.min(25, Math.floor(Number(limit))))
    : 12;
  const cacheKey = `${term.toLocaleLowerCase("es")}|${resultLimit}`;
  const cached = cache ? searchCache.get(cacheKey) : null;
  if (cached && cached.expiresAt > Date.now()) {
    searchCache.delete(cacheKey);
    searchCache.set(cacheKey, cached);
    return cloneResults(cached.results);
  }
  if (cached) searchCache.delete(cacheKey);

  const url = new URL(SEARCH_URL);
  url.searchParams.set("term", term);
  url.searchParams.set("media", "music");
  url.searchParams.set("entity", "song");
  url.searchParams.set("country", "ES");
  url.searchParams.set("limit", String(resultLimit));

  const response = await fetchImpl(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "ElHeavyMetal/1.2 (music discovery)"
    },
    signal: AbortSignal.timeout(8_000)
  });
  if (!response.ok) {
    throw new Error(`El catálogo musical respondió con HTTP ${response.status}.`);
  }

  const payload = await response.json();
  if (!Array.isArray(payload?.results)) {
    throw new Error("El catálogo musical devolvió una respuesta no válida.");
  }

  const results = payload.results.map(normalizeTrack).filter(Boolean).slice(0, resultLimit);
  if (cache) {
    searchCache.set(cacheKey, { results, expiresAt: Date.now() + SEARCH_CACHE_TTL_MS });
    while (searchCache.size > SEARCH_CACHE_MAX_ENTRIES) {
      searchCache.delete(searchCache.keys().next().value);
    }
  }
  return cloneResults(results);
}

module.exports = { normalizeTrack, safeHttpsUrl, searchMusic };
