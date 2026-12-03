# 🗂️ TaskFlow · Full-Stack Kanban Board

A Trello-style task manager with a **Node.js + Express REST API** and a **vanilla JavaScript** drag-and-drop frontend.

![TaskFlow screenshot](docs/screenshot.png)

## ✨ Features
- Three-column Kanban board (To Do → In Progress → Done) with **drag & drop**
- Create and delete tasks, set priority (colour-coded), live search
- Progress bar powered by a `/api/stats` endpoint
- Input validation with clear error messages
- Data is saved to a JSON file, so you don't need to set up a database
- Automated API tests with Node's built-in test runner

## 🛠 Tech Stack
`Node.js` · `Express` · `REST API` · `HTML5 Drag & Drop` · `CSS Grid` · `node:test`

## 🚀 Run it locally
```bash
npm install
npm start          # http://localhost:3000
npm test           # runs the API tests
```

## 📡 API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks?status=todo&q=api` | List tasks (optional filter and search) |
| POST | `/api/tasks` | Create `{ title, description?, priority?, status? }` |
| PATCH | `/api/tasks/:id` | Update any field |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/stats` | Totals per column and % complete |

## 📁 Structure
```
app.js        Express app and routes (exported for tests)
store.js      JSON-file storage and validation
server.js     Entry point
public/       Frontend (HTML, CSS, JS)
test/         API tests
```

**Author:** [Dhanraj Kumar](https://github.com/xpertdhanraj)
