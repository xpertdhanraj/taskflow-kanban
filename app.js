const express = require("express");
const path = require("path");
const { TaskStore, validate } = require("./store");

function createApp({ dataFile = path.join(__dirname, "data", "tasks.json") } = {}) {
  const app = express();
  const store = new TaskStore(dataFile);

  app.use(express.json());
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/api/health", (req, res) => res.json({ status: "ok" }));

  app.get("/api/tasks", (req, res) => {
    let tasks = store.all();
    const { status, q } = req.query;
    if (status) tasks = tasks.filter((t) => t.status === status);
    if (q) {
      const needle = String(q).toLowerCase();
      tasks = tasks.filter((t) => (t.title + " " + t.description).toLowerCase().includes(needle));
    }
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const errors = validate(req.body || {});
    if (errors.length) return res.status(400).json({ errors });
    res.status(201).json(store.create(req.body));
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const errors = validate(req.body || {}, { partial: true });
    if (errors.length) return res.status(400).json({ errors });
    const task = store.update(req.params.id, req.body);
    if (!task) return res.status(404).json({ errors: ["task not found"] });
    res.json(task);
  });

  app.delete("/api/tasks/:id", (req, res) => {
    if (!store.remove(req.params.id)) return res.status(404).json({ errors: ["task not found"] });
    res.status(204).end();
  });

  app.get("/api/stats", (req, res) => {
    const tasks = store.all();
    const byStatus = { todo: 0, "in-progress": 0, done: 0 };
    tasks.forEach((t) => byStatus[t.status]++);
    const completion = tasks.length ? Math.round((byStatus.done / tasks.length) * 100) : 0;
    res.json({ total: tasks.length, byStatus, completion });
  });

  return app;
}

module.exports = { createApp };
