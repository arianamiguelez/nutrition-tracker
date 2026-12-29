export function EditButton({ label, onClick }) {
  return (
    <button className="meal-icon-btn" onClick={onClick} aria-label={label} title="Edit">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19 4 20z" />
        <path d="M14.5 6l3.5 3.5" />
      </svg>
    </button>
  );
}

export function DeleteButton({ label, onClick }) {
  return (
    <button className="meal-icon-btn delete" onClick={onClick} aria-label={label} title="Delete">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}
