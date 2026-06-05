// Simple JSON-file backed data store for the check-in queue.
// No native dependencies, plain CommonJS so it runs on old and new Node alike.
const { readFileSync, writeFileSync, existsSync, mkdirSync } = require("fs");
const { join } = require("path");

const DATA_DIR = join(__dirname, "data");
const DATA_FILE = join(DATA_DIR, "checkins.json");

const ADVISOR_TYPES = ["General", "Education"];

function todayKey(date) {
  // Local-time YYYY-MM-DD so numbers reset at local midnight.
  date = date || new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function load() {
  if (!existsSync(DATA_FILE)) return { entries: [] };
  try {
    return JSON.parse(readFileSync(DATA_FILE, "utf8"));
  } catch (e) {
    return { entries: [] };
  }
}

function save(state) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(DATA_FILE, JSON.stringify(state, null, 2));
}

let state = load();
let nextId = state.entries.reduce((max, e) => Math.max(max, e.id), 0) + 1;

// Ticket numbers restart at 1 each day, tracked per advisor type so a
// General student and an Education student can both be "#1" for the day.
function nextTicket(day, advisorType) {
  const todays = state.entries.filter(
    (e) => e.day === day && e.advisorType === advisorType
  );
  return todays.reduce((max, e) => Math.max(max, e.ticket), 0) + 1;
}

function addCheckin({ name, advisorType }) {
  if (!ADVISOR_TYPES.includes(advisorType)) {
    throw new Error("Invalid advisor type");
  }
  const day = todayKey();
  const entry = {
    id: nextId++,
    ticket: nextTicket(day, advisorType),
    name: (name || "").trim(),
    advisorType,
    day,
    status: "waiting", // waiting | seen
    checkedInAt: new Date().toISOString(),
    seenAt: null,
  };
  state.entries.push(entry);
  save(state);
  return entry;
}

function getToday() {
  const day = todayKey();
  return state.entries
    .filter((e) => e.day === day)
    .sort((a, b) => a.checkedInAt.localeCompare(b.checkedInAt));
}

function setStatus(id, status) {
  const entry = state.entries.find((e) => e.id === Number(id));
  if (!entry) return null;
  entry.status = status === "seen" ? "seen" : "waiting";
  entry.seenAt = entry.status === "seen" ? new Date().toISOString() : null;
  save(state);
  return entry;
}

function removeEntry(id) {
  const idx = state.entries.findIndex((e) => e.id === Number(id));
  if (idx === -1) return false;
  state.entries.splice(idx, 1);
  save(state);
  return true;
}

function stats() {
  const todays = getToday();
  const byType = {};
  for (const type of ADVISOR_TYPES) {
    const list = todays.filter((e) => e.advisorType === type);
    byType[type] = {
      waiting: list.filter((e) => e.status === "waiting").length,
      seen: list.filter((e) => e.status === "seen").length,
      total: list.length,
    };
  }
  return byType;
}

module.exports = {
  ADVISOR_TYPES,
  addCheckin,
  getToday,
  setStatus,
  removeEntry,
  stats,
};
