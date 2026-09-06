import React from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";

const API = "http://localhost:5000";

// ============ AUTH ============
const AuthContext = React.createContext(null);
function AuthProvider({ children }) {
    const [user, setUser] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    React.useEffect(() => {
        const token = localStorage.getItem("metal_token");
        if (token) {
            fetch(API + "/api/auth/me", { headers: { Authorization: "Bearer " + token } })
                .then(r => r.json()).then(d => { if (d.user) setUser(d.user); }).catch(() => {}).finally(() => setLoading(false));
        } else { setLoading(false); }
    }, []);
    const login = async (email, password) => {
        const res = await fetch(API + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
        const data = await res.json();
        if (data.token) { localStorage.setItem("metal_token", data.token); setUser(data.user); return { success: true }; }
        return { success: false, error: data.error || "Error" };
    };
    const register = async (username, email, password) => {
        const res = await fetch(API + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, email, password }) });
        const data = await res.json();
        if (data.token) { localStorage.setItem("metal_token", data.token); setUser(data.user); return { success: true }; }
        return { success: false, error: data.error || "Error" };
    };
    const logout = () => { localStorage.removeItem("metal_token"); setUser(null); };
    return <AuthContext.Provider value={{ user, login, register, logout, loading }}>{children}</AuthContext.Provider>;
}
function useAuth() { return React.useContext(AuthContext); }

function useLocalStorage(key, initial) {
    const [value, setValue] = React.useState(() => {
        try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : initial; }
        catch { return initial; }
    });
    React.useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
    return [value, setValue];
}

// ============ LOGIN ============
function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [error, setError] = React.useState("");
    const submit = async (e) => { e.preventDefault(); const r = await login(email, password); if (r.success) navigate("/"); else setError(r.error); };
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "linear-gradient(135deg, #1a0000, #4a0000, #1a0000)", padding: "20px" }}>
            <div style={{ background: "#1a1a1a", padding: "40px", borderRadius: "20px", maxWidth: "380px", width: "100%", border: "2px solid #ff0000", boxShadow: "0 0 30px rgba(255,0,0,0.3)" }}>
                <div style={{ textAlign: "center", marginBottom: "25px" }}>
                    <div style={{ fontSize: "60px" }}>🎸</div>
                    <h1 style={{ color: "#ff0000", fontSize: "28px", fontFamily: "Metal Mania, Arial" }}>EL HEAVY METAL</h1>
                    <p style={{ color: "#aaa" }}>La web de la música más pesada</p>
                </div>
                {error && <p style={{ color: "#ff0000", textAlign: "center" }}>{error}</p>}
                <form onSubmit={submit}>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required style={{ width: "100%", padding: "12px", marginBottom: "10px", border: "1px solid #ff0000", borderRadius: "5px", background: "#111", color: "#fff" }} />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" required style={{ width: "100%", padding: "12px", marginBottom: "15px", border: "1px solid #ff0000", borderRadius: "5px", background: "#111", color: "#fff" }} />
                    <button type="submit" style={{ width: "100%", padding: "12px", background: "#ff0000", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold", fontSize: "16px" }}>🤘 Entrar al Metal</button>
                </form>
                <p style={{ textAlign: "center", marginTop: "15px", color: "#aaa" }}><Link to="/registro" style={{ color: "#ff0000" }}>Registrarse</Link></p>
            </div>
        </div>
    );
}

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [error, setError] = React.useState("");
    const submit = async (e) => { e.preventDefault(); const r = await register(username, email, password); if (r.success) navigate("/"); else setError(r.error); };
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "linear-gradient(135deg, #1a0000, #4a0000, #1a0000)", padding: "20px" }}>
            <div style={{ background: "#1a1a1a", padding: "40px", borderRadius: "20px", maxWidth: "380px", width: "100%", border: "2px solid #ff0000" }}>
                <h1 style={{ textAlign: "center", color: "#ff0000" }}>🎸 Únete al Metal</h1>
                {error && <p style={{ color: "#ff0000", textAlign: "center" }}>{error}</p>}
                <form onSubmit={submit}>
                    <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Usuario" required style={{ width: "100%", padding: "12px", marginBottom: "10px", border: "1px solid #ff0000", borderRadius: "5px", background: "#111", color: "#fff" }} />
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required style={{ width: "100%", padding: "12px", marginBottom: "10px", border: "1px solid #ff0000", borderRadius: "5px", background: "#111", color: "#fff" }} />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" required style={{ width: "100%", padding: "12px", marginBottom: "15px", border: "1px solid #ff0000", borderRadius: "5px", background: "#111", color: "#fff" }} />
                    <button type="submit" style={{ width: "100%", padding: "12px", background: "#ff0000", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>🤘 Crear cuenta</button>
                </form>
                <p style={{ textAlign: "center", marginTop: "15px", color: "#aaa" }}><Link to="/login" style={{ color: "#ff0000" }}>Ya tengo cuenta</Link></p>
            </div>
        </div>
    );
}

// ============ CONTENIDO HEAVY METAL ============
function Inicio({ user }) {
    const bandas = [
        { nombre: "Iron Maiden", icon: "🤘", albumes: 17, canciones: 200 },
        { nombre: "Metallica", icon: "⚡", albumes: 11, canciones: 150 },
        { nombre: "Black Sabbath", icon: "💀", albumes: 19, canciones: 180 },
        { nombre: "Judas Priest", icon: "🔨", albumes: 18, canciones: 170 },
        { nombre: "Slayer", icon: "🔥", albumes: 12, canciones: 130 }
    ];
    return (
        <div style={{ padding: "25px", textAlign: "center" }}>
            <div style={{ fontSize: "80px" }}>🎸</div>
            <h1 style={{ color: "#ff0000", fontSize: "36px" }}>EL HEAVY METAL</h1>
            <p style={{ color: "#aaa" }}>Bienvenido {user?.username} - La música más pesada del mundo</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginTop: "30px" }}>
                {bandas.map(b => (
                    <div key={b.nombre} style={{ background: "#1a1a1a", border: "1px solid #ff0000", padding: "20px", borderRadius: "10px" }}>
                        <div style={{ fontSize: "40px" }}>{b.icon}</div>
                        <h3 style={{ color: "#ff0000" }}>{b.nombre}</h3>
                        <p style={{ color: "#aaa", fontSize: "12px" }}>{b.albumes} álbumes · {b.canciones} canciones</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ============ LAS 10 CATEGORÍAS ============
function Bandas() {
    const bandas = [
        { nombre: "Iron Maiden", pais: "🇬🇧 Reino Unido", fundacion: 1975, estilo: "Heavy Metal", icon: "🤘" },
        { nombre: "Metallica", pais: "🇺🇸 Estados Unidos", fundacion: 1981, estilo: "Thrash Metal", icon: "⚡" },
        { nombre: "Black Sabbath", pais: "🇬🇧 Reino Unido", fundacion: 1968, estilo: "Heavy Metal", icon: "💀" },
        { nombre: "Judas Priest", pais: "🇬🇧 Reino Unido", fundacion: 1969, estilo: "Heavy Metal", icon: "🔨" },
        { nombre: "Slayer", pais: "🇺🇸 Estados Unidos", fundacion: 1981, estilo: "Thrash Metal", icon: "🔥" },
        { nombre: "Megadeth", pais: "🇺🇸 Estados Unidos", fundacion: 1983, estilo: "Thrash Metal", icon: "💣" },
        { nombre: "Pantera", pais: "🇺🇸 Estados Unidos", fundacion: 1981, estilo: "Groove Metal", icon: "🐂" },
        { nombre: "Motorhead", pais: "🇬🇧 Reino Unido", fundacion: 1975, estilo: "Speed Metal", icon: "🎰" },
        { nombre: "Dio", pais: "🇺🇸 Estados Unidos", fundacion: 1982, estilo: "Heavy Metal", icon: "🐉" },
        { nombre: "Anthrax", pais: "🇺🇸 Estados Unidos", fundacion: 1981, estilo: "Thrash Metal", icon: "☢️" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🤘 Bandas Legendarias</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "15px", marginTop: "20px" }}>
                {bandas.map(b => (
                    <div key={b.nombre} style={{ background: "#1a1a1a", border: "1px solid #ff0000", padding: "20px", borderRadius: "10px" }}>
                        <div style={{ fontSize: "35px" }}>{b.icon}</div>
                        <h3 style={{ color: "#ff0000" }}>{b.nombre}</h3>
                        <p style={{ color: "#aaa", fontSize: "13px" }}>{b.pais}</p>
                        <p style={{ color: "#aaa", fontSize: "12px" }}>Fundación: {b.fundacion}</p>
                        <p style={{ color: "#ff4444", fontSize: "12px" }}>{b.estilo}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Subgeneros() {
    const generos = [
        { nombre: "Thrash Metal", icon: "⚡", origen: "EEUU/Alemania", bandas: "Metallica, Slayer" },
        { nombre: "Death Metal", icon: "💀", origen: "EEUU/Suecia", bandas: "Death, Morbid Angel" },
        { nombre: "Black Metal", icon: "🌑", origen: "Noruega", bandas: "Mayhem, Burzum" },
        { nombre: "Power Metal", icon: "🗡️", origen: "Alemania", bandas: "Helloween, Blind Guardian" },
        { nombre: "Doom Metal", icon: "🏚️", origen: "Reino Unido", bandas: "Candlemass, My Dying Bride" },
        { nombre: "Speed Metal", icon: "🚀", origen: "Reino Unido", bandas: "Motorhead" },
        { nombre: "Progressive Metal", icon: "🎸", origen: "EEUU", bandas: "Dream Theater" },
        { nombre: "Folk Metal", icon: "🌿", origen: "Finlandia", bandas: "Korpiklaani" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🎸 Subgéneros del Metal</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px", marginTop: "20px" }}>
                {generos.map(g => (
                    <div key={g.nombre} style={{ background: "#1a1a1a", border: "1px solid #444", padding: "15px", borderRadius: "10px" }}>
                        <div style={{ fontSize: "30px" }}>{g.icon}</div>
                        <h4 style={{ color: "#ff0000" }}>{g.nombre}</h4>
                        <p style={{ color: "#aaa", fontSize: "11px" }}>{g.origen}</p>
                        <p style={{ color: "#666", fontSize: "11px" }}>{g.bandas}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Albumes() {
    const albumes = [
        { titulo: "Master of Puppets", banda: "Metallica", año: 1986, icon: "🤘" },
        { titulo: "Paranoid", banda: "Black Sabbath", año: 1970, icon: "💀" },
        { titulo: "The Number of the Beast", banda: "Iron Maiden", año: 1982, icon: "🔢" },
        { titulo: "Reign in Blood", banda: "Slayer", año: 1986, icon: "🩸" },
        { titulo: "Rust in Peace", banda: "Megadeth", año: 1990, icon: "☠️" },
        { titulo: "British Steel", banda: "Judas Priest", año: 1980, icon: "🔩" },
        { titulo: "Vulgar Display of Power", banda: "Pantera", año: 1992, icon: "👊" },
        { titulo: "Ace of Spades", banda: "Motorhead", año: 1980, icon: "♠️" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>📀 Álbumes Clásicos</h2>
            {albumes.map(a => (
                <div key={a.titulo} style={{ background: "#1a1a1a", border: "1px solid #444", padding: "15px", borderRadius: "10px", marginBottom: "10px", display: "flex", alignItems: "center", gap: "15px" }}>
                    <span style={{ fontSize: "30px" }}>{a.icon}</span>
                    <div style={{ flex: 1 }}>
                        <div style={{ color: "#ff0000", fontWeight: "bold" }}>{a.titulo}</div>
                        <div style={{ color: "#aaa", fontSize: "13px" }}>{a.banda} - {a.año}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Canciones() {
    const canciones = [
        { titulo: "Enter Sandman", banda: "Metallica", año: 1991 },
        { titulo: "Hallowed Be Thy Name", banda: "Iron Maiden", año: 1982 },
        { titulo: "Ace of Spades", banda: "Motorhead", año: 1980 },
        { titulo: "Raining Blood", banda: "Slayer", año: 1986 },
        { titulo: "Holy Diver", banda: "Dio", año: 1983 },
        { titulo: "Breaking the Law", banda: "Judas Priest", año: 1980 },
        { titulo: "Symphony of Destruction", banda: "Megadeth", año: 1992 },
        { titulo: "Walk", banda: "Pantera", año: 1992 },
        { titulo: "Iron Man", banda: "Black Sabbath", año: 1970 },
        { titulo: "Madhouse", banda: "Anthrax", año: 1985 }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🎵 Canciones Icónicas</h2>
            {canciones.map((c, i) => (
                <div key={c.titulo} style={{ background: "#1a1a1a", padding: "12px", borderRadius: "8px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ color: "#ff0000", fontWeight: "bold" }}>{i + 1}</span>
                    <span style={{ color: "#fff" }}>{c.titulo}</span>
                    <span style={{ color: "#aaa", fontSize: "12px", marginLeft: "auto" }}>{c.banda} · {c.año}</span>
                </div>
            ))}
        </div>
    );
}

function Guitarristas() {
    const guitarristas = [
        { nombre: "Tony Iommi", banda: "Black Sabbath", icon: "🤘", datos: "Padre del Heavy Metal" },
        { nombre: "Kirk Hammett", banda: "Metallica", icon: "⚡", datos: "Solos legendarios" },
        { nombre: "Dave Mustaine", banda: "Megadeth", icon: "🎸", datos: "Fundador de Megadeth" },
        { nombre: "Kerry King", banda: "Slayer", icon: "🔥", datos: "Riffs agresivos" },
        { nombre: "Dimebag Darrell", banda: "Pantera", icon: "💔", datos: "Groove Metal" },
        { nombre: "Glenn Tipton", banda: "Judas Priest", icon: "🔨", datos: "Dobles guitarras" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🎸 Guitarristas Legendarios</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" }}>
                {guitarristas.map(g => (
                    <div key={g.nombre} style={{ background: "#1a1a1a", padding: "15px", borderRadius: "10px", textAlign: "center" }}>
                        <div style={{ fontSize: "35px" }}>{g.icon}</div>
                        <h4 style={{ color: "#ff0000" }}>{g.nombre}</h4>
                        <p style={{ color: "#aaa", fontSize: "12px" }}>{g.banda}</p>
                        <p style={{ color: "#666", fontSize: "11px" }}>{g.datos}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Vocalistas() {
    const vocalistas = [
        { nombre: "Bruce Dickinson", banda: "Iron Maiden", icon: "🎤" },
        { nombre: "Ronnie James Dio", banda: "Dio / Black Sabbath", icon: "🤘" },
        { nombre: "Rob Halford", banda: "Judas Priest", icon: "📢" },
        { nombre: "James Hetfield", banda: "Metallica", icon: "⚡" },
        { nombre: "Ozzy Osbourne", banda: "Black Sabbath", icon: "🦇" },
        { nombre: "Tom Araya", banda: "Slayer", icon: "🔥" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🎤 Voces del Metal</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" }}>
                {vocalistas.map(v => (
                    <div key={v.nombre} style={{ background: "#1a1a1a", padding: "15px", borderRadius: "10px", textAlign: "center" }}>
                        <div style={{ fontSize: "35px" }}>{v.icon}</div>
                        <h4 style={{ color: "#ff0000" }}>{v.nombre}</h4>
                        <p style={{ color: "#aaa", fontSize: "12px" }}>{v.banda}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Festivales() {
    const festivales = [
        { nombre: "Wacken Open Air", pais: "🇩🇪 Alemania", icon: "🎪" },
        { nombre: "Hellfest", pais: "🇫🇷 Francia", icon: "🔥" },
        { nombre: "Download Festival", pais: "🇬🇧 Reino Unido", icon: "🎸" },
        { nombre: "Resurrection Fest", pais: "🇪🇸 España", icon: "☠️" },
        { nombre: "Bloodstock", pais: "🇬🇧 Reino Unido", icon: "🩸" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🎪 Festivales del Metal</h2>
            {festivales.map(f => (
                <div key={f.nombre} style={{ background: "#1a1a1a", padding: "15px", borderRadius: "10px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "15px" }}>
                    <span style={{ fontSize: "30px" }}>{f.icon}</span>
                    <div style={{ flex: 1 }}>
                        <div style={{ color: "#ff0000", fontWeight: "bold" }}>{f.nombre}</div>
                        <div style={{ color: "#aaa", fontSize: "13px" }}>{f.pais}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Videos() {
    const videos = [
        { titulo: "Some Kind of Monster", tipo: "Documental", banda: "Metallica" },
        { titulo: "Flight 666", tipo: "Documental", banda: "Iron Maiden" },
        { titulo: "Until The Light Takes Us", tipo: "Documental", banda: "Black Metal" },
        { titulo: "Metal: A Headbangers Journey", tipo: "Documental", banda: "Varios" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>📺 Documentales</h2>
            {videos.map(v => (
                <div key={v.titulo} style={{ background: "#1a1a1a", padding: "15px", borderRadius: "10px", marginBottom: "8px" }}>
                    <div style={{ color: "#ff0000", fontWeight: "bold" }}>{v.titulo}</div>
                    <div style={{ color: "#aaa", fontSize: "13px" }}>{v.tipo} · {v.banda}</div>
                </div>
            ))}
        </div>
    );
}

function Playlists() {
    const playlists = [
        { nombre: "Clásicos del Metal", canciones: 50, icon: "🤘" },
        { nombre: "Metal Español", canciones: 30, icon: "🇪🇸" },
        { nombre: "Metal Extremo", canciones: 40, icon: "💀" },
        { nombre: "Power Metal Épico", canciones: 35, icon: "🗡️" },
        { nombre: "Ballads del Metal", canciones: 25, icon: "💔" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🎧 Playlists</h2>
            {playlists.map(p => (
                <div key={p.nombre} style={{ background: "#1a1a1a", padding: "15px", borderRadius: "10px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ fontSize: "25px" }}>{p.icon}</span>
                    <span style={{ color: "#fff" }}>{p.nombre}</span>
                    <span style={{ color: "#666", fontSize: "12px", marginLeft: "auto" }}>{p.canciones} canciones</span>
                </div>
            ))}
        </div>
    );
}

function MetalEspanol() {
    const bandas = [
        { nombre: "Mago de Oz", estilo: "Folk Metal", icon: "🧙" },
        { nombre: "Saratoga", estilo: "Heavy Metal", icon: "🎸" },
        { nombre: "Barón Rojo", estilo: "Heavy Metal", icon: "🔴" },
        { nombre: "Obús", estilo: "Heavy Metal", icon: "🚇" },
        { nombre: "Ángeles del Infierno", estilo: "Heavy Metal", icon: "😈" }
    ];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center", color: "#ff0000" }}>🇪🇸 Metal Español</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "12px" }}>
                {bandas.map(b => (
                    <div key={b.nombre} style={{ background: "#1a1a1a", padding: "15px", borderRadius: "10px", textAlign: "center" }}>
                        <div style={{ fontSize: "30px" }}>{b.icon}</div>
                        <h4 style={{ color: "#ff0000" }}>{b.nombre}</h4>
                        <p style={{ color: "#aaa", fontSize: "12px" }}>{b.estilo}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ============ FOOTER ============
function Footer() {
    return (
        <footer style={{ background: "#000", color: "#fff", padding: "25px 20px 10px", marginTop: "40px", borderTop: "2px solid #ff0000" }}>
            <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: "15px", flexWrap: "wrap", marginBottom: "12px", fontSize: "12px" }}>
                    <a href="https://unique-biscochitos-31bcea.netlify.app/" target="_blank" rel="noopener noreferrer" style={{ color: "#ff0000", textDecoration: "none" }}>🌐 Manuel Casimiro Carrasco</a>
                    <a href="https://thriving-otter-cc1e25.netlify.app/" target="_blank" rel="noopener noreferrer" style={{ color: "#ff0000", textDecoration: "none" }}>💻 Urukais KLick</a>
                    <a href="https://rad-dolphin-182dfb.netlify.app/" target="_blank" rel="noopener noreferrer" style={{ color: "#ff0000", textDecoration: "none" }}>✨ Guardianes Silenciosos</a>
                </div>
                <p style={{ fontSize: "10px", color: "#666", margin: 0 }}>© {new Date().getFullYear()} El Heavy Metal - Manuel Casimiro Carrasco - Reus, Tarragona</p>
            </div>
        </footer>
    );
}

// ============ MAIN ============
function MainApp({ user, logout }) {
    const menu = [
        { path: "/", icon: "🏠", name: "Inicio" },
        { path: "/bandas", icon: "🤘", name: "Bandas" },
        { path: "/subgeneros", icon: "🎸", name: "Subgéneros" },
        { path: "/albumes", icon: "📀", name: "Álbumes" },
        { path: "/canciones", icon: "🎵", name: "Canciones" },
        { path: "/guitarristas", icon: "🎸", name: "Guitarristas" },
        { path: "/vocalistas", icon: "🎤", name: "Vocalistas" },
        { path: "/festivales", icon: "🎪", name: "Festivales" },
        { path: "/videos", icon: "📺", name: "Videos" },
        { path: "/playlists", icon: "🎧", name: "Playlists" },
        { path: "/metal-espanol", icon: "🇪🇸", name: "Metal Español" }
    ];
    return (
        <div style={{ minHeight: "100vh", background: "#0a0a0a", fontFamily: "Arial", display: "flex", flexDirection: "column" }}>
            <nav style={{ background: "#111", padding: "10px 15px", display: "flex", gap: "5px", flexWrap: "wrap", alignItems: "center", borderBottom: "2px solid #ff0000", position: "sticky", top: 0, zIndex: 100 }}>
                {menu.map(m => <Link key={m.path} to={m.path} style={{ padding: "7px 10px", borderRadius: "20px", textDecoration: "none", color: "#fff", background: "#1a1a1a", fontSize: "12px", border: "1px solid #333" }}>{m.icon} {m.name}</Link>)}
                <span style={{ marginLeft: "auto", fontSize: "12px", color: "#aaa" }}>🤘 {user?.username}</span>
                <button onClick={logout} style={{ padding: "5px 10px", background: "#ff0000", color: "#fff", border: "none", borderRadius: "15px", cursor: "pointer", fontSize: "11px" }}>Salir</button>
            </nav>
            <div style={{ flex: 1, padding: "20px" }}>
                <Routes>
                    <Route path="/" element={<Inicio user={user} />} />
                    <Route path="/bandas" element={<Bandas />} />
                    <Route path="/subgeneros" element={<Subgeneros />} />
                    <Route path="/albumes" element={<Albumes />} />
                    <Route path="/canciones" element={<Canciones />} />
                    <Route path="/guitarristas" element={<Guitarristas />} />
                    <Route path="/vocalistas" element={<Vocalistas />} />
                    <Route path="/festivales" element={<Festivales />} />
                    <Route path="/videos" element={<Videos />} />
                    <Route path="/playlists" element={<Playlists />} />
                    <Route path="/metal-espanol" element={<MetalEspanol />} />
                </Routes>
            </div>
            <Footer />
        </div>
    );
}

function App() {
    const { user, logout, loading } = useAuth();
    if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#0a0a0a", fontSize: "60px" }}>🎸</div>;
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Register />} />
                <Route path="/*" element={user ? <MainApp user={user} logout={logout} /> : <Login />} />
            </Routes>
        </Router>
    );
}

function AppWrapper() {
    return <AuthProvider><App /></AuthProvider>;
}

export default AppWrapper;
