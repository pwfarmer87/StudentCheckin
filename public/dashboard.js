const statsEl = document.getElementById("stats");
const queueEl = document.getElementById("queue");
const filterEl = document.getElementById("filter");
const hideSeenEl = document.getElementById("hide-seen");
const updatedEl = document.getElementById("updated");

let currentFilter = "all";
let data = { entries: [], stats: {} };

filterEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  for (const b of filterEl.querySelectorAll("button")) b.classList.toggle("active", b === btn);
  render();
});
hideSeenEl.addEventListener("change", render);

async function load() {
  try {
    const res = await fetch("/api/queue");
    data = await res.json();
    render();
    updatedEl.textContent = `Updated ${new Date().toLocaleTimeString()}`;
  } catch {
    updatedEl.textContent = "Connection lost — retrying…";
  }
}

function fmtTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function renderStats() {
  statsEl.innerHTML = "";
  for (const type of ["General", "Education"]) {
    const s = data.stats[type] || { waiting: 0, seen: 0, total: 0 };
    const card = document.createElement("div");
    card.className = `stat-card ${type}`;
    card.innerHTML = `
      <div class="title">${type} Advisors</div>
      <div class="nums">
        <div><b>${s.waiting}</b><span>waiting</span></div>
        <div><b>${s.seen}</b><span>seen today</span></div>
        <div><b>${s.total}</b><span>total</span></div>
      </div>`;
    statsEl.appendChild(card);
  }
}

function render() {
  renderStats();
  let entries = data.entries;
  if (currentFilter !== "all") entries = entries.filter((e) => e.advisorType === currentFilter);
  if (hideSeenEl.checked) entries = entries.filter((e) => e.status !== "seen");

  if (entries.length === 0) {
    queueEl.innerHTML = `<div class="empty">No students in the queue.</div>`;
    return;
  }

  queueEl.innerHTML = "";
  for (const e of entries) {
    const row = document.createElement("div");
    row.className = `row ${e.status}`;
    const seen = e.status === "seen";
    row.innerHTML = `
      <div class="num">#${e.ticket}</div>
      <div class="who">
        <div class="name">${escapeHtml(e.name) || "<em>No name given</em>"}</div>
        <div class="meta">
          <span class="badge ${e.advisorType}">${e.advisorType}</span>
          &nbsp;checked in ${fmtTime(e.checkedInAt)}${seen ? ` · seen ${fmtTime(e.seenAt)}` : ""}
        </div>
      </div>
      <div class="actions">
        ${seen
          ? `<button class="action undo" data-act="waiting" data-id="${e.id}">↩ Undo</button>`
          : `<button class="action done" data-act="seen" data-id="${e.id}">✓ Mark seen</button>`}
        <button class="action del" data-act="delete" data-id="${e.id}">✕</button>
      </div>`;
    queueEl.appendChild(row);
  }
}

queueEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { act, id } = btn.dataset;
  if (act === "delete") {
    if (!confirm("Remove this student from today's list?")) return;
    await fetch(`/api/entries/${id}`, { method: "DELETE" });
  } else {
    await fetch(`/api/entries/${id}/${act}`, { method: "POST" });
  }
  load();
});

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

load();
setInterval(load, 4000); // keep the dashboard live
