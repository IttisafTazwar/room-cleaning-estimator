import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import StepIndicator from '../components/StepIndicator'
import PhotoSlot from '../components/PhotoSlot'
import { ROOM_TYPE_BY_ID } from '../data/roomTypes'
import { RULES } from '../services/checkImageQuality'
import { useEstimate } from '../context/estimateContext'
import './Upload.css'

function Upload() {
  const { services, rooms, photos } = useEstimate()
  const navigate = useNavigate()
  const [roomIndex, setRoomIndex] = useState(0)

  // Someone who opens this page directly has not finished the earlier steps.
  if (services.length === 0) return <Navigate to="/services" replace />
  if (rooms.length === 0) return <Navigate to="/rooms" replace />

  const room = rooms[Math.min(roomIndex, rooms.length - 1)]
  const { slots } = ROOM_TYPE_BY_ID[room.type]
  const isLast = roomIndex >= rooms.length - 1

  const requiredSlots = slots.filter((slot) => !slot.optional)
  const requiredDone = requiredSlots.filter(
    (slot) => photos[`${room.id}:${slot.id}`],
  ).length
  const ready = requiredDone === requiredSlots.length

  function goBack() {
    if (roomIndex > 0) {
      setRoomIndex(roomIndex - 1)
      window.scrollTo({ top: 0 })
    } else {
      navigate('/rooms')
    }
  }

  function goNext() {
    if (isLast) {
      navigate('/results')
    } else {
      setRoomIndex(roomIndex + 1)
      window.scrollTo({ top: 0 })
    }
  }

  return (
    <main className="container">
      <StepIndicator current={3} />
      <p className="eyebrow">
        Room {roomIndex + 1} of {rooms.length}
      </p>
      <h1>{room.label}: add your photos</h1>
      <p className="lead">
        Good light and a steady hand give the best result. Photos must be at
        least {RULES.minLongSide} × {RULES.minShortSide}.
      </p>
      <p className="upload-progress">
        {requiredDone} of {requiredSlots.length} required photos added
      </p>

      <div className="slot-list">
        {slots.map((slot) => (
          <PhotoSlot
            key={`${room.id}:${slot.id}`}
            roomId={room.id}
            slot={slot}
          />
        ))}
      </div>

      <div className="button-row">
        <button type="button" className="btn btn-outline" onClick={goBack}>
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!ready}
          onClick={goNext}
        >
          {isLast ? 'See my results' : 'Next room'}
        </button>
      </div>
    </main>
  )
}

export default Upload