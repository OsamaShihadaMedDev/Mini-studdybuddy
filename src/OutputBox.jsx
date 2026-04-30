import { useState } from 'react'

function OutputBox({ output, onCopy }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    onCopy()
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="panel output-panel">
      <div className="output-header">
        <span className="panel-label">Output</span>
        <button className={`copy-btn${copied ? ' copied' : ''}`} onClick={handleCopy}>
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <pre className="output-body">{output}</pre>
    </div>
  )
}

export default OutputBox
