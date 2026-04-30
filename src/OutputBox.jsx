function OutputBox({ output, onCopy }) {
  return (
    <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#222', whiteSpace: 'pre-wrap', position: 'relative' }}>
      <button 
        onClick={onCopy}
        style={{ position: 'absolute', top: '0.5rem', right: '0.5rem' }}
      >
        Copy
      </button>
      {output}
    </div>
  )
}

export default OutputBox