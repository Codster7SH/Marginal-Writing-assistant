import { useRef } from 'react'
import './Editor.css'

// The editor is a transparent <textarea> stacked exactly on top of a
// "backdrop" div that renders the same text with <mark> highlights behind
// it. Typing/selection/caret all happen in the real textarea; the backdrop
// is purely visual and scroll-synced to it.
export default function Editor({ text, onChange, suggestions, activeId }) {
  const textareaRef = useRef(null)
  const backdropRef = useRef(null)

  function handleScroll() {
    if (!backdropRef.current || !textareaRef.current) return
    backdropRef.current.scrollTop = textareaRef.current.scrollTop
    backdropRef.current.scrollLeft = textareaRef.current.scrollLeft
  }

  const segments = buildSegments(text, suggestions)

  return (
    <div className="editor-shell">
      <div className="editor-stack">
        <div ref={backdropRef} className="editor-backdrop" aria-hidden="true">
          {segments.map((seg, i) =>
            seg.suggestion ? (
              <mark
                key={i}
                className={`hl hl-${seg.suggestion.type} ${seg.suggestion.id === activeId ? 'hl-active' : ''}`}
              >
                {seg.text}
              </mark>
            ) : (
              <span key={i}>{seg.text}</span>
            ),
          )}
          {/* trailing newline keeps the backdrop from clipping the last line */}
          {'\n'}
        </div>
        <textarea
          ref={textareaRef}
          className="editor-textarea"
          value={text}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          placeholder="Paste or write your draft here…"
          spellCheck={false}
        />
      </div>
    </div>
  )
}

function buildSegments(text, suggestions) {
  if (!text) return []
  const sorted = [...suggestions]
    .filter((s) => s.offset >= 0 && s.length > 0)
    .sort((a, b) => a.offset - b.offset)

  const nonOverlapping = []
  let cursor = 0
  for (const s of sorted) {
    if (s.offset >= cursor) {
      nonOverlapping.push(s)
      cursor = s.offset + s.length
    }
  }

  const segments = []
  let pos = 0
  for (const s of nonOverlapping) {
    if (s.offset > pos) segments.push({ text: text.slice(pos, s.offset) })
    segments.push({ text: text.slice(s.offset, s.offset + s.length), suggestion: s })
    pos = s.offset + s.length
  }
  if (pos < text.length) segments.push({ text: text.slice(pos) })

  return segments
}
