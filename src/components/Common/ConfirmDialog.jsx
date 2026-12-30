export default function ConfirmDialog({ title, message, onCancel, onConfirm }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onCancel}>
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onMouseDown={(event) => event.stopPropagation()}>
        <h2 id="dialog-title">{title}</h2>
        <p>{message}</p>
        <div className="dialog-actions">
          <button className="button-secondary" onClick={onCancel}>Cancel</button>
          <button className="button-danger" onClick={onConfirm}>Delete</button>
        </div>
      </section>
    </div>
  )
}
