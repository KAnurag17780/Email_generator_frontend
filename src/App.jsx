import axios from 'axios'
import { useRef, useState } from 'react'

const samples = [
  {
    name: 'Reschedule',
    email: "Hi Maya,\n\nThanks for sending over the Q3 rollout notes. Could we move Thursday's kickoff call from 10:00 AM to 2:00 PM? Our engineering lead has a conflict in the morning.\n\nBest,\nDavid",
  },
  {
    name: 'Follow-up',
    email: 'Hi Elena,\n\nI wanted to check in on the revised vendor proposal. We are hoping to wrap up our review by Friday. Let me know if you need anything else from me.\n\nBest,\nMaya',
  },
]

const countWords = (text) => text.trim() ? text.trim().split(/\s+/).length : 0
const defaultApiBaseUrl = import.meta.env.DEV ? 'http://localhost:8080' : 'https://emailgeneratorbackend.vercel.app'
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL
const isLocalApiUrl = ['http://localhost', 'https://localhost', 'http://127.0.0.1', 'https://127.0.0.1'].some((prefix) => configuredApiBaseUrl?.startsWith(prefix))
const apiBaseUrl = (import.meta.env.PROD && isLocalApiUrl ? defaultApiBaseUrl : configuredApiBaseUrl || defaultApiBaseUrl).replace(/\/$/, '')

function App() {
  const [emailContent, setEmailContent] = useState('')
  const [tone, setTone] = useState('professional')
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const inputRef = useRef(null)

  async function generateReply() {
    if (!emailContent.trim() || loading) return
    setLoading(true)
    setError('')
    setCopied(false)
    try {
      const response = await axios.post(`${apiBaseUrl}/api/email/generate`, {
        emailContent,
        tone,
      })
      const result = typeof response.data === 'string'
        ? response.data
        : response.data?.reply ?? response.data?.generatedReply ?? ''
      if (!result) throw new Error('The API returned an empty reply.')
      setReply(result)
    } catch (requestError) {
      const message = requestError.response?.data
      setError(typeof message === 'string' ? message : 'Could not generate a reply. Check that the email service is running and try again.')
    } finally {
      setLoading(false)
    }
  }

  function loadSample(sample) {
    setEmailContent(sample.email)
    setReply('')
    setError('')
    inputRef.current?.focus()
  }

  function regenerateReply() {
    if (reply) generateReply()
  }

  function clearDraft() {
    setEmailContent('')
    setReply('')
    setError('')
    inputRef.current?.focus()
  }

  async function copyReply() {
    if (!reply) return
    try {
      await navigator.clipboard.writeText(reply)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Clipboard access was blocked. Select and copy the reply instead.')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#main" aria-label="Reply, home">
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><rect x="3" y="5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><path d="m4 6 6 5 6-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg></span>
          <span>Email Reply Generator</span>
        </a>
        <span className="shortcut">Ctrl + Enter to generate</span>
      </header>

      <main className="workspace" id="main">
        <div className="page-heading">
          <div>
            <h1>Draft a reply</h1>
            <p>Paste the message you received, choose an optional tone, and copy the finished draft.</p>
          </div>
          <div className="samples" aria-label="Sample emails">
            <span className="sample-label">Try a sample:</span>
            {samples.map((sample) => (
              <button className="sample-button" type="button" key={sample.name} onClick={() => loadSample(sample)}>{sample.name}</button>
            ))}
          </div>
        </div>

        <section className="editor-grid" aria-label="Email reply editor">
          <article className="panel">
            <div className="panel-heading">
              <label htmlFor="original-email">Original email content</label>
              <div className="heading-actions"><span className="word-count">{countWords(emailContent)} words</span><button className="clear-button" type="button" aria-label="Clear email text" onClick={clearDraft} disabled={!emailContent && !reply}>x</button></div>
            </div>
            <textarea
              ref={inputRef}
              id="original-email"
              className="email-input"
              placeholder="Paste the email you want to reply to..."
              value={emailContent}
              onChange={(event) => setEmailContent(event.target.value)}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                  event.preventDefault()
                  generateReply()
                }
              }}
            />
            <div className="panel-footer input-footer">
              <label className="tone-control" htmlFor="tone-select">
                <span>Tone (optional)</span>
                <select id="tone-select" value={tone} onChange={(event) => setTone(event.target.value)}>
                  <option value="">None</option>
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="friendly">Friendly</option>
                </select>
              </label>
              <button className="primary-button" type="button" onClick={generateReply} disabled={!emailContent.trim() || loading}>
                {loading ? <><span className="spinner" aria-hidden="true" /> Drafting...</> : 'Generate reply'}
              </button>
            </div>
          </article>

          <article className="panel reply-panel">
            <div className="panel-heading">
              <div className="reply-title"><label htmlFor="reply-output">Generated reply</label>{reply && tone && <span className="tone-badge">{tone[0].toUpperCase() + tone.slice(1)}</span>}</div>
              <span className="word-count">{countWords(reply)} words</span>
            </div>
            <textarea
              id="reply-output"
              className="email-input reply-input"
              placeholder="Your generated reply will appear here. You can also edit it directly before copying."
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              aria-live="polite"
            />
            <div className="panel-footer reply-footer">
              <button className="regenerate-button" type="button" onClick={regenerateReply} disabled={!reply || loading}>Regenerate</button>
              <button className="copy-button" type="button" onClick={copyReply} disabled={!reply}>
                {copied ? 'Copied' : 'Copy to clipboard'}
              </button>
            </div>
          </article>
        </section>
        {error && <p className="error-message" role="alert">{error}</p>}
      </main>
      <footer className="page-footer"><span>Review and edit your draft before sending.</span><span>4 tones available</span></footer>
    </div>
  )
}

export default App
