// The rules in one place, so they are easy to tune later.
export const RULES = {
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxBytes: 10 * 1024 * 1024,
  minLongSide: 1280,
  minShortSide: 720,
  minBrightness: 45, // 0 (black) to 255 (white)
  blurThreshold: 60, // lower numbers mean a blurrier photo
}

// Draws a small copy of the photo and measures how bright and how sharp it is.
function measure(bitmap) {
  const scale = 400 / Math.max(bitmap.width, bitmap.height)
  const width = Math.max(3, Math.round(bitmap.width * scale))
  const height = Math.max(3, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.drawImage(bitmap, 0, 0, width, height)
  const { data } = context.getImageData(0, 0, width, height)

  const gray = new Float32Array(width * height)
  let total = 0
  for (let i = 0; i < gray.length; i++) {
    const value =
      0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]
    gray[i] = value
    total += value
  }

  // Sharpness: how much the edges vary (variance of the Laplacian).
  let sum = 0
  let sumSquares = 0
  let count = 0
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      const laplacian =
        gray[i - width] + gray[i + width] + gray[i - 1] + gray[i + 1] - 4 * gray[i]
      sum += laplacian
      sumSquares += laplacian * laplacian
      count++
    }
  }
  const mean = sum / count

  return {
    brightness: total / gray.length,
    sharpness: sumSquares / count - mean * mean,
  }
}

export async function checkImageQuality(file) {
  const errors = []
  const warnings = []

  if (!RULES.allowedTypes.includes(file.type)) {
    return {
      ok: false,
      errors: ['Please use a JPG, PNG or WebP photo.'],
      warnings,
      width: 0,
      height: 0,
    }
  }

  if (file.size > RULES.maxBytes) {
    errors.push('This photo is larger than 10 MB. Try a smaller version.')
  }

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    return {
      ok: false,
      errors: ['We could not read this file. Try a different photo.'],
      warnings,
      width: 0,
      height: 0,
    }
  }

  const { width, height } = bitmap
  const longSide = Math.max(width, height)
  const shortSide = Math.min(width, height)

  if (longSide < RULES.minLongSide || shortSide < RULES.minShortSide) {
    errors.push(
      `This photo is ${width} × ${height}. We need at least ${RULES.minLongSide} × ${RULES.minShortSide}.`,
    )
  }

  const { brightness, sharpness } = measure(bitmap)
  bitmap.close()

  if (brightness < RULES.minBrightness) {
    errors.push('This photo is too dark. Turn on a light and try again.')
  } else if (sharpness < RULES.blurThreshold) {
    warnings.push(
      'This photo looks a little blurry. Hold the camera steady and retake it for the best result.',
    )
  }

  return { ok: errors.length === 0, errors, warnings, width, height }
}