// PLACEHOLDER prices in Australian dollars. We will replace these with real
// quotes from cleaners before launch.
const BASE_RATES = {
  bedroom: 25,
  bathroom: 50,
  kitchen: 55,
  'living-room': 35,
}

const roundToFive = (value) => Math.round(value / 5) * 5

// A lower condition score means more work, so a higher price.
export function estimateRoomCost(roomType, score) {
  const multiplier = 1 + (10 - score) * 0.08
  const middle = BASE_RATES[roomType] * multiplier

  return {
    low: roundToFive(middle * 0.9),
    high: roundToFive(middle * 1.2),
  }
}

export function sumCosts(costs) {
  return costs.reduce(
    (total, cost) => ({ low: total.low + cost.low, high: total.high + cost.high }),
    { low: 0, high: 0 },
  )
}

const money = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
  maximumFractionDigits: 0,
})

export function formatRange({ low, high }) {
  return `${money.format(low)} \u2013 ${money.format(high)}`
}