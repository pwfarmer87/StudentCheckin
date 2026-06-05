import express from "express";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ADVISOR_TYPES,
  addCheckin,
  getToday,
  setStatus,
  removeEntry,
  stats,
} from "./store.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(join(__dirname, "public")));

// --- API ---

app.get("/api/advisor-types", (_req, res) => {
  res.json(ADVISOR_TYPES);
});

app.post("/api/checkin", (req, res) => {
  const { name, advisorType } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: "Please enter the student's name." });
  }
  if (!ADVISOR_TYPES.includes(advisorType)) {
    return res.status(400).json({ error: "Please choose an advisor type." });
  }
  const entry = addCheckin({ name, advisorType });
  res.status(201).json(entry);
});

app.get("/api/queue", (_req, res) => {
  res.json({ entries: getToday(), stats: stats() });
});

app.post("/api/entries/:id/seen", (req, res) => {
  const entry = setStatus(req.params.id, "seen");
  if (!entry) return res.status(404).json({ error: "Not found" });
  res.json(entry);
});

app.post("/api/entries/:id/waiting", (req, res) => {
  const entry = setStatus(req.params.id, "waiting");
  if (!entry) return res.status(404).json({ error: "Not found" });
  res.json(entry);
});

app.delete("/api/entries/:id", (req, res) => {
  const ok = removeEntry(req.params.id);
  if (!ok) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Student Check-in running at http://localhost:${PORT}`);
  console.log(`  Student kiosk:    http://localhost:${PORT}/`);
  console.log(`  Advisor dashboard: http://localhost:${PORT}/dashboard.html`);
});
