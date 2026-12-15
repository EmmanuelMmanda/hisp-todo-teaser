import PropTypes from "prop-types";

const paths = {
  clipboard: "M9 5H4v17h16V5h-5 M9 3h6v4H9z M8 12h8m-8 4h5",
  book: "M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1ZM12 6v15",
  sliders: "M3 7h4m4 0h10M7 5h4v4H7zM3 17h10m4 0h4m-8-2h4v4h-4z",
  more: "M5 12h.5m6.25 0h.5m6.25 0h.5",
  plus: "M12 4v16M4 12h16",
  back: "M21 12H3m7-7-7 7 7 7",
  next: "M9 5l7 7-7 7",
  prev: "M15 5l-7 7 7 7",
  check: "M4 13l5 5L20 6",
  close: "M6 6l12 12M6 18 18 6",
  refresh: "M20 10a8 8 0 1 0 0 5M20 4v6h-6",
};
export default function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "more" ? 2.4 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
Icon.propTypes = { name: PropTypes.oneOf(Object.keys(paths)).isRequired };
