const { app, initializeDatabase } = require("../backend/src/server");

let databaseReady;

function ensureDatabase() {
  if (!databaseReady) {
    databaseReady = initializeDatabase().catch((error) => {
      databaseReady = undefined;
      throw error;
    });
  }
  return databaseReady;
}

function needsDatabase(pathname) {
  return pathname.startsWith("/api/auth/") || pathname === "/api/health";
}

module.exports = async function handler(req, res) {
  const incomingUrl = req.url || "/";
  const queryIndex = incomingUrl.indexOf("?");
  const incomingPath = queryIndex === -1 ? incomingUrl : incomingUrl.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : incomingUrl.slice(queryIndex);
  const pathname = incomingPath === "/api" || incomingPath.startsWith("/api/")
    ? incomingPath
    : `/api${incomingPath.startsWith("/") ? incomingPath : `/${incomingPath}`}`;
  req.url = `${pathname}${query}`;

  if (needsDatabase(pathname)) {
    try {
      await ensureDatabase();
    } catch (error) {
      console.error("Serverless database initialization failed:", error.message);
      res.statusCode = 503;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "La base de datos no está disponible. Inténtalo de nuevo más tarde." }));
      return;
    }
  }

  return app(req, res);
};
