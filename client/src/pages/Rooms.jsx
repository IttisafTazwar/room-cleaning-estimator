import { Navigate, useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import StepIndicator from '../components/StepIndicator'
import { ROOM_TYPES, ROOM_TYPE_BY_ID, MAX_ROOMS } from '../data/roomTypes'
import { useEstimate } from '../context/estimateContext'
import './Rooms.css'

function Rooms() {
  const { services, rooms, addRoom, removeRoom } = useEstimate()
  const navigate = useNavigate()
  const full = rooms.length >= MAX_ROOMS

  // Someone who opens this page directly has not chosen a service yet.
  if (services.length === 0) {
    return <Navigate to="/services" replace />
  }

  return (
    <main className="container">
      <StepIndicator current={2} />
      <h1>Which rooms need attention?</h1>
      <p className="lead">
        Tap a room type to add it. You can add up to {MAX_ROOMS} rooms, and the
        same type more than once.
      </p>

      <div className="room-picker">
        {ROOM_TYPES.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="card room-option"
            disabled={full}
            onClick={() => addRoom(id)}
          >
            <Icon size={28} aria-hidden="true" />
            <span>{name}</span>
            <span className="room-option__add">
              <Plus size={16} aria-hidden="true" /> Add
            </span>
          </button>
        ))}
      </div>

      <h2>Your rooms ({rooms.length})</h2>

      {rooms.length === 0 ? (
        <p className="rooms-note">No rooms yet. Add one above to get started.</p>
      ) : (
        <ul className="room-list">
          {rooms.map(({ id, type, label }) => {
            const { icon: Icon, slots } = ROOM_TYPE_BY_ID[type]
            return (
              <li key={id} className="room-list__item">
                <Icon size={22} aria-hidden="true" />
                <span className="room-list__name">{label}</span>
                <span className="room-list__meta">{slots.length} photos</span>
                <button
                  type="button"
                  className="room-list__remove"
                  aria-label={`Remove ${label}`}
                  onClick={() => removeRoom(id)}
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {full && (
        <p className="rooms-note">
          You have reached the maximum of {MAX_ROOMS} rooms.
        </p>
      )}

      <div className="button-row">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => navigate('/services')}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={rooms.length === 0}
          onClick={() => navigate('/upload')}
        >
          Continue
        </button>
      </div>
    </main>
  )
}

export default Rooms