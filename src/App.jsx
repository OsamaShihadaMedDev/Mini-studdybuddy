import { useState, useEffect } from 'react'
import './App.css'
import AnimatedBackground from './AnimatedBackground'

function App() {
  const [notes, setNotes]       = useState('')
  const [output, setOutput]     = useState('')
  const [loading, setLoading]   = useState(false)
  const [history, setHistory]   = useState([])
  const [copied, setCopied]     = useState(false)
  const [theme, setTheme]       = useState(localStorage.getItem('theme') || 'light')
  const [difficulty, setDifficulty] = useState('Basic')
  const [mode, setMode]         = useState('Study Material')

  const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

  useEffect(() => {
    if (output) localStorage.setItem('savedOutput', output)
  }, [output])

  useEffect(() => {
    const saved = localStorage.getItem('savedOutput')
    if (saved) setOutput(saved)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    localStorage.setItem('theme', next)
  }

  const handleGenerate = async () => {
    if (!notes.trim()) { alert('Please enter a topic'); return }
    setLoading(true)
    setOutput('')
    setHistory(prev => [notes, ...prev].slice(0, 8))

    const prompt = mode === 'Quiz'
      ? `Generate a ${difficulty}-level quiz with 5 questions (with answers) on: ${notes}. Format each as Q: ... A: ...`
      : `Generate ${difficulty}-level concise high-yield medical study material for: ${notes}.

Format with these sections:
SUMMARY - one paragraph definition and key mechanism
KEY POINTS - 5 bullet points, most important facts
MEMORY HOOK - one memorable association

Keep it concise and exam-focused.`

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      )
      const data = await res.json()
      if (data.error) { setOutput('Error: ' + data.error.message); return }
      setOutput(data.candidates[0].content.parts[0].text)
    } catch (err) {
      setOutput('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleClear = () => { setNotes(''); setOutput('') }

  return (
    <>
      <AnimatedBackground />

      <header className="header">
        <div className="brand">
          <div className="brand-mark">📚</div>
          <span className="brand-name">StudyBuddy</span>
          <span className="brand-pill">Mini</span>
        </div>
        <button className="theme-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>

      <main className="workspace">
        {/* ── Left panel: input ── */}
        <div className="panel">
          <span className="panel-label">Topic</span>

          <textarea
            className="topic-input"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="e.g. Pulmonary edema, Diabetes mellitus…"
          />
          <div className="meta">
            <span>{notes.length} chars</span>
            <span>{notes.trim() ? notes.trim().split(/\s+/).length : 0} words</span>
          </div>

          <div className="selectors">
            <div className="select-group">
              <label>Difficulty</label>
              <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
                <option>Basic</option>
                <option>Advanced</option>
              </select>
            </div>
            <div className="select-group">
              <label>Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)}>
                <option>Study Material</option>
                <option>Quiz</option>
              </select>
            </div>
          </div>

          <div className="actions">
            <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
              {loading && <span className="spinner" />}
              {loading ? 'Generating…' : 'Generate'}
            </button>
            <button className="btn btn-ghost" onClick={handleClear}>Clear</button>
          </div>

          {history.length > 0 && (
            <div className="history">
              <span className="history-label">Recent</span>
              <ul className="history-list">
                {history.map((t, i) => (
                  <li key={i} className="history-item" onClick={() => setNotes(t)}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ── Right panel: output ── */}
        <div className="panel output-panel">
          <div className="output-header">
            <span className="panel-label">Output</span>
            {output && (
              <button className={`copy-btn${copied ? ' copied' : ''}`} onClick={handleCopy}>
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            )}
          </div>

          {loading && (
            <div className="output-loading">
              <div className="pulse-loader" />
              <p>Generating study material…</p>
            </div>
          )}

          {!loading && !output && (
            <div className="output-empty">
              <span className="output-empty-icon">🧠</span>
              <span>Enter a topic and hit Generate</span>
            </div>
          )}

          {!loading && output && (
            <pre className="output-body">{output}</pre>
          )}
        </div>
      </main>
    </>
  )
}

export default App
