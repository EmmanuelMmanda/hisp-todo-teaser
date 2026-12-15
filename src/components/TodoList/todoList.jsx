import PropTypes from "prop-types";
import Icon from "../../Icon";
import { formatDate, isDone, status } from "../../tasks";

export default function TodoList({ data, open }) {
  return (
    <ul className="cards">
      {data.map((entry) => {
        const { key, value } = entry;
        const title = value.title.trim() || "Untitled task";
        return (
          <li className="box task" key={key}>
            <h2>
              <button onClick={() => open({ mode: "edit", entry })}>
                {title}
              </button>
            </h2>
            <button
              className="icon actions"
              aria-label={"Options for " + title}
              onClick={() => open({ mode: "actions", entry })}
            >
              <Icon name="more" />
            </button>
            {typeof value.description === "string" && (
              <p>{value.description}</p>
            )}
            <div className="meta">
              <span className={isDone(value) ? "badge done" : "badge"}>
                {status(value)}
              </span>
              <span>{formatDate(value)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
TodoList.propTypes = {
  data: PropTypes.array.isRequired,
  open: PropTypes.func.isRequired,
};
