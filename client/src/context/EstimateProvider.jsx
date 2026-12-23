import { useEffect, useState } from 'react'
import { EstimateContext } from './estimateContext'
import { ROOM_TYPE_BY_ID, MAX_ROOMS } from '../data/roomTypes'
import {
  savePhoto,
  deletePhoto,
  deletePhotosForRoom,
  deleteAbandonedPhotos,
  holdRoom,
  loadPhotos,
  touchPhotos,
} from '../services/photoStore'

// Choices are kept in sessionStorage (cleared when the tab closes). Photos are
// kept in IndexedDB by photoStore.js. Neither is ever uploaded.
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
  // False until saved photos have been read back, so pages can tell "no photos"
  // apart from "not loaded yet".
  const [photosLoaded, setPhotosLoaded] = useState(false)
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

  // Let other tabs know which rooms are open here, so they keep the photos.
  useEffect(() => {
    rooms.forEach((room) => holdRoom(room.id))
  }, [rooms])

  // On page load, put this tab's saved photos back, or delete them if consent
  // was withdrawn. Photos from other rooms may belong to another open tab, so
  // they are only deleted once they are abandoned (see photoStore.js).
  useEffect(() => {
    let cancelled = false

    async function restore() {
      const records = await loadPhotos()
      if (cancelled) return

      const roomIds = new Set((saved.rooms ?? []).map((room) => room.id))
      const keep = []
      records.forEach((record) => {
        const roomId = String(record.key).split(':')[0]
        if (!roomIds.has(roomId)) return
        if (saved.consent) {
          keep.push(record)
        } else {
          deletePhoto(record.key)
        }
      })
      touchPhotos(keep.map((record) => record.key))
      deleteAbandonedPhotos(roomIds)

      const restored = Object.fromEntries(
        keep.map(({ key, file, width, height, warnings }) => [
          key,
          { file, url: URL.createObjectURL(file), width, height, warnings },
        ]),
      )
      // Anything added while loading wins over the restored copy.
      setPhotos((current) => ({ ...restored, ...current }))
      setPhotosLoaded(true)
    }

    restore()
    return () => {
      cancelled = true
    }
  }, [saved])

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
    deletePhotosForRoom(id)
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
    savePhoto(key, photo)
  }

  const removePhoto = (roomId, slotId) => {
    const key = `${roomId}:${slotId}`
    if (photos[key]) URL.revokeObjectURL(photos[key].url)
    deletePhoto(key)
    setPhotos((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  // Deletes this tab's saved photos, leaving any other open tab's alone.
  const deleteOwnPhotos = () =>
    rooms.forEach((room) => deletePhotosForRoom(room.id))

  // Withdrawing consent also removes every photo that was added.
  const changeConsent = (agreed) => {
    setConsent(agreed)
    if (!agreed) {
      Object.values(photos).forEach((photo) => URL.revokeObjectURL(photo.url))
      setPhotos({})
      deleteOwnPhotos()
    }
  }

  // Clears everything, for the "Start over" button.
  const reset = () => {
    Object.values(photos).forEach((photo) => URL.revokeObjectURL(photo.url))
    setServices([])
    setRooms([])
    setPhotos({})
    setConsent(false)
    deleteOwnPhotos()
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
        photosLoaded,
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