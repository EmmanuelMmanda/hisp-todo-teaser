# DHIS2 Todo

A task list for an existing DHIS2 datastore. Record the work, add a note and mark the task complete. Open a task to change it, or use **•••** to delete it after confirmation.

[![View on GitHub](https://img.shields.io/badge/View%20on%20GitHub-black.svg?logo=github&style=flat-square)](https://github.com/EmmanuelMmanda/hisp-todo-teaser)
[![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![API](https://img.shields.io/badge/API-v1.0-green)](docs/INTEGRATION.md)

| Task list | Edit a task |
| :---: | :---: |
| <img src="captures/list-390.png" width="320" alt="Three example tasks with completion status and update dates"> | <img src="captures/edit-390.png" width="320" alt="Task editor with title, description and both completion options"> |

These are browser captures from the local review, using sample tasks. [Tablet list](captures/list-768.png) · [Tablet editor](captures/edit-768.png) · [Desktop list](captures/list-1440.png) · [Desktop editor](captures/edit-1440.png)

## Try it locally

Use Node.js 24 and npm. From a clean checkout of this repository:

```sh
npm ci
npm run build
npm run review
```

Open **http://127.0.0.1:4773** on this computer. On Windows, after building, you can also double-click **Open review.cmd**. The review needs no sign-in. It serves the compiled app with a loopback-only test API. Use sample data only. Stop with **Ctrl+C** to clear the session.

1. Open **Prepare facility report**. Choose **Completed**, then **Save changes**.
2. Refresh the browser. Open the filter at the top right and choose **Completed**. The task should still be there.
3. Choose **Add task**, enter a title and save. Use **•••** to edit or remove it. Cancel once to keep it, then confirm to remove it.

## Connect a DHIS2 server

The source uses a session on the same origin as the app. A server must authenticate the person and enforce permissions. The review server is not a production backend.

[Deployment, migration and API contract](docs/INTEGRATION.md) · [Browser checks and release notes](docs/RELEASE.md)

## Source map

| Path | Responsibility |
| --- | --- |
| `src/App.jsx` | Load, filter, paginate and refresh the list |
| `src/components/TodoList` | Task cards and actions |
| `src/components/UI/model` | Add, edit, confirm deletion and protect unsaved changes |
| `src/api.jsx` | Same-origin datastore requests and response validation |
| `qa/` | Isolated sample API and browser checks |
