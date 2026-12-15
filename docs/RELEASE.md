# DHIS2 Todo 1.1.0-qa.1

**Source prerelease for local review.** This is the React web client, not an Android package or a hosted DHIS2 service.

- Task cards show progress and update dates. Choose a card to edit it. Filter by completion, refresh, or move through pages without fixed page numbers.
- The same form handles new tasks and edits. Changes stay in the form when a request fails. Back asks before discarding edits. Deletion requires confirmation.
- Requests use a same-origin session. No sign-in details are bundled. Follow the [migration guide](INTEGRATION.md) before connecting a server.

## Reproduce the browser checks

Use Node.js 24. With the default datastore path and an unused local port 4773, start a new review session:

```sh
npm ci
npm run lint
npm run build
npm run review
```

In a second terminal at the project root, install the browser test tools locally if needed:

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
```

Set `CHROMIUM_PATH` if using a specific installed Chromium binary. The test refreshes the images in `captures/`. Use only the local QA server. Restart it to reset records after an interrupted run.

The browser suite exercises create, edit, complete, reload, filter, pagination, cancellation, confirmed deletion, denied read and write requests, and an HTTP success response that reports failure. It checks the bundled font and viewport overflow and rejects external network calls and static authorization headers. The QA records are synthetic and reset when the server stops.

| CSS viewport | List | Editor |
| --- | --- | --- |
| 320 × 900 | [List](../captures/list-320.png) | [Editor](../captures/edit-320.png) |
| 390 × 810 | [List](../captures/list-390.png) | [Editor](../captures/edit-390.png) |
| 768 × 900 | [List](../captures/list-768.png) | [Editor](../captures/edit-768.png) |
| 1440 × 900 | [List](../captures/list-1440.png) | [Editor](../captures/edit-1440.png) |

Browser emulation is not a physical-device test. No live data, real role assignments, Windows launcher, production login or external DHIS2 installation were tested here.
