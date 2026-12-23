import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Info } from 'lucide-react'
import StepIndicator from '../components/StepIndicator'
import { ROOM_TYPE_BY_ID } from '../data/roomTypes'
import { DEMO_PROVIDER } from '../data/demoProvider'
import { scoreImage } from '../services/scoreImage'
import { scoreRoom, scoreOverall, getBand } from '../services/scoreRoom'
import {
  estimateRoomCost,
  sumCosts,
  formatRange,
} from '../services/estimateCost'
import { useEstimate } from '../context/estimateContext'
import './Results.css'

function ScoreMeter({ score }) {
  const { key } = getBand(score)
  return (
    <div
      className="score-meter"
      role="img"
      aria-label={`Score ${score.toFixed(1)} out of 10`}
    >
      <div
        className={`score-meter__fill score-meter__fill--${key}`}
        style={{ width: `${score * 10}%` }}
      />
    </div>
  )
}

function Results() {
  const { services, rooms, photos, photosLoaded, reset } = useEstimate()
  const navigate = useNavigate()
  const [results, setResults] = useState(null)

  const missingPhotos = rooms.some((room) =>
    ROOM_TYPE_BY_ID[room.type].slots.some(
      (slot) => !slot.optional && !photos[`${room.id}:${slot.id}`],
    ),
  )
  const incomplete =
    services.length === 0 ||
    rooms.length === 0 ||
    !photosLoaded ||
    missingPhotos

  // Score every photo, then combine the scores room by room.
  useEffect(() => {
    if (incomplete) return
    let cancelled = false

    async function run() {
      const scored = await Promise.all(
        rooms.map(async (room) => {
          const { slots } = ROOM_TYPE_BY_ID[room.type]
          const slotScores = await Promise.all(
            slots
              .filter((slot) => photos[`${room.id}:${slot.id}`])
              .map(async (slot) => {
                const photo = photos[`${room.id}:${slot.id}`]
                const { score } = await scoreImage({
                  photo,
                  roomType: room.type,
                  slotId: slot.id,
                })
                return { slot, photo, score }
              }),
          )
          const score = scoreRoom(
            slotScores.map(({ slot, score: value }) => ({
              slotId: slot.id,
              score: value,
            })),
          )
          return {
            room,
            slotScores,
            score,
            cost: estimateRoomCost(room.type, score),
          }
        }),
      )
      if (!cancelled) setResults(scored)
    }

    run()
    return () => {
      cancelled = true
    }
  }, [incomplete, rooms, photos])

  // Someone who opens this page directly has not finished the earlier steps.
  if (services.length === 0) return <Navigate to="/services" replace />
  if (rooms.length === 0) return <Navigate to="/rooms" replace />
  // After a refresh, wait for saved photos before deciding any are missing.
  if (photosLoaded && missingPhotos) return <Navigate to="/upload" replace />

  if (!results) {
    return (
      <main className="container">
        <StepIndicator current={4} />
        <h1>{photosLoaded ? 'Scoring' : 'Loading'} your photos…</h1>
      </main>
    )
  }

  const overall = scoreOverall(results.map((result) => result.score))
  const band = getBand(overall)
  const total = sumCosts(results.map((result) => result.cost))

  function startOver() {
    reset()
    navigate('/')
  }

  return (
    <main className="container">
      <StepIndicator current={4} />
      <h1>Your room check</h1>

      <div className="demo-notice" role="note">
        <Info size={20} aria-hidden="true" />
        <p>
          <strong>Demo scores.</strong> These numbers are placeholders while we
          finish our scoring guide. They do not reflect your photos yet, and
          the prices are examples only.
        </p>
      </div>

      <div className="summary-grid">
        <div className="card">
          <p className="summary-card__label">Overall condition</p>
          <p className="summary-card__value">
            {overall.toFixed(1)} <span>/ 10</span>
          </p>
          <ScoreMeter score={overall} />
          <p className={`summary-card__band band--${band.key}`}>{band.label}</p>
          <p className="summary-card__note">10 means spotless.</p>
        </div>

        <div className="card">
          <p className="summary-card__label">Estimated cost</p>
          <p className="summary-card__value">{formatRange(total)}</p>
          <p className="summary-card__note">
            Estimate only, not a quote. Real prices depend on the provider, the
            size of your rooms and what is included.
          </p>
        </div>
      </div>

      <h2 className="results-heading">Room by room</h2>
      {results.map(({ room, slotScores, score, cost }) => (
        <section key={room.id} className="card result-room">
          <header className="result-room__header">
            <h3>{room.label}</h3>
            <span className="result-room__score">{score.toFixed(1)} / 10</span>
            <span className="result-room__cost">{formatRange(cost)}</span>
          </header>
          <ul className="result-slots">
            {slotScores.map(({ slot, photo, score: slotScore }) => (
              <li key={slot.id} className="result-slot">
                <img src={photo.url} alt="" />
                <span className="result-slot__name">{slot.name}</span>
                <span className="result-slot__score">
                  {slotScore.toFixed(1)}
                </span>
                <ScoreMeter score={slotScore} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <h2 className="results-heading">Cleaning providers</h2>
      <div className="card provider-card">
        <div className="provider-card__avatar" aria-hidden="true">
          {DEMO_PROVIDER.initials}
        </div>
        <div className="provider-card__body">
          <h3>
            {DEMO_PROVIDER.name}
            <span className="provider-card__badge">Demo</span>
          </h3>
          <p>{DEMO_PROVIDER.summary}</p>
          <p className="provider-card__meta">
            {DEMO_PROVIDER.services.join(', ')} · {DEMO_PROVIDER.area}
          </p>
        </div>
        <button type="button" className="btn btn-outline" disabled>
          Quotes coming soon
        </button>
      </div>
      <p className="result-note">
        Real providers will appear here once we partner with local cleaners.
      </p>

      <div className="button-row">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => navigate('/upload')}
        >
          Back to photos
        </button>
        <button type="button" className="btn btn-primary" onClick={startOver}>
          Start over
        </button>
      </div>
    </main>
  )
}

export default Results