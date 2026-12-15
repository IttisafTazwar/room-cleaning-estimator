import { useState } from 'react'
import { EstimateContext } from './estimateContext'
import { ROOM_TYPE_BY_ID, MAX_ROOMS } from '../data/roomTypes'

// crypto.randomUUID only exists on secure (https) pages, so fall back to a
// simple ID when testing on a phone over plain http.
function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function EstimateProvider({ children }) {
  const [services, setServices] = useState([])
  const [rooms, setRooms] = useState([])
  // Accepted photos, stored under the key "roomId:slotId".
  const [photos, setPhotos] = useState({})
  const [consent, setConsent] = useState(false)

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