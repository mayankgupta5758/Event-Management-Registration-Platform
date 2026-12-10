import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "./db.js";

const app = express();
const SECRET = process.env.JWT_SECRET || "dev-secret";
app.use(cors());
app.use(express.json());

const emailOk = (e) => typeof e === "string" && /^\S+@\S+\.\S+$/.test(e);
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const uniqueSlug = (title) => {
  const base = slugify(title) || "event";
  let slug = base, i = 1;
  while (db.prepare("SELECT 1 FROM events WHERE slug=?").get(slug)) slug = `${base}-${++i}`;
  return slug;
};

const auth = (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try { req.org = jwt.verify(token, SECRET); next(); }
  catch { res.status(401).json({ error: "Unauthorized" }); }
};
const sign = (org) => jwt.sign({ id: org.id, name: org.name }, SECRET, { expiresIn: "7d" });

// ---- Auth ----
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !emailOk(email) || !password || password.length < 8)
    return res.status(400).json({ error: "Name, valid email and 8+ char password required" });
  if (db.prepare("SELECT 1 FROM orgs WHERE email=?").get(email))
    return res.status(409).json({ error: "Email already registered" });
  const info = db.prepare("INSERT INTO orgs (name,email,password_hash) VALUES (?,?,?)").run(name, email, bcrypt.hashSync(password, 10));
  res.status(201).json({ token: sign({ id: info.lastInsertRowid, name }), name });
});

app.post("/api/auth/login", (req, res) => {
  const org = db.prepare("SELECT * FROM orgs WHERE email=?").get(req.body.email || "");
  if (!org || !bcrypt.compareSync(req.body.password || "", org.password_hash))
    return res.status(401).json({ error: "Invalid credentials" });
  res.json({ token: sign(org), name: org.name });
});

// ---- Events (organization dashboard) ----
const eventWithCount = `SELECT e.*, (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id) AS registered FROM events e`;

app.get("/api/events", auth, (req, res) =>
  res.json(db.prepare(`${eventWithCount} WHERE org_id=? ORDER BY starts_at`).all(req.org.id)));

app.post("/api/events", auth, (req, res) => {
  const { title, description = "", location = "", starts_at, capacity } = req.body;
  if (!title || !starts_at || isNaN(Date.parse(starts_at))) return res.status(400).json({ error: "Title and valid start date required" });
  if (capacity != null && capacity !== "" && !(Number(capacity) > 0)) return res.status(400).json({ error: "Capacity must be positive" });
  const info = db.prepare("INSERT INTO events (org_id,title,slug,description,location,starts_at,capacity) VALUES (?,?,?,?,?,?,?)")
    .run(req.org.id, title, uniqueSlug(title), description, location, starts_at, capacity ? Number(capacity) : null);
  res.status(201).json(db.prepare("SELECT * FROM events WHERE id=?").get(info.lastInsertRowid));
});

const own = (req, res) => {
  const ev = db.prepare("SELECT * FROM events WHERE id=? AND org_id=?").get(req.params.id, req.org.id);
  if (!ev) res.status(404).json({ error: "Event not found" });
  return ev;
};

app.put("/api/events/:id", auth, (req, res) => {
  const ev = own(req, res); if (!ev) return;
  const m = { ...ev, ...req.body };
  db.prepare("UPDATE events SET title=?,description=?,location=?,starts_at=?,capacity=?,published=? WHERE id=?")
    .run(m.title, m.description, m.location, m.starts_at, m.capacity || null, m.published ? 1 : 0, ev.id);
  res.json(db.prepare("SELECT * FROM events WHERE id=?").get(ev.id));
});

app.delete("/api/events/:id", auth, (req, res) => {
  const ev = own(req, res); if (!ev) return;
  db.prepare("DELETE FROM events WHERE id=?").run(ev.id);
  res.status(204).end();
});

app.get("/api/events/:id/registrations", auth, (req, res) => {
  const ev = own(req, res); if (!ev) return;
  res.json(db.prepare("SELECT id,name,email,created_at FROM registrations WHERE event_id=? ORDER BY created_at DESC").all(ev.id));
});

app.get("/api/events/:id/registrations.csv", auth, (req, res) => {
  const ev = own(req, res); if (!ev) return;
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = db.prepare("SELECT name,email,created_at FROM registrations WHERE event_id=?").all(ev.id);
  res.type("text/csv").send(["name,email,registered_at", ...rows.map((r) => [r.name, r.email, r.created_at].map(q).join(","))].join("\n"));
});

// ---- Public ----
app.get("/api/public/events/:slug", (req, res) => {
  const ev = db.prepare(`${eventWithCount} WHERE slug=? AND published=1`).get(req.params.slug);
  if (!ev) return res.status(404).json({ error: "Event not found" });
  const { org_id, ...pub } = ev;
  res.json({ ...pub, full: ev.capacity != null && ev.registered >= ev.capacity });
});

app.post("/api/public/events/:slug/register", (req, res) => {
  const { name, email } = req.body;
  if (!name?.trim() || !emailOk(email)) return res.status(400).json({ error: "Valid name and email required" });
  const ev = db.prepare("SELECT * FROM events WHERE slug=? AND published=1").get(req.params.slug);
  if (!ev) return res.status(404).json({ error: "Event not found" });
  // transaction keeps the capacity check and insert atomic
  const tx = db.transaction(() => {
    const count = db.prepare("SELECT COUNT(*) c FROM registrations WHERE event_id=?").get(ev.id).c;
    if (ev.capacity != null && count >= ev.capacity) return { code: 409, error: "Event is full" };
    try { db.prepare("INSERT INTO registrations (event_id,name,email) VALUES (?,?,?)").run(ev.id, name.trim(), email.toLowerCase()); }
    catch { return { code: 409, error: "This email is already registered" }; }
    return { code: 201 };
  });
  const r = tx();
  r.error ? res.status(r.code).json({ error: r.error }) : res.status(201).json({ ok: true });
});

app.listen(process.env.PORT || 4000, () => console.log("API running"));
