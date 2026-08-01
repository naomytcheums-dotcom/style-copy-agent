export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8094'

async function handle(res) {
  if (!res.ok) {
    let message = 'Something went wrong.'
    try {
      const data = await res.json()
      message = data.detail || message
    } catch {
      // ignore
    }
    throw new Error(message)
  }
  return res.json()
}

export async function getConfigStatus() {
  const res = await fetch(`${API_URL}/api/config-status`)
  return handle(res)
}

export async function createGeneration({ sourceImage, targetPrompt, numImages }) {
  const formData = new FormData()
  formData.append('source_image', sourceImage)
  formData.append('target_prompt', targetPrompt)
  formData.append('num_images', String(numImages))
  const res = await fetch(`${API_URL}/api/generations`, { method: 'POST', body: formData })
  return handle(res)
}

export async function listGenerations() {
  const res = await fetch(`${API_URL}/api/generations`)
  return handle(res)
}

export async function getGeneration(id) {
  const res = await fetch(`${API_URL}/api/generations/${id}`)
  return handle(res)
}

export async function deleteGeneration(id) {
  const res = await fetch(`${API_URL}/api/generations/${id}`, { method: 'DELETE' })
  return handle(res)
}

export function sourceImageUrl(id) {
  return `${API_URL}/api/generations/${id}/source-image`
}

export function generatedImageUrl(generationId, imageId) {
  return `${API_URL}/api/generations/${generationId}/images/${imageId}`
}
