import { createServer } from "node:http";
import { access, readFile } from "node:fs/promises";
import { extname } from "node:path";
import { execFile } from "node:child_process";

try {
  await access(new URL("../dist/index.html", import.meta.url));
} catch {
  console.error("Build the app first: npm ci, then npm run build.");
  process.exit(1);
}

const base = "http://127.0.0.1:4773";
const path = "/dhis2/api/dataStore/tasks";
const demo = [
  ["Prepare facility report", "Check the monthly submission."],
  ["Review data entries", "Verify the latest submitted records."],
  ["Prepare meeting notes", "Update the action list."],
  ["Check reporting calendar", "Confirm next week’s deadlines."],
  ["Review training slides", "Double-check the workshop schedule."],
  ["Update contact list", ""],
  ["Send agenda", "Include the revised timetable."],
];
const tasks = new Map(
  demo.map(([title, description], i) => {
    const id = "Task-" + (i + 1);
    const date = new Date(Date.UTC(2026, 10, 6 - i, 10)).toISOString();
    return [
      id,
      {
        id,
        title,
        description,
        created: date,
        lastUpdated: date,
        completed: i === 1 ? true : "false",
      },
    ];
  }),
);
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};
const server = createServer(async (req, res) => {
  const json = (code, obj) =>
    res
      .writeHead(code, { "Content-Type": "application/json" })
      .end(JSON.stringify(obj));
  try {
    if (
      req.headers.host !== "127.0.0.1:4773" ||
      (req.headers.origin && req.headers.origin !== base)
    )
      return json(403, {});
    const url = new URL(req.url, base);
    const name = url.pathname;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    );
    if (name === path && req.method === "GET") {
      const page = Number(url.searchParams.get("page"));
      const size = Number(url.searchParams.get("pageSize"));
      const entries = [...tasks]
        .slice((page - 1) * size, page * size)
        .map(([key, value]) => ({ key, value }));
      return json(200, {
        entries,
        pager: {
          page,
          pageSize: size,
          pageCount: Math.ceil(tasks.size / size),
        },
      });
    }
    if (name.startsWith(path + "/")) {
      const key = name.slice(path.length + 1);
      if (!/^[a-zA-Z0-9_-]+$/.test(key) || req.headers.origin !== base)
        return json(403, {});
      if (req.method === "DELETE")
        return json(tasks.delete(key) ? 200 : 404, { status: "OK" });
      if (
        !["POST", "PUT"].includes(req.method) ||
        !req.headers["content-type"]?.includes("application/json")
      )
        return json(405, {});
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 20000) return json(413, {});
      }
      const task = JSON.parse(body);
      if (!task.title || key !== task.id) return json(400, {});
      if (tasks.has(key) !== (req.method === "PUT")) return json(409, {});
      tasks.set(key, task);
      return json(req.method === "POST" ? 201 : 200, { status: "OK" });
    }
    const file = name === "/" ? "/index.html" : name;
    if (
      !/^\/(?:assets\/)?[\w.-]+$/.test(file) ||
      !mime[extname(file)] ||
      req.method !== "GET"
    )
      return json(404, {});
    const data = await readFile(new URL("../dist" + file, import.meta.url));
    res.writeHead(200, { "Content-Type": mime[extname(file)] }).end(data);
  } catch {
    json(400, {});
  }
});
server.listen(4773, "127.0.0.1", () => {
  console.log("DHIS2 Todo • isolated review, sample records only:", base);
  if (process.argv.includes("--open") && process.platform === "win32") {
    execFile("explorer.exe", [base], () => {});
  }
});
