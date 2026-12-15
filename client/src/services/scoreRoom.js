// PLACEHOLDER weights: a photo with a bigger weight counts more towards the
// room score. These will be replaced when the scoring guide is ready.
const SLOT_WEIGHTS = {
  'main-wall': 1.5,
}

// Combines the scores of the photos that were added. Skipped optional photos
// are simply not part of the average.
export function scoreRoom(slotScores) {
  let total = 0
  let weights = 0

  slotScores.forEach(({ slotId, score }) => {
    const weight = SLOT_WEIGHTS[slotId] ?? 1
    total += score * weight
    weights += weight
  })

  return weights === 0 ? 0 : Math.round((total / weights) * 10) / 10
}

export function scoreOverall(roomScores) {
  if (roomScores.length === 0) return 0
  const sum = roomScores.reduce((total, score) => total + score, 0)
  return Math.round((sum / roomScores.length) * 10) / 10
}

// 10 means spotless. The labels are placeholders too.
export function getBand(score) {
  if (score >= 7.5) return { key: 'good', label: 'In good shape' }
  if (score >= 5) return { key: 'okay', label: 'Needs a refresh' }
  return { key: 'poor', label: 'Needs a deep clean' }
}