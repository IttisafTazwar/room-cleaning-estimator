import { useEffect, useState } from 'react'
import {
  KitchenScene,
  LivingRoomScene,
  BedroomScene,
  BathroomScene,
} from './RoomScenes'
import './HeroRooms.css'

const ROOMS = [
  { name: 'Kitchen', Scene: KitchenScene },
  { name: 'Living room', Scene: LivingRoomScene },
  { name: 'Bedroom', Scene: BedroomScene },
  { name: 'Bathroom', Scene: BathroomScene },
]

const INTERVAL_MS = 3500

function HeroRooms() {
  const [index, setIndex] = useState(0)

  // Move to the next room after a pause. Clicking a dot changes the index,
  // which restarts this timer. Visitors who prefer reduced motion get no rotation.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % ROOMS.length),
      INTERVAL_MS,
    )
    return () => clearTimeout(timer)
  }, [index])

  return (
    <div className="hero-rooms">
      <div className="hero-rooms__stage">
        {ROOMS.map(({ name, Scene }, i) => (
          <div
            key={name}
            className={`hero-rooms__scene ${i === index ? 'is-active' : ''}`}
            aria-hidden={i !== index}
          >
            <Scene />
          </div>
        ))}
      </div>
      <span className="hero-rooms__label">{ROOMS[index].name}</span>
      <div className="hero-rooms__dots">
        {ROOMS.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            className={`hero-rooms__dot ${i === index ? 'is-active' : ''}`}
            aria-label={`Show ${name.toLowerCase()}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroRooms