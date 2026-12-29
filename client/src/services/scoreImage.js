// With VITE_USE_SERVER=true the photo is sent to the server for scoring.
// Otherwise (or if the server cannot be reached) a repeatable demo score is
// used. Keep the inputs and outputs the same, so the rest of the site does not
// need to change.
const USE_SERVER = import.meta.env.VITE_USE_SERVER === 'true'
const API_URL = import.meta.env.VITE_API_URL ?? ''

function hash(text) {
  let value = 2166136261
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

function demoScore({ photo, roomType, slotId }) {
  const { name, size, lastModified } = photo.file
  const seed = `${roomType}:${slotId}:${name}:${size}:${lastModified}`
  const score = Math.round((4 + (hash(seed) % 51) / 10) * 10) / 10

  return { score, isPlaceholder: true }
}

async function serverScore({ photo, roomType, slotId }) {
  const body = new FormData()
  body.append('roomType', roomType)
  body.append('slotId', slotId)
  body.append('photo', photo.file)

  const response = await fetch(`${API_URL}/api/score`, { method: 'POST', body })
  if (!response.ok) throw new Error(`Score request failed (${response.status})`)

  const result = await response.json()
  if (typeof result.score !== 'number') throw new Error('Unexpected score reply')
  return result
}

export async function scoreImage(input) {
  if (USE_SERVER) {
    try {
      return await serverScore(input)
    } catch {
      return demoScore(input)
    }
  }
  return demoScore(input)
}