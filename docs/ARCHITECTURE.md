# Architecture notes

- **client**: React single-page app. `src/services/api.js` is the only file that calls the backend.
- **server**: `src/routes/crud.js` is an owner-only CRUD factory used for notes, expenses, plans, jobs, projects, etc.
  `src/routes/ai.js` forwards allow-listed AI tasks to the FastAPI service. `src/routes/info.js` wraps free public APIs with caching.
- **ai-service**: `app/routers/tasks.py` holds one endpoint per AI feature, `app/services/ollama_client.py` talks to Ollama.
- **Real-time**: Socket.IO sends a private notification to the user's room when data is added.
