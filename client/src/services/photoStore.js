// Keeps accepted photos in the browser's own IndexedDB so they survive a page
// refresh. Nothing here is ever uploaded. Every function swallows errors, so if
// storage is blocked the site still works and simply won't remember photos.

const DB_NAME = 'room-estimator'
const STORE_NAME = 'photos'

// Every open tab shares this storage, so a photo that is unknown to one tab may
// still be in use by another. Photos count as abandoned only when no open tab
// holds their room AND they have not been saved or loaded for this long.
const ABANDONED_AFTER_MS = 24 * 60 * 60 * 1000
const LOCK_PREFIX = 'room-estimator:room:'
const heldRooms = new Set()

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
          lastUsed: Date.now(),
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

// Tells other tabs that this tab is using a room. The browser releases the lock
// when the tab closes or reloads. Web Locks only exist on secure (https) pages;
// without them, only the age of a photo protects it.
export function holdRoom(roomId) {
  if (heldRooms.has(roomId) || !navigator.locks) return
  heldRooms.add(roomId)
  navigator.locks
    .request(
      `${LOCK_PREFIX}${roomId}`,
      { mode: 'shared' },
      () => new Promise(() => {}), // never resolves, so the lock stays held
    )
    .catch(() => heldRooms.delete(roomId))
}

// Marks photos as recently used. Photos deleted in the meantime stay deleted.
export async function touchPhotos(keys) {
  try {
    await run('readwrite', (store) => {
      keys.forEach((key) => {
        const request = store.get(key)
        request.onsuccess = () => {
          if (request.result) {
            store.put({ ...request.result, lastUsed: Date.now() }, key)
          }
        }
      })
    })
  } catch {
    // Nothing to do.
  }
}

// Deletes old photos left behind by closed tabs. Photos in ownRoomIds, or in a
// room held by any open tab, are never touched.
export async function deleteAbandonedPhotos(ownRoomIds) {
  try {
    const locks = navigator.locks ? (await navigator.locks.query()).held : []
    const inUse = new Set([
      ...ownRoomIds,
      ...locks
        .filter(({ name }) => name.startsWith(LOCK_PREFIX))
        .map(({ name }) => name.slice(LOCK_PREFIX.length)),
    ])
    const cutoff = Date.now() - ABANDONED_AFTER_MS

    await run('readwrite', (store) => {
      const request = store.openCursor()
      request.onsuccess = () => {
        const cursor = request.result
        if (!cursor) return
        const roomId = String(cursor.key).split(':')[0]
        if (!inUse.has(roomId) && (cursor.value.lastUsed ?? 0) < cutoff) {
          cursor.delete()
        }
        cursor.continue()
      }
    })
  } catch {
    // Nothing to do: they will be checked again on the next page load.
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