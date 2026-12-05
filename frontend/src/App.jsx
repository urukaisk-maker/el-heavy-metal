import React from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useSearchParams
} from "react-router-dom";
import { allItems, featuredItems, sections } from "./data";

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
  const { user, logout } = useAuth();
  const { favorites } = useFavorites();
  const primaryLinks = [
    { to: "/explorar", label: "Explorar" },
    { to: "/bandas", label: "Bandas" },
    { to: "/subgeneros", label: "Subgéneros" },
    { to: "/albumes", label: "Discos" },
    { to: "/metal-espanol", label: "Escena española" }
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="El Heavy Metal, inicio">
          <span className="brand-mark" aria-hidden="true">HM</span>
          <span className="brand-copy">
            <strong>EL HEAVY METAL</strong>
            <small>HISTORIA · RIFFS · ESCENA</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Navegación principal">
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
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Header />
      <main id="contenido">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <Link className="footer-brand" to="/">
          <span className="brand-mark" aria-hidden="true">HM</span>
          <span>EL HEAVY METAL</span>
        </Link>
        <p>Una guía para escuchar, descubrir y vivir la música pesada.</p>
        <Link className="back-to-top" to="/" aria-label="Volver al inicio">↑</Link>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} El Heavy Metal · Manuel Casimiro Carrasco · Reus, Tarragona</span>
        <div className="footer-projects" aria-label="Otros proyectos">
          <a href="https://unique-biscochitos-31bcea.netlify.app/" target="_blank" rel="noopener noreferrer">Manuel Casimiro Carrasco</a>
          <a href="https://thriving-otter-cc1e25.netlify.app/" target="_blank" rel="noopener noreferrer">Urukais KLick</a>
          <a href="https://rad-dolphin-182dfb.netlify.app/" target="_blank" rel="noopener noreferrer">Guardianes Silenciosos</a>
        </div>
        <span>HECHO PARA ESCUCHARSE FUERTE <span className="footer-star" aria-hidden="true">✳</span></span>
      </div>
    </footer>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = React.useState("");
  const { favorites, toggleFavorite } = useFavorites();
  const quickSections = sections.slice(0, 5);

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

        <div className="hero-visual" role="img" aria-label="Ilustración decorativa de una portada de metal y un disco de vinilo">
          <div className="hero-visual-label">PARA ESCUCHAR DE PRINCIPIO A FIN</div>
          <div className="vinyl-record"><span className="vinyl-label">HM<br /><small>33⅓ RPM</small></span></div>
          <div className="hero-sleeve">
            <span className="sleeve-top">EL ARCHIVO · 01</span>
            <span className="sleeve-symbol" aria-hidden="true">✳</span>
            <span className="sleeve-title">HEAVY<br />METAL</span>
            <span className="sleeve-bottom">RIFFS QUE CAMBIARON TODO</span>
          </div>
          <span className="hero-sticker">SUBE<br />EL<br />VOLUMEN</span>
          <span className="hero-orbit orbit-one" />
          <span className="hero-orbit orbit-two" />
          <div className="visual-caption"><span>SONIDO · MEMORIA · COMUNIDAD</span><span>001 / 010</span></div>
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
        <span className="result-count">{visibleItems.length} {visibleItems.length === 1 ? "resultado" : "resultados"}</span>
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

function CatalogCard({ item, index, isFavorite, onToggleFavorite }) {
  return (
    <article className="catalog-card">
      <div className={`card-art theme-${item.accent || "ember"}`} aria-hidden="true">
        <span className="card-art-kicker">EL ARCHIVO · {String(index + 1).padStart(2, "0")}</span>
        <span className="card-art-symbol">{item.icon}</span>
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
