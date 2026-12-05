const DATABASE_NAME = 'mookachandrike-writing-attachments'
const DATABASE_VERSION = 1
const STORE_NAME = 'attachments'

export const MAX_WRITING_ATTACHMENT_BYTES = 722 * 1024 * 1024

const supportedExtensions = new Set(['pdf', 'doc', 'docx', 'odt', 'rtf', 'txt', 'md', 'csv'])
const supportedImageExtensions = new Set(['avif', 'bmp', 'gif', 'jpeg', 'jpg', 'png', 'svg', 'webp'])

export function isSupportedWritingFile(file) {
  const extension = file.name.toLowerCase().split('.').pop()
  return file.type?.startsWith('image/') || supportedExtensions.has(extension) || supportedImageExtensions.has(extension)
}

export function formatAttachmentSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function openDatabase() {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error('ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಕಡತ ಸಂಗ್ರಹಣೆ ಲಭ್ಯವಿಲ್ಲ.'))
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(new Error('ಕಡತ ಸಂಗ್ರಹಣೆಯನ್ನು ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'))
    request.onblocked = () => reject(new Error('ಕಡತ ಸಂಗ್ರಹಣೆ ಇನ್ನೊಂದು ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯಲಾಗಿದೆ. ಆ ಟ್ಯಾಬ್ ಮುಚ್ಚಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'))
  })
}

function createAttachmentId() {
  return globalThis.crypto?.randomUUID?.() || `attachment-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function storageFailure(error) {
  if (error?.name === 'QuotaExceededError') {
    return new Error('ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಲಗತ್ತುಗಳನ್ನು ಉಳಿಸಲು ಸಾಕಷ್ಟು ಸಂಗ್ರಹ ಸ್ಥಳವಿಲ್ಲ.')
  }
  return new Error('ಲಗತ್ತುಗಳನ್ನು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.')
}

export async function saveWritingAttachments(files) {
  if (!files.length) return []

  for (const file of files) {
    if (!isSupportedWritingFile(file)) {
      throw new Error('PDF, Word, ಚಿತ್ರ ಅಥವಾ ಪಠ್ಯ ಕಡತಗಳನ್ನು ಮಾತ್ರ ಲಗತ್ತಿಸಬಹುದು.')
    }
    if (file.size > MAX_WRITING_ATTACHMENT_BYTES) {
      throw new Error('ಪ್ರತಿ ಲಗತ್ತು ಕಡತದ ಗಾತ್ರ 722 MB ಮೀರಬಾರದು.')
    }
  }

  const database = await openDatabase()
  const attachments = files.map((file) => ({
    id: createAttachmentId(),
    kind: 'file',
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
  }))

  return new Promise((resolve, reject) => {
    let transaction
    try {
      transaction = database.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      files.forEach((file, index) => {
        store.put({ ...attachments[index], blob: file })
      })
    } catch (error) {
      database.close()
      reject(storageFailure(error))
      return
    }

    transaction.oncomplete = () => {
      database.close()
      resolve(attachments)
    }
    transaction.onabort = () => {
      database.close()
      reject(storageFailure(transaction.error))
    }
    transaction.onerror = () => {
      database.close()
      reject(storageFailure(transaction.error))
    }
  })
}

export async function getWritingAttachment(id) {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    let request
    try {
      request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id)
    } catch (error) {
      database.close()
      reject(storageFailure(error))
      return
    }

    request.onsuccess = () => {
      database.close()
      if (!request.result?.blob) {
        reject(new Error('ಈ ಲಗತ್ತು ಕಡತ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.'))
        return
      }
      resolve(request.result.blob)
    }
    request.onerror = () => {
      database.close()
      reject(storageFailure(request.error))
    }
  })
}

export async function deleteWritingAttachments(attachments = []) {
  const fileIds = attachments.filter((item) => item.kind === 'file').map((item) => item.id)
  if (!fileIds.length) return

  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    let transaction
    try {
      transaction = database.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      fileIds.forEach((id) => store.delete(id))
    } catch (error) {
      database.close()
      reject(storageFailure(error))
      return
    }

    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onabort = () => {
      database.close()
      reject(storageFailure(transaction.error))
    }
    transaction.onerror = () => {
      database.close()
      reject(storageFailure(transaction.error))
    }
  })
}
