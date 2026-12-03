const api = {
  async list() { return (await fetch("/api/tasks")).json(); },
  async stats() { return (await fetch("/api/stats")).json(); },
  async create(task) { return request("POST", "/api/tasks", task); },
  async update(id, changes) { return request("PATCH", `/api/tasks/${id}`, changes); },
  async remove(id) { return request("DELETE", `/api/tasks/${id}`); },
};

async function request(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ errors: ["Request failed"] }));
    throw new Error(data.errors.join(", "));
  }
  return res.status === 204 ? null : res.json();
}

const errorEl = document.getElementById("error");
const searchEl = document.getElementById("search");
let tasks = [];

function showError(msg) {
  errorEl.textContent = msg;
  setTimeout(() => (errorEl.textContent = ""), 3000);
}

function cardFor(task) {
  const card = document.createElement("article");
  card.className = "card";
  card.draggable = true;
  card.dataset.id = task.id;
  card.dataset.priority = task.priority;
  const h3 = document.createElement("h3");
  h3.textContent = task.title;
  card.appendChild(h3);
  if (task.description) {
    const p = document.createElement("p");
    p.textContent = task.description;
    card.appendChild(p);
  }
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.innerHTML = `<span>${task.priority} priority</span>`;
  const del = document.createElement("button");
  del.className = "delete";
  del.textContent = "✕";
  del.title = "Delete task";
  del.onclick = async () => {
    try { await api.remove(task.id); await refresh(); } catch (e) { showError(e.message); }
  };
  meta.appendChild(del);
  card.appendChild(meta);
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", task.id);
    card.classList.add("dragging");
  });
  card.addEventListener("dragend", () => card.classList.remove("dragging"));
  return card;
}

function render() {
  const q = searchEl.value.trim().toLowerCase();
  document.querySelectorAll(".column").forEach((col) => {
    const list = col.querySelector(".list");
    const items = tasks.filter(
      (t) => t.status === col.dataset.status && (t.title + " " + t.description).toLowerCase().includes(q)
    );
    list.replaceChildren(...items.map(cardFor));
    col.querySelector(".count").textContent = items.length;
  });
}

async function refresh() {
  [tasks] = await Promise.all([api.list()]);
  render();
  const s = await api.stats();
  document.getElementById("progress-fill").style.width = s.completion + "%";
  document.getElementById("progress-text").textContent = `${s.completion}% done`;
}

document.querySelectorAll(".column").forEach((col) => {
  col.addEventListener("dragover", (e) => { e.preventDefault(); col.classList.add("over"); });
  col.addEventListener("dragleave", () => col.classList.remove("over"));
  col.addEventListener("drop", async (e) => {
    e.preventDefault();
    col.classList.remove("over");
    const id = e.dataTransfer.getData("text/plain");
    try { await api.update(id, { status: col.dataset.status }); await refresh(); } catch (err) { showError(err.message); }
  });
});

document.getElementById("task-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("title");
  const description = document.getElementById("description");
  try {
    await api.create({ title: title.value, description: description.value, priority: document.getElementById("priority").value });
    title.value = "";
    description.value = "";
    await refresh();
  } catch (err) { showError(err.message); }
});

searchEl.addEventListener("input", render);
refresh();
