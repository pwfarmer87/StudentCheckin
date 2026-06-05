const nameInput = document.getElementById("name");
const choices = document.getElementById("type-choices");
const submitBtn = document.getElementById("submit");
const formCard = document.getElementById("form-card");
const ticketCard = document.getElementById("ticket-card");

let selectedType = null;

function refreshSubmit() {
  const hasName = nameInput.value.trim().length > 0;
  submitBtn.disabled = !(hasName && selectedType);
}

nameInput.addEventListener("input", refreshSubmit);

choices.addEventListener("click", (e) => {
  const choice = e.target.closest(".type-choice");
  if (!choice) return;
  selectedType = choice.dataset.type;
  for (const el of choices.querySelectorAll(".type-choice")) {
    el.classList.remove("sel-General", "sel-Education");
  }
  choice.classList.add(`sel-${selectedType}`);
  refreshSubmit();
});

submitBtn.addEventListener("click", async () => {
  if (!selectedType || !nameInput.value.trim()) return;
  submitBtn.disabled = true;
  try {
    const res = await fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameInput.value,
        advisorType: selectedType,
      }),
    });
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({}));
      alert(error || "Something went wrong. Please ask the front desk.");
      submitBtn.disabled = false;
      return;
    }
    const entry = await res.json();
    showTicket(entry);
  } catch {
    alert("Could not reach the server. Please ask the front desk.");
    submitBtn.disabled = false;
  }
});

function showTicket(entry) {
  document.getElementById("ticket-number").textContent = `#${entry.ticket}`;
  const typeBadge = document.getElementById("ticket-type");
  typeBadge.textContent = `${entry.advisorType} Advisor`;
  typeBadge.className = `badge ${entry.advisorType}`;
  document.getElementById("ticket-name").textContent = entry.name
    ? `Thanks, ${entry.name}. Please have a seat.`
    : "Please have a seat.";
  formCard.style.display = "none";
  ticketCard.style.display = "block";
}

document.getElementById("again").addEventListener("click", () => {
  nameInput.value = "";
  selectedType = null;
  refreshSubmit();
  for (const el of choices.querySelectorAll(".type-choice")) {
    el.classList.remove("sel-General", "sel-Education");
  }
  ticketCard.style.display = "none";
  formCard.style.display = "block";
  nameInput.focus();
});
