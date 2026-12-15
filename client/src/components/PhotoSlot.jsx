import { useRef, useState } from 'react'
import { Camera, Check, TriangleAlert, CircleX } from 'lucide-react'
import { checkImageQuality } from '../services/checkImageQuality'
import { useEstimate } from '../context/estimateContext'
import './PhotoSlot.css'

function PhotoSlot({ roomId, slot, disabled = false }) {
  const { photos, setPhoto, removePhoto } = useEstimate()
  const inputRef = useRef(null)
  const [checking, setChecking] = useState(false)
  const [errors, setErrors] = useState([])
  const photo = photos[`${roomId}:${slot.id}`]

  async function handleFile(event) {
    const file = event.target.files[0]
    event.target.value = '' // lets the visitor pick the same file again
    if (!file) return

    setChecking(true)
    setErrors([])
    const result = await checkImageQuality(file)
    setChecking(false)

    if (!result.ok) {
      setErrors(result.errors)
      return
    }

    setPhoto(roomId, slot.id, {
      file,
      url: URL.createObjectURL(file),
      width: result.width,
      height: result.height,
      warnings: result.warnings,
    })
  }

  return (
    <div className={`photo-slot ${photo ? 'is-done' : ''}`}>
      <div className="photo-slot__preview">
        {photo ? (
          <img src={photo.url} alt={`Your ${slot.name.toLowerCase()} photo`} />
        ) : (
          <Camera size={32} aria-hidden="true" />
        )}
      </div>

      <div className="photo-slot__body">
        <h3>
          {slot.name}
          {slot.optional && (
            <span className="photo-slot__optional">Optional</span>
          )}
        </h3>
        <p className="photo-slot__hint">{slot.hint}</p>

        <div className="photo-slot__actions">
          <button
            type="button"
            className={`btn ${photo ? 'btn-outline' : 'btn-primary'}`}
            disabled={checking || disabled}
            onClick={() => inputRef.current.click()}
          >
            {photo ? 'Replace photo' : 'Add photo'}
          </button>
          {photo && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => removePhoto(roomId, slot.id)}
            >
              Remove
            </button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={handleFile}
        />

        <div role="status" aria-live="polite">
          {checking && <p className="photo-slot__status">Checking your photo…</p>}

          {errors.map((message) => (
            <p key={message} className="photo-slot__status photo-slot__status--error">
              <CircleX size={18} aria-hidden="true" /> {message}
            </p>
          ))}

          {photo && (
            <p className="photo-slot__status photo-slot__status--ok">
              <Check size={18} aria-hidden="true" /> Photo accepted ({photo.width}{' '}
              × {photo.height})
            </p>
          )}

          {photo?.warnings.map((message) => (
            <p key={message} className="photo-slot__status photo-slot__status--warn">
              <TriangleAlert size={18} aria-hidden="true" /> {message}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PhotoSlot