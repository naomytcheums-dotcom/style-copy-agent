import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { createGeneration, getConfigStatus, listGenerations } from '../api.js'

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function statusBadgeClass(status) {
  if (status === 'completed') return 'badge badge-completed'
  if (status === 'failed') return 'badge badge-failed'
  return 'badge badge-pending'
}

function Home() {
  const [generations, setGenerations] = useState([])
  const [status, setStatus] = useState(null)
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [targetPrompt, setTargetPrompt] = useState('')
  const [numImages, setNumImages] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const load = useCallback(async () => {
    try {
      const [statusData, list] = await Promise.all([getConfigStatus(), listGenerations()])
      setStatus(statusData)
      setGenerations(list)
    } catch {
      // keep previous state
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const hasPending = generations.some((g) => g.status === 'pending')
    if (!hasPending) return undefined
    const interval = setInterval(load, 3000)
    return () => clearInterval(interval)
  }, [generations, load])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) {
      setError('Please choose a source image.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await createGeneration({ sourceImage: file, targetPrompt, numImages })
      setFile(null)
      setTargetPrompt('')
      setNumImages(1)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Copy a style, generate something new</h1>
        <p>
          Upload a reference image and describe what you want. The agent studies the visual
          style of your reference and generates new images in that same style.
        </p>
      </div>

      {status && !status.google_configured && (
        <div className="form-error">
          No Google API key is configured on the server — style analysis and image generation
          won't work until <code>GOOGLE_API_KEY</code> is set.
        </div>
      )}

      {error && <div className="form-error">{error}</div>}

      <div className="panel">
        <form onSubmit={handleSubmit}>
          <div
            className={`dropzone${dragOver ? ' dragover' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0])
            }}
            style={{ marginBottom: 18 }}
          >
            <div className="dropzone-title">{file ? file.name : 'Drop a reference image here'}</div>
            <div className="dropzone-hint">or click to browse — jpg, png, webp</div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="form-field">
            <label>What should the new image show?</label>
            <textarea
              value={targetPrompt}
              onChange={(e) => setTargetPrompt(e.target.value)}
              placeholder="e.g. A fox reading a book by candlelight"
              required
            />
          </div>

          <div className="form-field" style={{ maxWidth: 160 }}>
            <label>
              Number of images <span className="hint">1-4</span>
            </label>
            <input
              type="number"
              min="1"
              max="4"
              value={numImages}
              onChange={(e) => setNumImages(Number(e.target.value))}
            />
          </div>

          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Generate'}
          </button>
        </form>
      </div>

      <div>
        {generations.length === 0 && (
          <div className="empty-state">No generations yet. Try your first style copy above.</div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
          {generations.map((g) => (
            <Link
              to={`/generations/${g.id}`}
              key={g.id}
              className="panel"
              style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <strong style={{ fontSize: 14 }}>{g.target_prompt}</strong>
                <span style={{ fontSize: 11.5, color: '#a89bc4', whiteSpace: 'nowrap' }}>
                  {formatDate(g.created_at)}
                </span>
              </div>
              <div style={{ marginTop: 8 }}>
                <span className={statusBadgeClass(g.status)}>{g.status}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Home
