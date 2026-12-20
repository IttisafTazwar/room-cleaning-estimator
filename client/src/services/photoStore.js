// Keeps accepted photos in the browser's own IndexedDB so they survive a page
// refresh. Nothing here is ever uploaded. Every function swallows errors, so if
// storage is blocked the site still works and simply won't remember photos.

const DB_NAME = 'room-estimator'
const STORE_NAME = 'photos'

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'))
      return
    }
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// Runs one action in a transaction. The action may return a function that
// collects its result, which is called once the transaction has finished.
async function run(mode, action) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode)
    const collect = action(transaction.objectStore(STORE_NAME))
    transaction.oncomplete = () => {
      db.close()
      resolve(collect ? collect() : undefined)
    }
    transaction.onerror = () => {
      db.close()
      reject(transaction.error)
    }
    transaction.onabort = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

export async function savePhoto(key, photo) {
  try {
    await run('readwrite', (store) => {
      store.put(
        {
          file: photo.file,
          width: photo.width,
          height: photo.height,
          warnings: photo.warnings,
        },
        key,
      )
    })
  } catch {
    // Storage blocked or full: the photo just won't survive a refresh.
  }
}

export async function deletePhoto(key) {
  try {
    await run('readwrite', (store) => {
      store.delete(key)
    })
  } catch {
    // Nothing to do.
  }
}

// Removes every photo that belongs to one room (keys look like "roomId:slotId").
export async function deletePhotosForRoom(roomId) {
  try {
    await run('readwrite', (store) => {
      store.delete(IDBKeyRange.bound(`${roomId}:`, `${roomId}:\uffff`))
    })
  } catch {
    // Nothing to do.
  }
}

export async function clearPhotos() {
  try {
    await run('readwrite', (store) => {
      store.clear()
    })
  } catch {
    // Nothing to do.
  }
}

// Returns [{ key, file, width, height, warnings }, ...], or [] if unavailable.
export async function loadPhotos() {
  try {
    const records = await run('readonly', (store) => {
      const keys = store.getAllKeys()
      const values = store.getAll()
      return () =>
        keys.result.map((key, index) => ({ key, ...values.result[index] }))
    })
    return records ?? []
  } catch {
    return []
  }
}