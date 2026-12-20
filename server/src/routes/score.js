import { Router } from 'express'
import multer from 'multer'
import { detectImageType } from '../services/detectImageType.js'
import { scoreImage } from '../services/scoreImage.js'

const MAX_BYTES = 10 * 1024 * 1024
const ROOM_TYPES = ['bedroom', 'bathroom', 'kitchen', 'living-room']

// The photo is held in memory for the length of one request. It is never
// written to disk or stored.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
})

const router = Router()

router.post('/', upload.single('photo'), async (req, res) => {
  const { roomType, slotId } = req.body ?? {}

  if (!req.file) {
    return res.status(400).json({ error: 'Add a photo in the "photo" field.' })
  }
  if (!ROOM_TYPES.includes(roomType)) {
    return res.status(400).json({ error: 'Unknown room type.' })
  }
  if (typeof slotId !== 'string' || !/^[a-z-]{1,40}$/.test(slotId)) {
    return res.status(400).json({ error: 'Invalid photo slot.' })
  }

  // Do not trust the file type the browser claims. Look at the file itself.
  if (!detectImageType(req.file.buffer)) {
    return res.status(415).json({ error: 'Please use a JPG, PNG or WebP photo.' })
  }

  const result = await scoreImage({
    buffer: req.file.buffer,
    roomType,
    slotId,
  })
  res.json(result)
})

export default router