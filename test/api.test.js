const { test, before, after } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createApp } = require("../app");

let server, base, dir;

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "taskflow-"));
  const app = createApp({ dataFile: path.join(dir, "tasks.json") });
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

const json = (method, body) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("health check responds", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.deepStrictEqual(await res.json(), { status: "ok" });
});

test("starts with seed tasks", async () => {
  const tasks = await (await fetch(`${base}/api/tasks`)).json();
  assert.strictEqual(tasks.length, 4);
});

test("creates, updates and deletes a task", async () => {
  let res = await fetch(`${base}/api/tasks`, json("POST", { title: "  Learn Docker  ", priority: "high" }));
  assert.strictEqual(res.status, 201);
  const task = await res.json();
  assert.strictEqual(task.title, "Learn Docker");
  assert.strictEqual(task.status, "todo");

  res = await fetch(`${base}/api/tasks/${task.id}`, json("PATCH", { status: "done" }));
  assert.strictEqual((await res.json()).status, "done");

  res = await fetch(`${base}/api/tasks/${task.id}`, { method: "DELETE" });
  assert.strictEqual(res.status, 204);

  res = await fetch(`${base}/api/tasks/${task.id}`, { method: "DELETE" });
  assert.strictEqual(res.status, 404);
});

test("rejects invalid input", async () => {
  let res = await fetch(`${base}/api/tasks`, json("POST", { title: "" }));
  assert.strictEqual(res.status, 400);
  res = await fetch(`${base}/api/tasks`, json("POST", { title: "x", status: "blocked" }));
  assert.strictEqual(res.status, 400);
});

test("filters by search query and reports stats", async () => {
  const found = await (await fetch(`${base}/api/tasks?q=api`)).json();
  assert.ok(found.every((t) => (t.title + t.description).toLowerCase().includes("api")));
  const stats = await (await fetch(`${base}/api/stats`)).json();
  assert.strictEqual(stats.total, 4);
  assert.strictEqual(stats.byStatus.done, 1);
  assert.strictEqual(stats.completion, 25);
});
