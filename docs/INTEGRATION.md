# Connecting DHIS2 Todo

## Before upgrading

This revision uses the current user's server session. It does not sign in with a shared account. Retire any previous shared access through the service owner. Replacing frontend files alone does not invalidate older access.

Choose the **existing** datastore namespace for the installation. Do not copy tasks into a new namespace just to match the example below. The default path, `/dhis2/api/dataStore/tasks`, is also used by the isolated review. No schema migration runs on startup.

## Configure an authorized staging instance

1. Serve the app at the root of an HTTPS origin. Route the chosen datastore path on that same origin to the DHIS2 service. Keep redirects and frontend fallback pages out of API responses.
2. Require a signed-in session before serving the app. The server must enforce access to the namespace and each operation, protect state changes against CSRF, and set secure session cookie policies. This client does not provide its own accounts or enforce server roles.
3. Set `VITE_DHIS2_DATASTORE_PATH` to a **path**, not a full URL. Vite settings are visible in the browser. Never put a password, token or connection string in them. For example, in a local `.env.production.local`:

   ```dotenv
   VITE_DHIS2_DATASTORE_PATH=/dhis2/api/dataStore/tasks
   ```

4. Run `npm ci`, `npm run lint` and `npm run build`. Deploy only `dist/` behind the authenticated gateway. Do not expose a development server, the source tree or the QA server. Start with a dedicated test namespace and disposable tasks.
5. Confirm authorized reads, creates, edits and deletions. Confirm a read-only user cannot write, an unauthorized user cannot access the list, and expired sessions require sign-in. Verify server-side CSRF controls and actual response formats before deployment. If the gateway requires a CSRF header, implement and test its documented token exchange first.

## Datastore contract

Paths below are relative to the configured namespace. The compatibility badge in the README refers to the original app contract, not a DHIS2 server version.

| Operation | Request | Expected result |
| --- | --- | --- |
| List | `GET ?fields=.&page=N&pageSize=50` | JSON with `entries` containing `key` and `value`; optional `pager.pageCount` and `pager.pageSize` |
| Create | `POST /{key}` | A new task, with a client-generated key |
| Save | `PUT /{key}` | Updated task under the original key |
| Delete | `DELETE /{key}` | Confirmed removal |

A write must return a successful response with JSON `status: "OK"`, HTTP 204, or an empty success response for deletion. HTTP 202 is not final confirmation. The list refreshes after a confirmed change. A failed refresh does not mean the write failed.

Task values contain `id`, `title`, `description`, `completed`, `created` and `lastUpdated`. Edits retain existing metadata and the original completion format (boolean or legacy string). Titles cannot be blank. Use task descriptions only, not patient information.

## Limits and recovery

The browser loads the small task namespace in batches before filtering and displaying three tasks per page. This is not server-side search. Test workload and concurrent changes before using large or shared namespaces. There is no offline write queue or automatic merge.

If a connection drops during a write, check the list after reconnecting before submitting again. A 401 requires sign-in, 403 requires the appropriate account permissions, and 409 calls for a refresh before editing again. Keep the last verified **session-based** build and gateway configuration for rollback. Do not restore older browser credentials.
