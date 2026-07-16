import { useEffect, useMemo, useState } from 'react'
import Editor from './components/Editor.jsx'
import SuggestionsPanel from './components/SuggestionsPanel.jsx'
import { checkGrammar } from './services/languageTool.js'
import { analyzeAcademicTone } from './services/claudeApi.js'
import { useDebounce } from './hooks/useDebounce.js'
import './App.css'

const SAMPLE =
  `The results of this study is pretty interesting, and it kind of shows that the ` +
  `hypothesis we had at the start was basically right. We think this happened because ` +
  `of a lot of different factors, but we didn't really dig into all of them.`

export default function App() {
  const [text, setText] = useState(SAMPLE)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('claude_api_key') || '')
  const [showSettings, setShowSettings] = useState(false)

  const [grammarSuggestions, setGrammarSuggestions] = useState([])
  const [grammarLoading, setGrammarLoading] = useState(false)
  const [dismissedIds, setDismissedIds] = useState(new Set())

  const [toneSuggestions, setToneSuggestions] = useState([])
  const [toneLoading, setToneLoading] = useState(false)
  const [toneError, setToneError] = useState('')

  const [activeId, setActiveId] = useState(null)

  const debouncedText = useDebounce(text, 900)

  // Automatic, free grammar checking as the user pauses typing.
  useEffect(() => {
    let cancelled = false
    setGrammarLoading(true)
    checkGrammar(debouncedText)
      .then((matches) => {
        if (!cancelled) setGrammarSuggestions(matches)
      })
      .catch(() => {
        if (!cancelled) setGrammarSuggestions([])
      })
      .finally(() => {
        if (!cancelled) setGrammarLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [debouncedText])

  function saveApiKey(key) {
    setApiKey(key)
    localStorage.setItem('claude_api_key', key)
  }

  async function runToneCheck() {
    if (!apiKey) {
      setShowSettings(true)
      return
    }
    setToneError('')
    setToneLoading(true)
    try {
      const results = await analyzeAcademicTone(text, apiKey)
      setToneSuggestions(results)
    } catch (err) {
      setToneError(err.message || 'Tone check failed.')
      setToneSuggestions([])
    } finally {
      setToneLoading(false)
    }
  }

  const allSuggestions = useMemo(
    () =>
      [...grammarSuggestions, ...toneSuggestions].filter(
        (s) => !dismissedIds.has(s.id),
      ),
    [grammarSuggestions, toneSuggestions, dismissedIds],
  )

  function handleAccept(suggestion) {
    const replacement = suggestion.replacements?.[0]
    if (!replacement) return
    const before = text.slice(0, suggestion.offset)
    const after = text.slice(suggestion.offset + suggestion.length)
    setText(before + replacement + after)
    // Offsets for every other pending suggestion are now stale.
    setGrammarSuggestions([])
    setToneSuggestions([])
    setActiveId(null)
  }

  function handleDismiss(suggestion) {
    setDismissedIds((prev) => new Set(prev).add(suggestion.id))
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const readingMinutes = Math.max(1, Math.round(wordCount / 200))

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">§</span>
          <span className="brand-name">Marginal</span>
          <span className="brand-tag">academic writing assistant</span>
        </div>

        <div className="header-right">
          <div className="stats">
            <span>
              <strong className="mono">{wordCount}</strong> words
            </span>
            <span>
              <strong className="mono">{readingMinutes}</strong> min read
            </span>
          </div>

          <button className="btn btn-primary" onClick={runToneCheck} disabled={toneLoading}>
            {toneLoading ? 'Reading…' : 'Check academic tone'}
          </button>

          <button className="btn btn-ghost" onClick={() => setShowSettings((s) => !s)}>
            Settings
          </button>
        </div>
      </header>

      {showSettings && (
        <div className="settings-bar">
          <label htmlFor="api-key">Claude API key (used only from your browser, stored locally)</label>
          <input
            id="api-key"
            type="password"
            placeholder="sk-ant-…"
            value={apiKey}
            onChange={(e) => saveApiKey(e.target.value)}
          />
        </div>
      )}

      <main className="app-body">
        <Editor text={text} onChange={setText} suggestions={allSuggestions} activeId={activeId} />
        <SuggestionsPanel
          suggestions={allSuggestions}
          activeId={activeId}
          onHover={setActiveId}
          onAccept={handleAccept}
          onDismiss={handleDismiss}
          grammarLoading={grammarLoading}
          toneLoading={toneLoading}
          toneEnabled={Boolean(apiKey)}
          toneError={toneError}
        />
      </main>
    </div>
  )
}
