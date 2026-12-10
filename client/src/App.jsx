// import { useEffect, useState } from "react";
// import { Routes, Route, Link, Navigate, useNavigate, useParams } from "react-router-dom";
// import { api, getToken } from "./api.js";

// const Protected = ({ children }) => (getToken() ? children : <Navigate to="/login" />);

// export default function App() {
//   const nav = useNavigate();
//   const logout = () => { localStorage.clear(); nav("/login"); };
//   return (
//     <>
//       <nav>
//         <Link to="/"><b>EventHub</b></Link>
//         {getToken() ? <span>{localStorage.getItem("org")} <button className="ghost" onClick={logout}>Logout</button></span> : <Link to="/login">Login</Link>}
//       </nav>
//       <div className="wrap">
//         <Routes>
//           <Route path="/" element={<Protected><Dashboard /></Protected>} />
//           <Route path="/events/:id" element={<Protected><EventAdmin /></Protected>} />
//           <Route path="/login" element={<AuthForm mode="login" />} />
//           <Route path="/register" element={<AuthForm mode="register" />} />
//           <Route path="/e/:slug" element={<PublicEvent />} />
//         </Routes>
//       </div>
//     </>
//   );
// }

// function AuthForm({ mode }) {
//   const [f, setF] = useState({ name: "", email: "", password: "" });
//   const [err, setErr] = useState("");
//   const nav = useNavigate();
//   const submit = async (e) => {
//     e.preventDefault();
//     try {
//       const d = await api(`/auth/${mode}`, { method: "POST", body: f });
//       localStorage.setItem("token", d.token); localStorage.setItem("org", d.name);
//       nav("/");
//     } catch (e) { setErr(e.message); }
//   };
//   const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
//   return (
//     <form className="card" onSubmit={submit}>
//       <h2>{mode === "login" ? "Organization login" : "Register your organization"}</h2>
//       {mode === "register" && <input placeholder="Organization name" value={f.name} onChange={set("name")} required />}
//       <input type="email" placeholder="Email" value={f.email} onChange={set("email")} required />
//       <input type="password" placeholder="Password (8+ chars)" value={f.password} onChange={set("password")} required />
//       {err && <p className="err">{err}</p>}
//       <button>{mode === "login" ? "Login" : "Create account"}</button>{" "}
//       <Link to={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Need an account?" : "Have an account?"}</Link>
//     </form>
//   );
// }

// function Dashboard() {
//   const [events, setEvents] = useState([]);
//   const [f, setF] = useState({ title: "", description: "", location: "", starts_at: "", capacity: "" });
//   const [err, setErr] = useState("");
//   const load = () => api("/events").then(setEvents);
//   useEffect(() => { load(); }, []);
//   const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
//   const create = async (e) => {
//     e.preventDefault();
//     try { await api("/events", { method: "POST", body: f }); setF({ title: "", description: "", location: "", starts_at: "", capacity: "" }); setErr(""); load(); }
//     catch (e) { setErr(e.message); }
//   };
//   return (
//     <>
//       <form className="card" onSubmit={create}>
//         <h3>Create event</h3>
//         <input placeholder="Title" value={f.title} onChange={set("title")} required />
//         <textarea placeholder="Description" value={f.description} onChange={set("description")} />
//         <input placeholder="Location" value={f.location} onChange={set("location")} />
//         <input type="datetime-local" value={f.starts_at} onChange={set("starts_at")} required />
//         <input type="number" min="1" placeholder="Capacity (optional)" value={f.capacity} onChange={set("capacity")} />
//         {err && <p className="err">{err}</p>}
//         <button>Create</button>
//       </form>
//       <h3>Your events</h3>
//       {events.length === 0 && <p>No events yet.</p>}
//       {events.map((ev) => (
//         <div className="card row" key={ev.id} style={{ justifyContent: "space-between" }}>
//           <span><Link to={`/events/${ev.id}`}><b>{ev.title}</b></Link> · {new Date(ev.starts_at).toLocaleString()} · {ev.registered}{ev.capacity ? `/${ev.capacity}` : ""} registered</span>
//           <span>{ev.published ? "Published" : "Draft"}</span>
//         </div>
//       ))}
//     </>
//   );
// }

// function EventAdmin() {
//   const { id } = useParams();
//   const nav = useNavigate();
//   const [ev, setEv] = useState(null);
//   const [regs, setRegs] = useState([]);
//   const load = async () => {
//     const all = await api("/events");
//     setEv(all.find((x) => String(x.id) === id));
//     setRegs(await api(`/events/${id}/registrations`));
//   };
//   useEffect(() => { load(); }, [id]);
//   if (!ev) return <p>Loading…</p>;
//   const toggle = async () => { await api(`/events/${id}`, { method: "PUT", body: { published: !ev.published } }); load(); };
//   const del = async () => { if (confirm("Delete this event?")) { await api(`/events/${id}`, { method: "DELETE" }); nav("/"); } };
//   const exportCsv = async () => {
//     const blob = await (await api(`/events/${id}/registrations.csv`, { raw: true })).blob();
//     const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${ev.slug}-registrations.csv`; a.click();
//   };
//   return (
//     <>
//       <div className="card">
//         <h2>{ev.title}</h2>
//         <p>{ev.description}</p>
//         <p>{ev.location} · {new Date(ev.starts_at).toLocaleString()}</p>
//         {ev.published && <p>Public page: <Link to={`/e/${ev.slug}`}>/e/{ev.slug}</Link></p>}
//         <div className="row">
//           <button onClick={toggle}>{ev.published ? "Unpublish" : "Publish"}</button>
//           <button className="ghost" onClick={exportCsv}>Export CSV</button>
//           <button className="danger" onClick={del}>Delete</button>
//         </div>
//       </div>
//       <div className="card">
//         <h3>Registrations ({regs.length})</h3>
//         <table><thead><tr><th>Name</th><th>Email</th><th>Registered</th></tr></thead>
//           <tbody>{regs.map((r) => <tr key={r.id}><td>{r.name}</td><td>{r.email}</td><td>{r.created_at}</td></tr>)}</tbody></table>
//       </div>
//     </>
//   );
// }

// function PublicEvent() {
//   const { slug } = useParams();
//   const [ev, setEv] = useState(null);
//   const [notFound, setNotFound] = useState(false);
//   const [f, setF] = useState({ name: "", email: "" });
//   const [msg, setMsg] = useState(null);
//   useEffect(() => { api(`/public/events/${slug}`).then(setEv).catch(() => setNotFound(true)); }, [slug]);
//   if (notFound) return <p>Event not found.</p>;
//   if (!ev) return <p>Loading…</p>;
//   const submit = async (e) => {
//     e.preventDefault();
//     try { await api(`/public/events/${slug}/register`, { method: "POST", body: f }); setMsg({ ok: true, text: "You're registered!" }); setF({ name: "", email: "" }); }
//     catch (e) { setMsg({ ok: false, text: e.message }); }
//   };
//   return (
//     <div className="card">
//       <h1>{ev.title}</h1>
//       <p>{new Date(ev.starts_at).toLocaleString()} · {ev.location}</p>
//       <p>{ev.description}</p>
//       {ev.full ? <p className="err">This event is full.</p> : (
//         <form onSubmit={submit}>
//           <input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
//           <input type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
//           <button>Register</button>
//         </form>
//       )}
//       {msg && <p className={msg.ok ? "" : "err"}>{msg.text}</p>}
//     </div>
//   );
// }



import { useEffect, useMemo, useState } from "react";
import {
  Routes, Route, Link, Navigate, useNavigate, useParams,
  useLocation
} from "react-router-dom";
import { api, getToken } from "./api.js";

function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`toast ${type}`}>
      <span>{type === "success" ? "✓" : "!"}</span>
      {message}
      <button onClick={onClose}>×</button>
    </div>
  );
}

const Protected = ({ children }) =>
  getToken() ? children : <Navigate to="/login" replace />;

function Shell({ children }) {
  const nav = useNavigate();
  const location = useLocation();
  const [mobile, setMobile] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("org");
    nav("/login");
  };

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">✦</span>
          Event<span>Hub</span>
        </Link>

        <button className="mobile-menu" onClick={() => setMobile(!mobile)}>
          {mobile ? "✕" : "☰"}
        </button>

        <div className={`nav-right ${mobile ? "mobile-open" : ""}`}>
          {getToken() ? (
            <>
              <Link to="/" onClick={() => setMobile(false)}
                className={location.pathname === "/" ? "nav-active" : ""}>
                Dashboard
              </Link>
              <div className="profile">
                <div className="avatar">
                  {(localStorage.getItem("org") || "O")[0].toUpperCase()}
                </div>
                <span>{localStorage.getItem("org")}</span>
              </div>
              <button className="logout-btn" onClick={logout}>
                ↗ Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-login">Login →</Link>
          )}
        </div>
      </nav>
      <main className="main-content">{children}</main>
    </>
  );
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Protected><Dashboard /></Protected>} />
        <Route path="/events/:id" element={<Protected><EventAdmin /></Protected>} />
        <Route path="/login" element={<AuthForm mode="login" />} />
        <Route path="/register" element={<AuthForm mode="register" />} />
        <Route path="/e/:slug" element={<PublicEvent />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}

function AuthForm({ mode }) {
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const register = mode === "register";

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const d = await api(`/auth/${mode}`, {
        method: "POST",
        body: f
      });

      localStorage.setItem("token", d.token);
      localStorage.setItem("org", d.name);
      nav("/");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-decoration">
        <div className="auth-orb orb-one" />
        <div className="auth-orb orb-two" />
        <div className="auth-brand">✦ EventHub</div>
        <div>
          <span className="eyebrow">YOUR EVENTS. YOUR MOMENT.</span>
          <h1>Bring people<br />together<span>.</span></h1>
          <p>Everything you need to create, manage and grow amazing events.</p>
        </div>
        <div className="auth-bottom">Create experiences that matter. © 2026 EventHub</div>
      </div>

      <div className="auth-panel">
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-icon">✦</div>
          <span className="eyebrow">WELCOME {register ? "ABOARD" : "BACK"}</span>
          <h2>{register ? "Create your account" : "Welcome back!"}</h2>
          <p className="muted">
            {register
              ? "Start managing your events today."
              : "Login to access your organization dashboard."}
          </p>

          {register && (
            <label>
              Organization name
              <input
                placeholder="Your organization"
                value={f.name}
                onChange={e => setF({ ...f, name: e.target.value })}
                required
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              placeholder="you@example.com"
              value={f.email}
              onChange={e => setF({ ...f, email: e.target.value })}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              placeholder="Minimum 8 characters"
              minLength={8}
              value={f.password}
              onChange={e => setF({ ...f, password: e.target.value })}
              required
            />
          </label>

          {err && <div className="error-box">{err}</div>}

          <button className="primary-btn full-btn" disabled={loading}>
            {loading ? "Please wait..." : register ? "Create account →" : "Login →"}
          </button>

          <p className="auth-switch">
            {register ? "Already have an account?" : "New to EventHub?"}
            <Link to={register ? "/login" : "/register"}>
              {register ? " Login" : " Create account"}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [f, setF] = useState({
    title: "", description: "", location: "",
    starts_at: "", capacity: ""
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const load = async () => {
    try {
      setEvents(await api("/events"));
    } catch (e) {
      setToast({ text: e.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const totalRegistrations = events.reduce(
    (sum, ev) => sum + Number(ev.registered || 0), 0
  );

  const published = events.filter(ev => ev.published).length;

  const filtered = useMemo(() => {
    return events.filter(ev => {
      const match = `${ev.title} ${ev.location}`.toLowerCase()
        .includes(search.toLowerCase());

      const status =
        filter === "all" ||
        (filter === "published" && !!ev.published) ||
        (filter === "draft" && !ev.published);

      return match && status;
    });
  }, [events, search, filter]);

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await api("/events", { method: "POST", body: f });
      setF({
        title: "", description: "", location: "",
        starts_at: "", capacity: ""
      });
      setShowForm(false);
      setToast({ text: "Event created successfully!" });
      await load();
    } catch (e) {
      setToast({ text: e.message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (key, value) =>
    setF(prev => ({ ...prev, [key]: value }));

  return (
    <>
      <div className="dashboard-hero">
        <div>
          <span className="eyebrow">OVERVIEW / DASHBOARD</span>
          <h1>Good to see you, <span>{localStorage.getItem("org")}</span> 👋</h1>
          <p>Here's what's happening with your events today.</p>
        </div>
        <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Close form" : "+ Create new event"}
        </button>
      </div>

      <div className="stats-grid">
        <Stat icon="◈" title="Total Events" value={events.length} color="purple" />
        <Stat icon="↗" title="Published Events" value={published} color="blue" />
        <Stat icon="♧" title="Total Registrations" value={totalRegistrations} color="green" />
        <Stat icon="◷" title="Draft Events" value={events.length - published} color="orange" />
      </div>

      {showForm && (
        <form className="create-panel animate-in" onSubmit={create}>
          <div className="section-heading">
            <div>
              <span className="eyebrow">NEW EXPERIENCE</span>
              <h2>Create your event</h2>
            </div>
            <span className="form-sparkle">✦</span>
          </div>

          <div className="form-grid">
            <label className="wide-field">
              Event title
              <input placeholder="e.g. Annual Tech Conference"
                value={f.title}
                onChange={e => updateField("title", e.target.value)}
                required />
            </label>

            <label>
              Location
              <input placeholder="Event location"
                value={f.location}
                onChange={e => updateField("location", e.target.value)} />
            </label>

            <label>
              Date and time
              <input type="datetime-local"
                value={f.starts_at}
                onChange={e => updateField("starts_at", e.target.value)}
                required />
            </label>

            <label className="wide-field">
              Description
              <textarea placeholder="Tell people what your event is about..."
                value={f.description}
                onChange={e => updateField("description", e.target.value)} />
            </label>

            <label>
              Maximum capacity
              <input type="number" min="1" placeholder="Unlimited"
                value={f.capacity}
                onChange={e => updateField("capacity", e.target.value)} />
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="secondary-btn"
              onClick={() => setShowForm(false)}>Cancel</button>
            <button className="primary-btn" disabled={saving}>
              {saving ? "Creating..." : "✦ Create event"}
            </button>
          </div>
        </form>
      )}

      <section className="events-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR COLLECTION</span>
            <h2>Manage events</h2>
          </div>
          <span className="event-count">{events.length} EVENTS</span>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <span>⌕</span>
            <input placeholder="Search events..."
              value={search}
              onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="filter-tabs">
            {["all", "published", "draft"].map(item => (
              <button key={item}
                className={filter === item ? "filter-active" : ""}
                onClick={() => setFilter(item)}>
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="event-grid">
            {[1, 2, 3].map(x => <div className="skeleton" key={x} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div>✦</div>
            <h3>{events.length ? "No matching events" : "Your story starts here!"}</h3>
            <p>{events.length
              ? "Try changing your search or filter."
              : "Create your first event and start bringing people together."}</p>
            {!events.length && (
              <button className="primary-btn" onClick={() => setShowForm(true)}>
                + Create first event
              </button>
            )}
          </div>
        ) : (
          <div className="event-grid">
            {filtered.map((ev, i) => (
              <EventCard ev={ev} key={ev.id} index={i} />
            ))}
          </div>
        )}
      </section>

      <Toast message={toast?.text} type={toast?.type}
        onClose={() => setToast(null)} />
    </>
  );
}

function Stat({ icon, title, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
      <span className="stat-decoration">✦</span>
    </div>
  );
}

function EventCard({ ev, index }) {
  const date = new Date(ev.starts_at);
  const validDate = !Number.isNaN(date.getTime());

  return (
    <Link to={`/events/${ev.id}`}
      className="event-card animate-in"
      style={{ animationDelay: `${index * 80}ms` }}>
      <div className="event-card-top">
        <span className={`status ${ev.published ? "live" : "draft-status"}`}>
          <span /> {ev.published ? "Published" : "Draft"}
        </span>
        <span className="card-arrow">↗</span>
      </div>

      <div className="event-art">✦</div>
      <h3>{ev.title}</h3>
      <p className="event-location">⌖ {ev.location || "Location not specified"}</p>

      <div className="event-meta">
        <span>◷ {validDate ? date.toLocaleDateString() : "Date unavailable"}</span>
        <span>♧ {ev.registered || 0}{ev.capacity ? ` / ${ev.capacity}` : ""}</span>
      </div>
      <div className="card-footer">Manage event <span>→</span></div>
    </Link>
  );
}

function EventAdmin() {
  const { id } = useParams();
  const nav = useNavigate();
  const [ev, setEv] = useState(null);
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const all = await api("/events");
      const event = all.find(x => String(x.id) === id);

      if (!event) {
        setEv(null);
        return;
      }

      setEv(event);
      setRegs(await api(`/events/${id}/registrations`));
    } catch (e) {
      setToast({ text: e.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const toggle = async () => {
    setBusy(true);
    try {
      await api(`/events/${id}`, {
        method: "PUT",
        body: { published: !ev.published }
      });
      setToast({ text: ev.published ? "Event unpublished" : "Event is now live!" });
      await load();
    } catch (e) {
      setToast({ text: e.message, type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const del = async () => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await api(`/events/${id}`, { method: "DELETE" });
      nav("/");
    } catch (e) {
      setToast({ text: e.message, type: "error" });
    }
  };

  const exportCsv = async () => {
    try {
      const res = await api(`/events/${id}/registrations.csv`, { raw: true });
      if (!res.ok) throw new Error("Could not export registrations");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${ev.slug}-registrations.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setToast({ text: "CSV exported successfully!" });
    } catch (e) {
      setToast({ text: e.message, type: "error" });
    }
  };

  if (loading) return <div className="skeleton" />;
  if (!ev) return <div className="empty-state"><h2>Event not found</h2><Link to="/">Go back</Link></div>;

  const date = new Date(ev.starts_at);

  return (
    <>
      <Link to="/" className="back-link">← Back to dashboard</Link>

      <div className="admin-hero">
        <div>
          <span className="eyebrow">EVENT MANAGEMENT</span>
          <h1>{ev.title}</h1>
          <p>{ev.location || "No location"} · {date.toLocaleString()}</p>
          <span className={`status ${ev.published ? "live" : "draft-status"}`}>
            <span /> {ev.published ? "Published" : "Draft"}
          </span>
        </div>
        <div className="admin-actions">
          <button className="primary-btn" disabled={busy} onClick={toggle}>
            {busy ? "Updating..." : ev.published ? "Unpublish" : "↗ Publish event"}
          </button>
          <button className="secondary-btn" onClick={exportCsv}>↓ Export CSV</button>
          <button className="danger-btn" onClick={del}>Delete</button>
        </div>
      </div>

      {ev.published && (
        <div className="public-link">
          <div>
            <span className="eyebrow">PUBLIC EVENT LINK</span>
            <p>{window.location.origin}/e/{ev.slug}</p>
          </div>
          <button className="secondary-btn" onClick={() => {
            navigator.clipboard.writeText(`${window.location.origin}/e/${ev.slug}`);
            setToast({ text: "Event link copied!" });
          }}>Copy link</button>
          <Link className="secondary-btn" to={`/e/${ev.slug}`}>Preview ↗</Link>
        </div>
      )}

      <div className="stats-grid">
        <Stat icon="♧" title="Registrations" value={regs.length} color="green" />
        <Stat icon="◈" title="Capacity" value={ev.capacity || "Unlimited"} color="purple" />
        <Stat icon="↗" title="Available spots"
          value={ev.capacity ? Math.max(0, ev.capacity - regs.length) : "∞"}
          color="blue" />
      </div>

      <section className="registration-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ATTENDEE MANAGEMENT</span>
            <h2>Registrations</h2>
          </div>
          <span className="event-count">{regs.length} ATTENDEES</span>
        </div>

        {regs.length === 0 ? (
          <div className="empty-state">
            <div>♧</div>
            <h3>No registrations yet</h3>
            <p>Attendees will appear here once they register.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>ATTENDEE</th><th>EMAIL ADDRESS</th><th>REGISTERED ON</th></tr>
              </thead>
              <tbody>
                {regs.map(r => (
                  <tr key={r.id}>
                    <td><div className="attendee"><span>{r.name[0]?.toUpperCase()}</span>{r.name}</div></td>
                    <td>{r.email}</td>
                    <td>{new Date(r.created_at + "Z").toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Toast message={toast?.text} type={toast?.type}
        onClose={() => setToast(null)} />
    </>
  );
}

function PublicEvent() {
  const { slug } = useParams();
  const [ev, setEv] = useState(null);
  const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", email: "" });
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api(`/public/events/${slug}`)
      .then(setEv)
      .catch(e => setError(e.message));
  }, [slug]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      await api(`/public/events/${slug}/register`, {
        method: "POST", body: f
      });
      setMsg({ ok: true, text: "You're registered successfully! 🎉" });
      setF({ name: "", email: "" });
      setEv(await api(`/public/events/${slug}`));
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setLoading(false);
    }
  };

  if (error) return <div className="empty-state"><h2>Event not found</h2><p>{error}</p></div>;
  if (!ev) return <div className="skeleton" />;

  return (
    <div className="public-layout">
      <div className="public-hero">
        <div className="public-art">✦</div>
        <span className="eyebrow">YOU'RE INVITED</span>
        <h1>{ev.title}</h1>
        <p>{ev.description}</p>
        <div className="public-meta">
          <span>◷ {new Date(ev.starts_at).toLocaleString()}</span>
          <span>⌖ {ev.location || "Location TBA"}</span>
          <span>♧ {ev.registered} registered</span>
        </div>
      </div>

      <div className="public-form-card">
        <span className="eyebrow">SAVE YOUR SPOT</span>
        <h2>Join the event</h2>
        <p className="muted">Enter your details to confirm your registration.</p>

        {ev.full ? (
          <div className="error-box">Sorry, this event is full.</div>
        ) : (
          <form onSubmit={submit}>
            <label>Full name
              <input placeholder="Your name" value={f.name}
                onChange={e => setF({ ...f, name: e.target.value })} required />
            </label>
            <label>Email address
              <input type="email" placeholder="you@example.com" value={f.email}
                onChange={e => setF({ ...f, email: e.target.value })} required />
            </label>
            <button className="primary-btn full-btn" disabled={loading}>
              {loading ? "Registering..." : "Confirm registration →"}
            </button>
          </form>
        )}

        {msg && <div className={msg.ok ? "success-box" : "error-box"}>{msg.text}</div>}
      </div>
      <footer>Made with ✦ EventHub</footer>
    </div>
  );
}
