// Simple JSON-file storage layer. Keeps the project dependency-free
// (no database server needed) while still persisting tasks between restarts.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const STATUSES = ["todo", "in-progress", "done"];
const PRIORITIES = ["low", "medium", "high"];

class TaskStore {
  constructor(file) {
    this.file = file;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (!fs.existsSync(file)) this.#write(TaskStore.seed());
  }

  static seed() {
    const now = new Date().toISOString();
    return [
      { id: crypto.randomUUID(), title: "Design database schema", description: "Plan tables for users and tasks", status: "done", priority: "high", createdAt: now },
      { id: crypto.randomUUID(), title: "Build REST API", description: "CRUD endpoints with validation", status: "in-progress", priority: "high", createdAt: now },
      { id: crypto.randomUUID(), title: "Write unit tests", description: "Cover the API with node:test", status: "todo", priority: "medium", createdAt: now },
      { id: crypto.randomUUID(), title: "Deploy to Render", description: "", status: "todo", priority: "low", createdAt: now },
    ];
  }

  #read() {
    return JSON.parse(fs.readFileSync(this.file, "utf8"));
  }

  #write(tasks) {
    fs.writeFileSync(this.file, JSON.stringify(tasks, null, 2));
  }

  all() {
    return this.#read();
  }

  create({ title, description = "", status = "todo", priority = "medium" }) {
    const task = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      createdAt: new Date().toISOString(),
    };
    const tasks = this.#read();
    tasks.push(task);
    this.#write(tasks);
    return task;
  }

  update(id, changes) {
    const tasks = this.#read();
    const task = tasks.find((t) => t.id === id);
    if (!task) return null;
    for (const key of ["title", "description", "status", "priority"]) {
      if (changes[key] !== undefined) task[key] = typeof changes[key] === "string" ? changes[key].trim() : changes[key];
    }
    task.updatedAt = new Date().toISOString();
    this.#write(tasks);
    return task;
  }

  remove(id) {
    const tasks = this.#read();
    const next = tasks.filter((t) => t.id !== id);
    if (next.length === tasks.length) return false;
    this.#write(next);
    return true;
  }
}

function validate(body, { partial = false } = {}) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) errors.push("title is required");
    else if (body.title.trim().length > 120) errors.push("title must be 120 characters or less");
  }
  if (body.description !== undefined && typeof body.description !== "string") errors.push("description must be a string");
  if (body.status !== undefined && !STATUSES.includes(body.status)) errors.push(`status must be one of: ${STATUSES.join(", ")}`);
  if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) errors.push(`priority must be one of: ${PRIORITIES.join(", ")}`);
  return errors;
}

module.exports = { TaskStore, validate, STATUSES, PRIORITIES };
