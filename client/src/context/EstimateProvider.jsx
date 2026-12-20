import { useEffect, useState } from 'react'
import { EstimateContext } from './estimateContext'
import { ROOM_TYPE_BY_ID, MAX_ROOMS } from '../data/roomTypes'

// Progress is kept in sessionStorage: it survives a refresh and is cleared
// when the tab is closed. Photos are not saved yet.
const STORAGE_KEY = 'estimate-progress-v1'

// crypto.randomUUID only exists on secure (https) pages, so fall back to a
// simple ID when testing on a phone over plain http.
function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// Reads saved progress and checks every value, so a broken or outdated save
// can never crash the site. Anything odd falls back to an empty start.
function loadProgress() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const data = JSON.parse(raw)
    return {
      services: Array.isArray(data.services)
        ? data.services.filter((id) => typeof id === 'string')
        : [],
      rooms: Array.isArray(data.rooms)
        ? data.rooms
            .filter(
              (room) =>
                room && typeof room.id === 'string' && ROOM_TYPE_BY_ID[room.type],
            )
            .map((room) => ({ id: room.id, type: room.type }))
            .slice(0, MAX_ROOMS)
        : [],
      consent: data.consent === true,
    }
  } catch {
    // Storage blocked or data unreadable: start fresh.
    return {}
  }
}

function EstimateProvider({ children }) {
  const [saved] = useState(loadProgress)
  const [services, setServices] = useState(saved.services ?? [])
  const [rooms, setRooms] = useState(saved.rooms ?? [])
  // Accepted photos, stored under the key "roomId:slotId".
  const [photos, setPhotos] = useState({})
  const [consent, setConsent] = useState(saved.consent ?? false)

  // Save progress whenever the choices change.
  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ services, rooms, consent }),
      )
    } catch {
      // Storage full or blocked: the site still works, it just won't remember.
    }
  }, [services, rooms, consent])

  const toggleService = (id) =>
    setServices((current) =>
      current.includes(id)
        ? current.filter((serviceId) => serviceId !== id)
        : [...current, id],
    )

  const addRoom = (typeId) => {
    const id = makeId()
    setRooms((current) =>
      current.length >= MAX_ROOMS ? current : [...current, { id, type: typeId }],
    )
  }

  const removeRoom = (id) => {
    // Free the preview images that belonged to this room.
    Object.entries(photos).forEach(([key, photo]) => {
      if (key.startsWith(`${id}:`)) URL.revokeObjectURL(photo.url)
    })
    setRooms((current) => current.filter((room) => room.id !== id))
    setPhotos((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([key]) => !key.startsWith(`${id}:`)),
      ),
    )
  }

  const setPhoto = (roomId, slotId, photo) => {
    const key = `${roomId}:${slotId}`
    if (photos[key]) URL.revokeObjectURL(photos[key].url)
    setPhotos((current) => ({ ...current, [key]: photo }))
  }

  const removePhoto = (roomId, slotId) => {
    const key = `${roomId}:${slotId}`
    if (photos[key]) URL.revokeObjectURL(photos[key].url)
    setPhotos((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  // Withdrawing consent also removes every photo that was added.
  const changeConsent = (agreed) => {
    setConsent(agreed)
    if (!agreed) {
      Object.values(photos).forEach((photo) => URL.revokeObjectURL(photo.url))
      setPhotos({})
    }
  }

  // Clears everything, for the "Start over" button.
  const reset = () => {
    Object.values(photos).forEach((photo) => URL.revokeObjectURL(photo.url))
    setServices([])
    setRooms([])
    setPhotos({})
    setConsent(false)
  }

  // Give each room a readable label: "Bedroom 1", "Bedroom 2", or just "Kitchen".
  const labelledRooms = rooms.map((room) => {
    const sameType = rooms.filter((other) => other.type === room.type)
    const name = ROOM_TYPE_BY_ID[room.type].name
    const label =
      sameType.length > 1 ? `${name} ${sameType.indexOf(room) + 1}` : name
    return { ...room, label }
  })

  return (
    <EstimateContext.Provider
      value={{
        services,
        toggleService,
        rooms: labelledRooms,
        addRoom,
        removeRoom,
        photos,
        setPhoto,
        removePhoto,
        consent,
        changeConsent,
        reset,
      }}
    >
      {children}
    </EstimateContext.Provider>
  )
}

export default EstimateProvider