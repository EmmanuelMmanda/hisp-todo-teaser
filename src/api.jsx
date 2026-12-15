// Serve alongside DHIS2 or behind an authenticated same-origin gateway.
// The session and permissions belong to the server, never to the bundle.
const namespace =
  import.meta.env.VITE_DHIS2_DATASTORE_PATH ||
  "/dhis2/api/dataStore/tasks";
const size = 50;

async function request(suffix, method = "GET", task, signal) {
  if (
    !/^\/(?:[\w-]+\/)*api\/dataStore\/[\w.-]+$/.test(namespace) ||
    /\/\.{1,2}$/.test(namespace)
  ) {
    throw new Error("Check the DHIS2 task address.");
  }
  const timeout = new AbortController();
  const stop = () => timeout.abort();
  signal?.addEventListener("abort", stop, { once: true });
  const timer = setTimeout(stop, 15000);
  try {
    const response = await fetch(namespace + suffix, {
      method,
      signal: timeout.signal,
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      headers: task
        ? { "Content-Type": "application/json", Accept: "application/json" }
        : { Accept: "application/json" },
      body: task ? JSON.stringify(task) : undefined,
    });
    if (response.status === 401)
      throw new Error("Sign in to DHIS2, then try again.");
    if (response.status === 403)
      throw new Error("Your DHIS2 account cannot perform this action.");
    if (response.status === 409)
      throw new Error(
        "The task changed. Refresh the list before trying again.",
      );
    if (!response.ok || response.status === 202)
      throw new Error("DHIS2 did not confirm this request.");
    if (method !== "GET" && response.status === 204) return;
    const body = await response.text();
    if (!body && method === "DELETE") return;
    if (!response.headers.get("content-type")?.includes("application/json"))
      throw new Error("Check your DHIS2 connection.");
    const data = JSON.parse(body);
    if (method !== "GET" && data?.status !== "OK")
      throw new Error("DHIS2 did not confirm this change.");
    return data;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}

export async function fetchAllTodos(signal) {
  const items = new Map();
  for (let page = 1; ; page++) {
    const { entries, pager } = await request(
      `?fields=.&page=${page}&pageSize=${size}`,
      "GET",
      undefined,
      signal,
    );
    if (!Array.isArray(entries))
      throw new Error("DHIS2 returned an invalid task list.");
    for (const entry of entries) {
      if (
        typeof entry?.key !== "string" ||
        !entry.key ||
        /^\.{1,2}$/.test(entry.key) ||
        typeof entry.value?.title !== "string" ||
        items.has(entry.key)
      ) {
        throw new Error("Check the task data in DHIS2 and refresh.");
      }
      items.set(entry.key, entry);
    }
    if (
      !entries.length ||
      (pager?.pageCount
        ? page >= pager.pageCount
        : entries.length < (pager?.pageSize || size))
    )
      break;
    if (signal.aborted) throw new Error("Cancelled");
  }
  return [...items.values()];
}

export const addNewTodo = (task) =>
  request("/" + encodeURIComponent(task.id), "POST", task);
export const updateATodo = (key, task) =>
  request("/" + encodeURIComponent(key), "PUT", task);
export const deleteATodo = (key) =>
  request("/" + encodeURIComponent(key), "DELETE");
