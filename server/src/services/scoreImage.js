import { createHash } from 'node:crypto'

// PLACEHOLDER: returns a repeatable demo score between 4.0 and 9.0, worked out
// from the content of the photo. The real version will apply the scoring guide.
// Keep the inputs and outputs the same, so nothing else needs to change.
export async function scoreImage({ buffer, roomType, slotId }) {
  const digest = createHash('sha256')
    .update(buffer)
    .update(`${roomType}:${slotId}`)
    .digest()
  const value = digest.readUInt32BE(0)
  const score = Math.round((4 + (value % 51) / 10) * 10) / 10

  return { score, isPlaceholder: true }
}