import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Icon from "../../../Icon";
import { addNewTodo, deleteATodo, updateATodo } from "../../../api";
import { formatDate, isDone, newId } from "../../../tasks";

export default function TodoModel({
  mode,
  entry,
  filter,
  onFilter,
  onRefresh,
  onClose,
  onSaved,
}) {
  const [view, setView] = useState(mode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [id] = useState(() => entry?.key ?? newId());
  const existing = entry?.value;
  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [completed, setCompleted] = useState(isDone(existing ?? {}));
  const dialog = useRef();
  const heading = useRef();
  const editing = view === "edit" || view === "add";
  const dirty =
    title !== (existing?.title ?? "") ||
    description !== (existing?.description ?? "") ||
    completed !== isDone(existing ?? {});
  const close = () => {
    if (busy) return;
    if (view === "discard") return setView(existing ? "edit" : "add");
    if (
      (view === "actions" && (mode === "edit" || dirty)) ||
      (view === "delete" && mode === "edit")
    )
      return setView("edit");
    if (view === "delete" && dirty) return setView("edit");
    if (editing && dirty) return setView("discard");
    onClose();
  };
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    heading.current.focus();
    dialog.current.scrollTop = 0;
    setError("");
  }, [view]);

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (editing && !title.trim()) return setError("Enter a title.");
    setError("");
    setBusy(true);
    try {
      if (view === "delete") {
        await deleteATodo(id);
        onSaved("Task deleted.");
        return;
      }
      const now = new Date().toISOString();
      const task = {
        ...(existing || { created: now }),
        id: existing?.id ?? id,
        title: title.trim(),
        description,
        lastUpdated: now,
        completed:
          typeof existing?.completed === "boolean"
            ? completed
            : String(completed),
      };
      if (existing) await updateATodo(id, task);
      else await addNewTodo(task);
      onSaved(existing ? "Changes saved." : "Task added.", task);
    } catch (err) {
      setError(
        err.constructor === Error
          ? err.message
          : "Could not confirm the change. Check your connection and refresh the list.",
      );
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialogTitle"
      className={editing ? "editor" : "sheet"}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <button
          className="icon"
          aria-label="Back"
          onClick={close}
          disabled={busy}
        >
          <Icon name="back" />
        </button>
        <strong>DHIS2 Todo</strong>
        {view === "edit" && (
          <button
            className="icon"
            aria-label="Task actions"
            disabled={busy}
            onClick={() => setView("actions")}
          >
            <Icon name="more" />
          </button>
        )}
      </header>
      <h2 tabIndex={-1} ref={heading} id="dialogTitle">
        {
          {
            add: "Add task",
            edit: "Edit task",
            delete: "Delete task?",
            filter: "Show tasks",
            actions: existing?.title || "Task options",
            discard: "Discard changes?",
          }[view]
        }
      </h2>
      {view === "filter" && (
        <>
          <div className="options">
            {["All", "Not completed", "Completed"].map((label) => (
              <button
                key={label}
                aria-pressed={filter === label}
                onClick={() => onFilter(label)}
              >
                {label}
                {filter === label && <Icon name="check" />}
              </button>
            ))}
          </div>
          <button className="plain" onClick={onRefresh}>
            <Icon name="refresh" /> Refresh tasks
          </button>
        </>
      )}
      {view === "actions" && (
        <>
          <button className="plain" onClick={() => setView("edit")}>
            Edit task
          </button>
          <button className="plain danger" onClick={() => setView("delete")}>
            Delete task
          </button>
        </>
      )}
      {view === "discard" && (
        <>
          <button className="primary" onClick={close}>
            Keep editing
          </button>
          <button className="plain danger" onClick={onClose}>
            Discard changes
          </button>
        </>
      )}
      {(editing || view === "delete") && (
        <form onSubmit={save}>
          {editing ? (
            <>
              <label htmlFor="title">Title</label>
              <div className="field">
                <input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  disabled={busy}
                />
                <Icon name="clipboard" />
              </div>
              <label htmlFor="description">Description</label>
              <div className="field">
                <textarea
                  rows="1"
                  id="description"
                  disabled={busy}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <Icon name="book" />
              </div>
              <fieldset disabled={busy}>
                <legend>Status</legend>
                <div className="options">
                  {[false, true].map((value) => (
                    <label key={String(value)}>
                      <input
                        type="radio"
                        name="completed"
                        checked={completed === value}
                        onChange={() => setCompleted(value)}
                      />
                      {value ? "Completed" : "Not completed"}
                      {completed === value && <Icon name="check" />}
                    </label>
                  ))}
                </div>
              </fieldset>
              {existing && (
                <p className="muted">{formatDate(existing, "long")}</p>
              )}
            </>
          ) : (
            <p className="muted">{existing.title}</p>
          )}
          {error && <p role="alert">{error}</p>}
          <button
            type="submit"
            className={view === "delete" ? "primary remove" : "primary"}
            disabled={busy}
          >
            {busy
              ? "Please wait…"
              : view === "delete"
                ? "Delete task"
                : existing
                  ? "Save changes"
                  : "Add task"}
          </button>
          <button
            type="button"
            className="plain"
            onClick={close}
            disabled={busy}
          >
            Cancel
          </button>
        </form>
      )}
    </dialog>
  );
}
TodoModel.propTypes = {
  mode: PropTypes.string.isRequired,
  entry: PropTypes.object,
  filter: PropTypes.string.isRequired,
  onFilter: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};
