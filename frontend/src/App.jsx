import React from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams
} from "react-router-dom";
import { allItems, featuredItems, sections } from "./data";
import BandEmblem from "./BandEmblem";

const EMPTY_FAVORITES = [];
const AuthContext = React.createContext(null);
const FavoritesContext = React.createContext(null);
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Inténtalo de nuevo más tarde.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "No se pudo completar la solicitud.");
  }
  return data;
}

function useLocalStorage(key, fallback) {
  const [value, setValue] = React.useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  });

  React.useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // La navegación sigue funcionando aunque el navegador bloquee el almacenamiento local.
    }
  }, [key, value]);

  return [value, setValue];
}

function AuthProvider({ children }) {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    const token = window.localStorage.getItem("metal_token");

    if (!token) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    apiRequest("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((data) => {
        if (active && data.user) setUser(data.user);
      })
      .catch(() => {
        window.localStorage.removeItem("metal_token");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = React.useCallback(async (email, password) => {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    window.localStorage.setItem("metal_token", data.token);
    setUser(data.user);
  }, []);

  const register = React.useCallback(async (username, email, password) => {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    });
    window.localStorage.setItem("metal_token", data.token);
    setUser(data.user);
  }, []);

  const logout = React.useCallback(() => {
    window.localStorage.removeItem("metal_token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useLocalStorage("metal_favorites", EMPTY_FAVORITES);

  const toggleFavorite = React.useCallback((id) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((itemId) => itemId !== id) : [id, ...current]
    );
  }, [setFavorites]);

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

function useAuth() {
  return React.useContext(AuthContext);
}

function useFavorites() {
  return React.useContext(FavoritesContext);
}

function Header() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { favorites } = useFavorites();

  React.useEffect(() => {
    const nav = document.querySelector(".main-nav");
    const activeLink = nav?.querySelector(".nav-link.is-active");
    if (!nav || !activeLink || typeof activeLink.scrollIntoView !== "function") return;

    const navBounds = nav.getBoundingClientRect();
    const linkBounds = activeLink.getBoundingClientRect();
    if (linkBounds.left < navBounds.left || linkBounds.right > navBounds.right) {
      activeLink.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [location.pathname]);
  const primaryLinks = [
    { to: "/explorar", label: "Explorar" },
    { to: "/musica", label: "Música" },
    { to: "/bandas", label: "Bandas" },
    { to: "/subgeneros", label: "Subgéneros" },
    { to: "/albumes", label: "Discos" },
    { to: "/metal-espanol", label: "Escena española" }
  ];

  return (
    <header className="site-header" id="top">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="El Heavy Metal, inicio">
          <span className="brand-mark" aria-hidden="true">HM</span>
          <span className="brand-copy">
            <strong>EL HEAVY METAL</strong>
            <small>HISTORIA · RIFFS · ESCENA</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Navegación principal; desliza horizontalmente en pantallas pequeñas para ver todas las secciones">
          {primaryLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="favorite-link" to="/favoritos" aria-label={`Favoritos, ${favorites.length} guardados`}>
            <span aria-hidden="true">♡</span>
            <span className="favorite-label">Guardados</span>
            {favorites.length > 0 && <span className="favorite-count">{favorites.length}</span>}
          </Link>
          {user ? (
            <div className="user-menu">
              <span className="user-greeting">Hola, {user.username}</span>
              <button className="text-button" type="button" onClick={logout}>Salir</button>
            </div>
          ) : (
            <Link className="header-login" to="/login">Entrar <span aria-hidden="true">↗</span></Link>
          )}
        </div>
      </div>
    </header>
  );
}

function SiteLayout() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousPath = React.useRef(location.pathname);

  React.useEffect(() => {
    const main = document.getElementById("contenido");
    const pageHeading = main?.querySelector("h1");
    const heading = pageHeading?.innerText?.replace(/\s+/g, " ").trim();
    if (heading) document.title = `${heading} — El Heavy Metal`;

    if (previousPath.current !== location.pathname) {
      previousPath.current = location.pathname;
      if (navigationType !== "POP") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        main?.focus({ preventScroll: true });
      }
    }
  }, [location.pathname, navigationType]);

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Header />
      <main id="contenido" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-shell">
        <div className="footer-main">
          <div className="footer-about">
            <Link className="footer-brand" to="/" aria-label="El Heavy Metal, inicio">
              <span className="brand-mark" aria-hidden="true">HM</span>
              <span>EL HEAVY METAL</span>
            </Link>
            <p>Un archivo vivo para escuchar, descubrir y seguir el rastro del metal.</p>
            <Link className="button button-primary footer-cta" to="/explorar">
              Abrir el archivo <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <nav className="footer-nav" aria-label="Secciones del archivo">
            <h2>EL ARCHIVO</h2>
            <Link to="/bandas">Bandas</Link>
            <Link to="/albumes">Discos</Link>
            <Link to="/subgeneros">Subgéneros</Link>
            <Link to="/metal-espanol">Escena española</Link>
          </nav>

          <nav className="footer-nav" aria-label="Más formas de explorar">
            <h2>SIGUE EL RIFF</h2>
            <Link to="/musica">Buscar música</Link>
            <Link to="/explorar">Todo el archivo</Link>
            <Link to="/favoritos">Tus guardados</Link>
          </nav>

          <div className="footer-signal" aria-hidden="true">
            <span className="footer-signal-orbit" />
            <span className="footer-signal-label">SEÑAL ABIERTA</span>
            <strong>666<span>HZ</span></strong>
            <span className="footer-signal-caption">RIFFS · HISTORIA · REBELDÍA</span>
          </div>
        </div>

        <div className="footer-anthem">
          <span className="footer-anthem-kicker">EL ARCHIVO SIGUE SONANDO</span>
          <p>El ruido <em>no termina aquí.</em></p>
          <a className="back-to-top" href="#top" aria-label="Volver arriba">
            Volver arriba <span aria-hidden="true">↑</span>
          </a>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} El Heavy Metal · Manuel Casimiro Carrasco · Reus, Tarragona</span>
          <nav className="footer-projects" aria-label="Otros proyectos">
            <a href="https://unique-biscochitos-31bcea.netlify.app/" target="_blank" rel="noopener noreferrer">Manuel Casimiro Carrasco</a>
            <a href="https://thriving-otter-cc1e25.netlify.app/" target="_blank" rel="noopener noreferrer">Urukais KLick</a>
            <a href="https://rad-dolphin-182dfb.netlify.app/" target="_blank" rel="noopener noreferrer">Guardianes Silenciosos</a>
          </nav>
          <span className="footer-signoff">HECHO PARA ESCUCHARSE FUERTE <span className="footer-star" aria-hidden="true">✳</span></span>
        </div>
      </div>
    </footer>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = React.useState("");
  const { favorites, toggleFavorite } = useFavorites();

  const submitSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/explorar?q=${encodeURIComponent(query)}` : "/explorar");
  };

  return (
    <>
      <section className="hero page-gutter">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" />ARCHIVO ABIERTO · VOLUMEN 01</p>
          <h1>El ruido<br />también tiene <em>historia.</em></h1>
          <p className="hero-intro">
            Bandas, discos y escenas que hicieron del heavy metal mucho más que música. Entra, explora y encuentra tu próximo riff favorito.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/explorar">Explorar el archivo <span aria-hidden="true">↗</span></Link>
            <Link className="button button-quiet" to="/subgeneros">Encuentra tu sonido <span aria-hidden="true">↓</span></Link>
          </div>
          <form className="hero-search" onSubmit={submitSearch} role="search">
            <label className="visually-hidden" htmlFor="hero-search">Buscar bandas, discos o estilos</label>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              id="hero-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Busca una banda, un disco, un estilo…"
            />
            <button type="submit" aria-label="Buscar">↗</button>
          </form>
          <div className="hero-footnote"><span className="status-dot" /> 10 secciones · sin bajar el volumen</div>
        </div>

        <div className="hero-visual">
          <img
            className="hero-anime-image"
            src="/images/cybermetal-hero.jpg"
            alt="Guitarrista de heavy metal de estética anime toca bajo una luna roja, entre rascacielos futuristas."
            fetchPriority="high"
          />
          <div className="hero-image-vignette" aria-hidden="true" />
          <div className="hero-visual-label" aria-hidden="true">FRECUENCIA · 666.0</div>
          <div className="hero-hud-pill" aria-hidden="true"><span className="hud-dot" /> SEÑAL ACTIVA · 240 BPM</div>
          <div className="hero-glass-panel" aria-hidden="true">
            <span className="hud-label">EL ARCHIVO / FUTURO 01</span>
            <strong>RUIDO<br />DEL FUTURO</strong>
            <span className="hero-serial">BANDAS · RIFFS · REBELDÍA</span>
          </div>
          <div className="hero-equalizer" aria-hidden="true">
            {Array.from({ length: 16 }, (_, index) => <i key={index} />)}
          </div>
          <div className="visual-caption" aria-hidden="true"><span>CYBER METAL · ESCENA EN EXPANSIÓN</span><span>001 / 010</span></div>
        </div>
      </section>

      <section className="ticker" aria-label="Temas del archivo">
        <div className="ticker-track">
          <span>BANDAS</span><b>✳</b><span>DISCOS</span><b>✳</b><span>RIFFS</span><b>✳</b><span>SUBGÉNEROS</span><b>✳</b><span>ESCENA</span><b>✳</b>
          <span aria-hidden="true">BANDAS</span><b aria-hidden="true">✳</b><span aria-hidden="true">DISCOS</span><b aria-hidden="true">✳</b><span aria-hidden="true">RIFFS</span><b aria-hidden="true">✳</b><span aria-hidden="true">SUBGÉNEROS</span><b aria-hidden="true">✳</b><span aria-hidden="true">ESCENA</span><b aria-hidden="true">✳</b>
        </div>
      </section>

      <section className="home-section page-gutter">
        <div className="section-heading">
          <div>
            <p className="eyebrow">UNA PRIMERA ESCUCHA</p>
            <h2>Empieza por <em>los esenciales.</em></h2>
          </div>
          <Link className="inline-link" to="/albumes">Ver todos los discos <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="catalog-grid featured-grid">
          {featuredItems.map((item, index) => (
            <CatalogCard
              key={item.id}
              item={item}
              index={index}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      </section>

      <section className="statement-band page-gutter">
        <div className="statement-copy">
          <p className="eyebrow">MUCHOS CAMINOS, UN MISMO RUIDO</p>
          <h2>¿Qué te pide<br />el <em>amplificador?</em></h2>
          <p>Encuentra un sonido que te mueva. Del riff más clásico a los territorios más extremos.</p>
          <Link className="button button-light" to="/subgeneros">Explorar subgéneros <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="genre-list">
          {sections[1].items.slice(0, 5).map((genre, index) => (
            <Link className="genre-row" to="/subgeneros" key={genre.id}>
              <span className="genre-number">0{index + 1}</span>
              <span className="genre-name">{genre.title}</span>
              <span className="genre-icon" aria-hidden="true">{genre.icon}</span>
              <span className="genre-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section page-gutter library-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">UN ARCHIVO PARA PERDERSE</p>
            <h2>Explora a tu <em>manera.</em></h2>
          </div>
          <Link className="inline-link" to="/explorar">Todo el archivo <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="section-directory">
          {sections.map((section, index) => (
            <Link className="directory-row" to={section.path} key={section.id}>
              <span className="directory-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="directory-title">{section.label}</span>
              <span className="directory-description">{section.description}</span>
              <span className="directory-count">{String(section.items.length).padStart(2, "0")}</span>
              <span className="directory-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="closing-note page-gutter">
        <span className="closing-mark" aria-hidden="true">✳</span>
        <p>La música cambia.<br /><em>El volumen queda.</em></p>
        <Link to="/favoritos" className="button button-quiet">Tu colección <span aria-hidden="true">↗</span></Link>
      </section>
    </>
  );
}

function CatalogPage({ section, mode = "section" }) {
  const { favorites, toggleFavorite } = useFavorites();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = React.useState(searchParams.get("q") || "");

  React.useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  const sourceItems = mode === "favorites"
    ? allItems.filter((item) => favorites.includes(item.id))
    : mode === "all"
      ? allItems
      : section.items;
  const normalizedQuery = query.trim().toLocaleLowerCase("es");
  const visibleItems = sourceItems.filter((item) =>
    [item.title, item.meta, item.category, item.description]
      .join(" ")
      .toLocaleLowerCase("es")
      .includes(normalizedQuery)
  );

  const page = mode === "favorites"
    ? {
        label: "TU COLECCIÓN",
        title: "Lo que te hace vibrar.",
        description: "Guarda bandas, discos y canciones con el corazón. Esta colección se queda en este navegador.",
        countLabel: "guardados"
      }
    : mode === "all"
      ? {
          label: "EL ARCHIVO",
          title: "Todo el universo del metal.",
          description: "Una biblioteca abierta para explorar bandas, discos, canciones y escenas a tu propio ritmo.",
          countLabel: "entradas"
        }
      : {
          label: section.eyebrow,
          title: section.title,
          description: section.description,
          countLabel: "entradas"
        };

  const updateQuery = (value) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set("q", value.trim());
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="catalog-page page-gutter">
      <div className="catalog-intro">
        <p className="eyebrow"><span className="eyebrow-line" />{page.label}</p>
        <h1>{page.title}</h1>
        <p className="catalog-lede">{page.description}</p>
        <div className="catalog-count"><span>{String(sourceItems.length).padStart(2, "0")}</span> {page.countLabel}</div>
      </div>

      <div className="catalog-toolbar">
        <label className="catalog-search">
          <span aria-hidden="true">⌕</span>
          <span className="visually-hidden">Filtrar el catálogo</span>
          <input
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder="Filtrar por nombre, estilo o lugar…"
          />
          {query && <button type="button" onClick={() => updateQuery("")} aria-label="Borrar búsqueda">×</button>}
        </label>
        <span className="result-count" role="status" aria-atomic="true">{visibleItems.length} {visibleItems.length === 1 ? "resultado" : "resultados"}</span>
      </div>

      {visibleItems.length > 0 ? (
        <div className="catalog-grid">
          {visibleItems.map((item, index) => (
            <CatalogCard
              key={item.id}
              item={item}
              index={index}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span aria-hidden="true">{mode === "favorites" && !query ? "♡" : "⌕"}</span>
          <h2>{mode === "favorites" && !query ? "Todavía no hay favoritos." : "No encontramos ese riff."}</h2>
          <p>{mode === "favorites" && !query ? "Guarda cualquier tarjeta con el corazón y aparecerá aquí." : "Prueba con otro nombre o borra el filtro."}</p>
          {mode === "favorites" && !query && <Link className="button button-primary" to="/explorar">Explorar el archivo <span aria-hidden="true">↗</span></Link>}
          {query && <button className="button button-quiet" type="button" onClick={() => updateQuery("")}>Borrar búsqueda</button>}
        </div>
      )}
    </div>
  );
}

const QUICK_MUSIC_SEARCHES = ["Iron Maiden", "Metallica", "Black Sabbath", "Mägo de Oz"];

function MusicPage() {
  const [query, setQuery] = React.useState("");
  const [tracks, setTracks] = React.useState([]);
  const [status, setStatus] = React.useState("idle");
  const [error, setError] = React.useState("");
  const requestRef = React.useRef(null);

  React.useEffect(() => () => requestRef.current?.abort(), []);

  const searchTracks = async (searchTerm) => {
    const term = searchTerm.trim();
    setQuery(term);
    if (term.length < 2) {
      setError("Escribe al menos dos caracteres para buscar.");
      setStatus("error");
      setTracks([]);
      return;
    }

    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setStatus("loading");
    setError("");

    try {
      const response = await fetch(`/api/music/search?q=${encodeURIComponent(term)}&limit=18`, {
        signal: controller.signal,
        headers: { Accept: "application/json" }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No pudimos consultar el catálogo musical.");
      setTracks(Array.isArray(data.results) ? data.results : []);
      setStatus("ready");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
      setError(requestError.message || "No se pudo conectar con el catálogo musical.");
      setStatus("error");
      setTracks([]);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    searchTracks(query);
  };

  return (
    <section className="music-page page-gutter">
      <div className="music-intro">
        <div className="music-intro-copy">
          <p className="eyebrow"><span className="eyebrow-line" />SEÑAL MUSICAL · API EN VIVO</p>
          <h1>Busca el <em>próximo riff.</em></h1>
          <p>Consulta canciones reales, escucha una muestra de 30 segundos y salta a la ficha oficial. Sin claves ni cuentas de streaming.</p>
          <form className="music-search-form" onSubmit={handleSubmit} role="search">
            <label className="visually-hidden" htmlFor="music-search">Buscar canción, banda o álbum</label>
            <span aria-hidden="true">⌕</span>
            <input
              id="music-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Metallica, una canción o un disco…"
              minLength="2"
              maxLength="80"
              required
            />
            <button className="button button-primary" type="submit" disabled={status === "loading"}>
              {status === "loading" ? "Buscando…" : "Buscar"}<span aria-hidden="true">↗</span>
            </button>
          </form>
          <div className="music-quick-searches" role="group" aria-label="Búsquedas sugeridas">
            <span>PRUEBA</span>
            {QUICK_MUSIC_SEARCHES.map((name) => (
              <button key={name} type="button" onClick={() => searchTracks(name)} disabled={status === "loading"}>{name}</button>
            ))}
          </div>
        </div>
        <div className="music-signal-card" aria-hidden="true">
          <div className="signal-orbit signal-orbit-a" />
          <div className="signal-orbit signal-orbit-b" />
          <span className="signal-topline">EL HEAVY METAL / MUSIC API</span>
          <span className="signal-glyph">♫</span>
          <div className="signal-bottomline"><span className="signal-dot" /> STREAM READY <span>ES-01</span></div>
        </div>
      </div>

      <div className="music-api-note">
        <span className="api-status"><span className={`status-dot${status === "error" ? " is-error" : ""}`} /> {status === "loading" ? "CONSULTANDO" : status === "ready" ? "CONECTADO" : status === "error" ? "SIN RESPUESTA" : "API LISTA"}</span>
        <p>Resultados del iTunes Search API. Las muestras y enlaces de escucha pertenecen a Apple; el catálogo completo se abre allí.</p>
      </div>

      {status === "loading" && (
        <div className="music-state" role="status"><span className="loading-equalizer" aria-hidden="true">▂ ▅ ▇ ▄ ▆</span> Buscando frecuencias…</div>
      )}
      {status === "error" && <div className="music-state music-error" role="alert">{error}</div>}
      {status === "ready" && tracks.length === 0 && (
        <div className="music-state">No encontramos resultados para «{query}». Prueba con otra banda o canción.</div>
      )}
      {status === "ready" && tracks.length > 0 && (
        <div className="music-results-wrap">
          <div className="music-results-heading">
            <div><p className="eyebrow">FRECUENCIAS DETECTADAS</p><h2>{tracks.length} resultados <em>para “{query}”</em></h2></div>
            <span className="music-provider">FUENTE · ITUNES SEARCH API</span>
          </div>
          <div className="music-results-grid">
            {tracks.map((track, index) => <MusicTrackCard key={track.id} track={track} index={index} />)}
          </div>
        </div>
      )}

      {status === "idle" && (
        <div className="music-idle-state">
          <span className="music-idle-mark" aria-hidden="true">♫</span>
          <h2>Elige una banda.<br /><em>Que empiece el ruido.</em></h2>
          <p>Busca arriba o toca una de las frecuencias sugeridas.</p>
        </div>
      )}
      <p className="music-legal-note">Las vistas previas, carátulas y enlaces se sirven desde Apple. El sitio no aloja ni redistribuye canciones completas.</p>
    </section>
  );
}

function MusicTrackCard({ track, index }) {
  return (
    <article className="music-track-card">
      <div className="music-track-cover">
        {track.artworkUrl ? (
          <img src={track.artworkUrl} alt={`Portada de ${track.album}`} loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <div className="music-cover-placeholder" aria-hidden="true">HM</div>
        )}
        <span className="music-cover-index">SIGNAL / {String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="music-track-info">
        <div className="music-track-kicker"><span>{track.genre || "METAL"}</span><span>{track.year || "AÑO N/D"}</span></div>
        <h2>{track.title}</h2>
        <p className="music-track-artist">{track.artist}</p>
        <p className="music-track-album">{track.album}</p>
        {track.previewUrl ? (
          <audio className="music-audio" controls preload="none" src={track.previewUrl} aria-label={`Vista previa de ${track.title} de ${track.artist}`} />
        ) : (
          <p className="music-no-preview">VISTA PREVIA NO DISPONIBLE</p>
        )}
        {track.trackUrl && (
          <a className="music-track-link" href={track.trackUrl} target="_blank" rel="noopener noreferrer">
            Abrir ficha oficial <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}

function CatalogCard({ item, index, isFavorite, onToggleFavorite }) {
  return (
    <article className="catalog-card">
      <div className={`card-art theme-${item.accent || "ember"}`} aria-hidden="true">
        <span className="card-art-kicker">{item.emblem ? "INSIGNIA" : "EL ARCHIVO"} · {String(index + 1).padStart(2, "0")}</span>
        {item.emblem ? <BandEmblem band={item} /> : <span className="card-art-symbol">{item.icon}</span>}
        <span className="card-art-type">{item.category}</span>
        <span className="card-art-ring" />
      </div>
      <div className="card-body">
        <div className="card-meta-row">
          <span className="card-meta">{item.meta}</span>
          <button
            className={`heart-button${isFavorite ? " is-saved" : ""}`}
            type="button"
            aria-label={isFavorite ? `Quitar ${item.title} de guardados` : `Guardar ${item.title}`}
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(item.id)}
          >
            {isFavorite ? "♥" : "♡"}
          </button>
        </div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </article>
  );
}

function AuthPage({ mode }) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === "register";
  const [username, setUsername] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) await register(username, email, password);
      else await login(email, password);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-wrap page-gutter">
      <div className="auth-art">
        <img className="auth-art-image" src="/images/cybermetal-hero.jpg" alt="" aria-hidden="true" />
        <div className="auth-art-shade" aria-hidden="true" />
        <span className="eyebrow">EL ARCHIVO ES TUYO</span>
        <span className="auth-art-mark" aria-hidden="true">✳</span>
        <p>Guarda tus<br /><em>hallazgos.</em></p>
        <span className="auth-art-note">BANDAS · DISCOS · RIFFS</span>
      </div>
      <div className="auth-panel">
        <Link to="/" className="back-link">← Volver al archivo</Link>
        <p className="eyebrow">{isRegister ? "NUEVA CUENTA" : "QUÉ BUENO VERTE"}</p>
        <h1>{isRegister ? "Únete al ruido." : "Vuelve a entrar."}</h1>
        <p className="auth-description">
          {isRegister ? "Crea una cuenta para iniciar sesión y seguir explorando." : "Inicia sesión para volver a tu cuenta."}
        </p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="auth-form" onSubmit={submit}>
          {isRegister && (
            <label>
              <span>Nombre de usuario</span>
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                minLength="2"
                maxLength="50"
                required
              />
            </label>
          )}
          <label>
            <span>Correo electrónico</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength="255"
              required
            />
          </label>
          <label>
            <span>Contraseña</span>
            <input
              type="password"
              name="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={isRegister ? "8" : undefined}
              maxLength="72"
              required
            />
            {isRegister && <small>Al menos 8 caracteres.</small>}
          </label>
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Un momento…" : isRegister ? "Crear cuenta" : "Entrar"}
            {!submitting && <span aria-hidden="true">↗</span>}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "¿Ya tienes cuenta?" : "¿Todavía no tienes cuenta?"}{" "}
          <Link to={isRegister ? "/login" : "/registro"}>{isRegister ? "Inicia sesión" : "Regístrate"}</Link>
        </p>
        <p className="auth-footnote">Puedes explorar todo el archivo sin iniciar sesión.</p>
      </div>
    </section>
  );
}

function NotFound() {
  return (
    <section className="not-found page-gutter">
      <p className="eyebrow">404 · PISTA PERDIDA</p>
      <h1>Este riff<br /><em>no está aquí.</em></h1>
      <p>La página que buscas no existe o ha cambiado de sitio.</p>
      <Link className="button button-primary" to="/">Volver al inicio <span aria-hidden="true">↗</span></Link>
    </section>
  );
}

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <div className="app-loading" role="status" aria-label="Cargando"><span>HM</span></div>;
  }

  return (
    <FavoritesProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/musica" element={<MusicPage />} />
          <Route path="/explorar" element={<CatalogPage mode="all" />} />
          <Route path="/favoritos" element={<CatalogPage mode="favorites" />} />
          {sections.map((section) => (
            <Route key={section.id} path={section.path} element={<CatalogPage section={section} />} />
          ))}
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/registro" element={<AuthPage mode="register" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </FavoritesProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
