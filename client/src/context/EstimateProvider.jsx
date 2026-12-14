import { useState } from 'react'
import { EstimateContext } from './estimateContext'
import { ROOM_TYPE_BY_ID, MAX_ROOMS } from '../data/roomTypes'

function EstimateProvider({ children }) {
  const [services, setServices] = useState([])
  const [rooms, setRooms] = useState([])

  const toggleService = (id) =>
    setServices((current) =>
      current.includes(id)
        ? current.filter((serviceId) => serviceId !== id)
        : [...current, id],
    )

  const addRoom = (typeId) => {
    const id = crypto.randomUUID()
    setRooms((current) =>
      current.length >= MAX_ROOMS ? current : [...current, { id, type: typeId }],
    )
  }

  const removeRoom = (id) =>
    setRooms((current) => current.filter((room) => room.id !== id))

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
      }}
    >
      {children}
    </EstimateContext.Provider>
  )
}

export default EstimateProvider