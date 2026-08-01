import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteGeneration, generatedImageUrl, getGeneration, sourceImageUrl } from '../api.js'

function GenerationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [generation, setGeneration] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getGeneration(id)
      .then(setGeneration)
      .catch((err) => setError(err.message))
  }, [id])

  async function handleDelete() {
    if (!window.confirm('Delete this generation and its images?')) return
    await deleteGeneration(id)
    navigate('/')
  }

  if (error) {
    return (
      <div>
        <Link to="/" className="back-link">
          ← Back
        </Link>
        <div className="form-error">{error}</div>
      </div>
    )
  }

  if (!generation) return null

  if (generation.status === 'pending') {
    return (
      <div>
        <Link to="/" className="back-link">
          ← Back
        </Link>
        <div className="panel">
          <p>Analyzing the reference style and generating images — this page will update automatically.</p>
        </div>
      </div>
    )
  }

  if (generation.status === 'failed') {
    return (
      <div>
        <Link to="/" className="back-link">
          ← Back
        </Link>
        <div className="form-error">{generation.error_message || 'This generation failed.'}</div>
      </div>
    )
  }

  return (
    <div>
      <Link to="/" className="back-link">
        ← Back
      </Link>

      <div className="page-header">
        <h1>{generation.target_prompt}</h1>
      </div>

      <div className="panel" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <img src={sourceImageUrl(generation.id)} alt="Style reference" className="source-thumb" />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#8b7fa8', textTransform: 'uppercase' }}>
            Style reference
          </div>
          <div className="style-description-box">{generation.style_description}</div>
        </div>
      </div>

      <div className="detail-actions">
        <button className="btn-text-danger" onClick={handleDelete}>
          Delete
        </button>
      </div>

      <div className="detail-images">
        {generation.image_ids.map((imageId) => (
          <a
            className="detail-image-card"
            key={imageId}
            href={generatedImageUrl(generation.id, imageId)}
            target="_blank"
            rel="noreferrer"
          >
            <img src={generatedImageUrl(generation.id, imageId)} alt={generation.target_prompt} />
          </a>
        ))}
      </div>
    </div>
  )
}

export default GenerationDetail
