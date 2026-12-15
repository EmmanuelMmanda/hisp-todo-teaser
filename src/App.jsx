import { useEffect, useState } from "react";
import TodoList from "./components/TodoList/todoList";
import TodoModel from "./components/UI/model/todoModel";
import Icon from "./Icon";
import { fetchAllTodos } from "./api";
import { status, updated } from "./tasks";

const pageSize = 3;
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setLoading(true);
    fetchAllTodos(controller.signal)
      .then((list) => {
        if (!controller.signal.aborted)
          setTasks(list.sort((a, b) => updated(b.value) - updated(a.value)));
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setTasks([]);
        setError(
          err.constructor === Error
            ? err.message
            : "Could not load tasks. Check your connection.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision]);

  const filtered =
    filter === "All"
      ? tasks
      : tasks.filter((entry) => status(entry.value) === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const start = (current - 1) * pageSize;
  const filterBy = (value) => {
    setFilter(value);
    setPage(1);
    setDialog(null);
    setNotice("");
  };
  const refresh = (message = "") => {
    setNotice(message);
    setLoading(true);
    setRevision((n) => n + 1);
  };
  const saved = (message, task) => {
    if (task)
      filterBy(filter !== "All" && status(task) !== filter ? "All" : filter);
    setDialog(null);
    refresh(message);
  };

  return (
    <main className="shell">
      <header>
        <strong>
          <Icon name="clipboard" /> DHIS2 Todo
        </strong>
        <button
          className="icon"
          aria-label="Filter and refresh tasks"
          onClick={() => setDialog({ mode: "filter" })}
        >
          <Icon name="sliders" />
        </button>
      </header>
      <div className="heading">
        <h1>Tasks</h1>
        <button
          className="add"
          onClick={() => setDialog({ mode: "add" })}
          disabled={loading || !!error}
        >
          <span>
            <Icon name="plus" />
            Add task
          </span>
        </button>
      </div>
      {filter !== "All" && (
        <button className="clear" onClick={() => filterBy("All")}>
          {filter} <Icon name="close" />
        </button>
      )}
      <div role="status" className="notice">
        {notice}
      </div>
      {loading ? (
        <p className="muted" role="status">
          Loading tasks…
        </p>
      ) : error ? (
        <section className="box">
          <p role="alert">{error}</p>
          <button className="link" onClick={() => refresh(notice)}>
            Try again
          </button>
        </section>
      ) : !filtered.length ? (
        <section className="box">
          <p>{filter === "All" ? "No tasks yet." : "No matching tasks."}</p>
          {filter !== "All" && (
            <button className="link" onClick={() => filterBy("All")}>
              Show all tasks
            </button>
          )}
        </section>
      ) : (
        <>
          <TodoList
            data={filtered.slice(start, start + pageSize)}
            open={setDialog}
          />
          {pages > 1 && (
            <nav aria-label="Task pages">
              <span aria-live="polite">
                Page {current} of {pages}
              </span>
              {current > 1 && (
                <button className="link" onClick={() => setPage(current - 1)}>
                  <Icon name="prev" />
                  Previous
                </button>
              )}
              {current < pages && (
                <button className="link" onClick={() => setPage(current + 1)}>
                  Next <Icon name="next" />
                </button>
              )}
            </nav>
          )}
        </>
      )}
      {dialog && (
        <TodoModel
          {...dialog}
          filter={filter}
          onFilter={filterBy}
          onRefresh={() => {
            setDialog(null);
            refresh();
          }}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
    </main>
  );
}
