// PLACEHOLDER: returns a repeatable demo score between 4.0 and 9.0.
// The real version will apply the scoring guide to the photo. Keep the inputs
// and outputs the same, so the rest of the site does not need to change.

function hash(text) {
  let value = 2166136261
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

export async function scoreImage({ photo, roomType, slotId }) {
  const { name, size, lastModified } = photo.file
  const seed = `${roomType}:${slotId}:${name}:${size}:${lastModified}`
  const score = Math.round((4 + (hash(seed) % 51) / 10) * 10) / 10

  return { score, isPlaceholder: true }
}