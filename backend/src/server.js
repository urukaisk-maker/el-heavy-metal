const path = require("node:path");
const fs = require("node:fs");
const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");
const { validateLogin, validateRegistration } = require("./validation");
const { searchMusic } = require("./music");
require("dotenv").config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env or run the Docker Compose stack.");
}
if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, "utf8") < 32) {
  throw new Error("JWT_SECRET must be set to a secret of at least 32 bytes.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false,
  max: Number(process.env.PG_POOL_MAX) || (process.env.VERCEL ? 1 : 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

app.disable("x-powered-by");
if (process.env.VERCEL === "1") app.set("trust proxy", 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "data:"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      imgSrc: ["'self'", "data:", "https://mzstatic.com", "https://*.mzstatic.com"],
      mediaSrc: ["'self'", "https://itunes.apple.com", "https://*.itunes.apple.com"],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      upgradeInsecureRequests: process.env.FORCE_HTTPS === "true" ? [] : null
    }
  }
}));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "16kb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Espera unos minutos y vuelve a probar." }
});
app.use("/api/auth", authLimiter);

const musicLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Demasiadas búsquedas seguidas. Espera un momento y vuelve a probar." }
});
app.use("/api/music", musicLimiter);

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

function issueToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d", issuer: "el-heavy-metal" }
  );
}

function getBearerToken(req) {
  const authorization = req.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+([^\s]+)$/i);
  return match ? match[1] : null;
}

app.post("/api/auth/register", async (req, res) => {
  const validation = validateRegistration(req.body);
  if (validation.error) return res.status(400).json({ error: validation.error });

  try {
    const { username, email, password } = validation.value;
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email`,
      [username, email, passwordHash]
    );
    const user = result.rows[0];

    return res.status(201).json({
      message: "Cuenta creada.",
      token: issueToken(user),
      user
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Ese correo o nombre de usuario ya está registrado." });
    }
    console.error("Registration failed:", error.message);
    return res.status(500).json({ error: "No se pudo crear la cuenta. Inténtalo más tarde." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const validation = validateLogin(req.body);
  if (validation.error) return res.status(400).json({ error: validation.error });

  try {
    const { email, password } = validation.value;
    const result = await pool.query(
      "SELECT id, username, email, password_hash FROM users WHERE email = $1",
      [email]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    }

    return res.json({
      message: "Sesión iniciada.",
      token: issueToken(user),
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ error: "No se pudo iniciar sesión. Inténtalo más tarde." });
  }
});

app.get("/api/auth/me", async (req, res) => {
  const token = getBearerToken(req);
  if (!token) return res.status(401).json({ error: "Inicia sesión para continuar." });

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { issuer: "el-heavy-metal" });
    const result = await pool.query(
      "SELECT id, username, email FROM users WHERE id = $1",
      [decoded.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "No se encontró la cuenta." });
    }
    return res.json({ user: result.rows[0] });
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "La sesión ha caducado. Inicia sesión de nuevo." });
    }
    console.error("Account lookup failed:", error.message);
    return res.status(500).json({ error: "No se pudo consultar la cuenta." });
  }
});

app.get("/api/music/search", async (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim().replace(/\s+/g, " ") : "";
  if (query.length < 2 || query.length > 80) {
    return res.status(400).json({ error: "Escribe entre 2 y 80 caracteres para buscar música." });
  }

  const requestedLimit = Number(req.query.limit);
  const limit = Number.isFinite(requestedLimit) ? requestedLimit : 12;

  try {
    const results = await searchMusic(query, { limit });
    return res
      .set("Cache-Control", "public, max-age=120")
      .json({ provider: "iTunes Search API", query, count: results.length, results });
  } catch (error) {
    console.error("Music catalog request failed:", error.message);
    return res.status(502).json({ error: "El catálogo musical no responde ahora. Inténtalo de nuevo en un momento." });
  }
});

app.get(["/health", "/api/health"], async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    return res.json({ status: "ok", service: "El Heavy Metal", database: "connected" });
  } catch (error) {
    console.error("Health check failed:", error.message);
    return res.status(503).json({ status: "error", service: "El Heavy Metal" });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Ruta de API no encontrada." });
});

const frontendBuild = path.resolve(__dirname, "../../frontend/dist");
const frontendIndex = path.join(frontendBuild, "index.html");
if (fs.existsSync(frontendIndex)) {
  app.use(express.static(frontendBuild, { index: false, maxAge: "1h" }));
  app.get("*", (_req, res) => res.sendFile(frontendIndex));
} else {
  app.get("/", (_req, res) => res.json({ message: "El Heavy Metal API", status: "ok" }));
  app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada." }));
}

async function startServer() {
  await pool.query("SELECT 1");
  await initializeDatabase();

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`🎸 El Heavy Metal está disponible en el puerto ${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received; closing server.`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
  return server;
}

if (require.main === module) {
  startServer().catch(async (error) => {
    console.error("Unable to start El Heavy Metal:", error.message);
    await pool.end();
    process.exit(1);
  });
}

module.exports = { app, initializeDatabase, startServer };
