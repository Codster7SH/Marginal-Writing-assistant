import './SuggestionsPanel.css'

export default function SuggestionsPanel({
  suggestions,
  activeId,
  onHover,
  onAccept,
  onDismiss,
  grammarLoading,
  toneLoading,
  toneEnabled,
  toneError,
}) {
  return (
    <aside className="panel">
      <div className="panel-header">
        <h2>Margin notes</h2>
        <span className="panel-count">{suggestions.length}</span>
      </div>

      {grammarLoading && <p className="panel-status">Checking grammar…</p>}
      {toneLoading && <p className="panel-status">Reading for academic tone…</p>}
      {toneError && <p className="panel-status panel-error">{toneError}</p>}

      {!grammarLoading && !toneLoading && suggestions.length === 0 && (
        <p className="panel-empty">
          {toneEnabled
            ? 'No notes yet. Keep writing — clean sentences earn a quiet margin.'
            : 'No grammar notes yet. Add a Claude API key above to also get academic tone notes.'}
        </p>
      )}

      <ul className="panel-list">
        {suggestions.map((s) => (
          <li
            key={s.id}
            className={`note note-${s.type} ${activeId === s.id ? 'note-active' : ''}`}
            onMouseEnter={() => onHover(s.id)}
            onMouseLeave={() => onHover(null)}
          >
            <span className="note-tag">{s.type === 'tone' ? 'tone' : 'grammar'}</span>
            <p className="note-title">{s.shortMessage || s.category}</p>
            {s.message && <p className="note-body">{s.message}</p>}
            {s.replacements?.length > 0 && (
              <p className="note-suggestion">
                Try: <strong>{s.replacements[0]}</strong>
              </p>
            )}
            <div className="note-actions">
              {s.replacements?.length > 0 && (
                <button className="note-btn note-accept" onClick={() => onAccept(s)}>
                  Accept
                </button>
              )}
              <button className="note-btn note-dismiss" onClick={() => onDismiss(s)}>
                Dismiss
              </button>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  )
}
