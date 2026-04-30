import { useState, useEffect } from 'react'
import './App.css'
import OutputBox from './OutputBox'

function App() {
  const [notes, setNotes] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [difficulty, setDifficulty] = useState('Basic')

  const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
  useEffect(() => {
  if (output) {
    localStorage.setItem('savedOutput', output)
  }
  }, [output])
  useEffect(() => {
  const saved = localStorage.getItem('savedOutput')
  if (saved) {
    setOutput(saved)
  }
  }, [])
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme); // Save preference
  };
  useEffect(() => {
    // Apply the theme attribute to the root element
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleGenerate = async () => {
    if (!notes.trim()) {
      alert('Please enter a topic')
      return
    }

    setLoading(true)
    setOutput('')
    setHistory([...history, notes])

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Generate ${difficulty}-level concise high-yield medical study material for: ${notes}.

Format with these sections:
SUMMARY - one paragraph definition and key mechanism
KEY POINTS - 5 bullet points, most important facts
MEMORY HOOK - one memorable association

Keep it concise and exam-focused.`
              }]
            }]
          })
        }
      )

      const data = await response.json()
      
      if (data.error) {
        setOutput('Error: ' + data.error.message)
        return
      }

      setOutput(data.candidates[0].content.parts[0].text)
    } catch (err) {
      setOutput('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  const handleCopy = () => {
      navigator.clipboard.writeText(output)
     alert('Copied to clipboard!')
     }

  const handleClear = () => {
    setNotes('')
    setOutput('')
  }
  
  return (
    <div style={{ padding: '2rem', maxWidth: '700px', margin: '0 auto' }}>
      <h1>Mini StudyBuddy</h1>
      <p>Type a medical topic — get high-yield study material</p>
      <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
      <option value="Basic">Basic</option>
      <option value="Advanced">Advanced</option>
      </select>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="e.g. Pulmonary edema"
        rows={5}
        style={{ width: '100%', padding: '0.5rem' }}
      />
      <p>{notes.length} characters</p>
      <p>{notes.trim() ? notes.trim().split(/\s+/).length : 0} words</p>

      

      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
        <button onClick={handleGenerate} disabled={loading}>
          {loading ? 'Generating...' : 'Generate study material'}
        </button>
        <button onClick={handleClear}>Clear</button>
      </div>

      {output && <OutputBox output={output} onCopy={handleCopy} />}
      {history.length > 0 && (
      <div style={{ marginTop: '1.5rem' }}>
     <h3>Recent Topics:</h3>
       <ol>
       {history.map((topic, index) => (
       <li key={index}>{topic}</li>
      ))}
      </ol>
      </div>
      )}
      <div className="App">
      <button onClick={toggleTheme}>
        Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
      </button>
      <h1>Hello, Black Rimmed Text!</h1>
    </div>
    </div>

  )
 
}

export default App