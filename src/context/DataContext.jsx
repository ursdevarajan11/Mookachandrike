import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { initialAboutContent, initialActivities, initialGallery, initialSettings, initialWritings } from '../data/initialKannadaData'
import { deleteWritingAttachments, saveWritingAttachments } from '../lib/writingAttachmentStore'
import { useAuth } from './AuthContext'

const DataContext = createContext(null)
const DATA_KEY = 'mooka-community-data-v1'

function readData() {
  try {
    const saved = JSON.parse(localStorage.getItem(DATA_KEY) || 'null')
    return saved || {}
  } catch {
    return {}
  }
}

function createId(prefix) {
  const suffix = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return `${prefix}-${suffix}`
}

const initialState = {
  writings: initialWritings,
  activities: initialActivities,
  gallery: initialGallery,
  inquiries: [],
  settings: initialSettings,
  aboutContent: initialAboutContent,
}

export function DataProvider({ children }) {
  const { user, users } = useAuth()
  const [stored, setStored] = useState(readData)
  const knownUserIds = useRef(new Set(users.map((item) => item.id)))
  const data = {
    ...initialState,
    ...stored,
    writings: stored.writings || initialWritings,
    activities: stored.activities || initialActivities,
    gallery: stored.gallery || initialGallery,
    inquiries: stored.inquiries || [],
    notifications: stored.notifications || [],
    settings: { ...initialSettings, ...stored.settings },
    aboutContent: stored.aboutContent || initialAboutContent,
  }

  const createNotification = (role, { title, message, path }) => {
    const recipientIds = users
      .filter((account) => account.role === role && account.status !== 'blocked')
      .map((account) => account.id)
    if (!recipientIds.length) return null
    return {
      id: createId('n'),
      title,
      message,
      path,
      recipientIds,
      readBy: [],
      dismissedBy: [],
      createdAt: new Date().toISOString(),
    }
  }

  const updateState = (changes, notification = null) => {
    const next = {
      ...data,
      ...changes,
      notifications: notification
        ? [...data.notifications, notification]
        : (changes.notifications || data.notifications),
    }
    localStorage.setItem(DATA_KEY, JSON.stringify(next))
    setStored(next)
  }

  useEffect(() => {
    const newMembers = users.filter((account) =>
      account.role === 'member' && account.status !== 'blocked' && !knownUserIds.current.has(account.id),
    )
    knownUserIds.current = new Set(users.map((account) => account.id))
    if (!newMembers.length) return

    const recipientIds = users
      .filter((account) => account.role === 'admin' && account.status !== 'blocked')
      .map((account) => account.id)
    if (!recipientIds.length) return

    const notification = {
      id: createId('n'),
      title: 'ಹೊಸ ಸದಸ್ಯರ ನೋಂದಣಿ',
      message: `${newMembers.length === 1 ? newMembers[0].name : `${newMembers.length} ಹೊಸ ಸದಸ್ಯರು`} ನೋಂದಾಯಿಸಿಕೊಂಡಿದ್ದಾರೆ.`,
      path: '/admin/users',
      recipientIds,
      readBy: [],
      dismissedBy: [],
      createdAt: new Date().toISOString(),
    }
    const next = { ...stored, notifications: [...(stored.notifications || []), notification] }
    localStorage.setItem(DATA_KEY, JSON.stringify(next))
    setStored(next)
  }, [users, stored])

  const addWriting = async ({ files = [], links = [], ...writing }) => {
    const fileAttachments = await saveWritingAttachments(files)
    try {
      const item = {
        ...writing,
        attachments: [...fileAttachments, ...links],
        id: createId('w'),
        authorId: user?.id || null,
        likes: 0,
        featured: false,
        status: 'pending',
        date: new Date().toISOString().slice(0, 10),
      }
      const notification = createNotification('admin', {
        title: 'ಹೊಸ ಬರಹ ಸಲ್ಲಿಕೆ',
        message: `${item.author} ಸಲ್ಲಿಸಿದ “${item.title}” ಬರಹ ಪರಿಶೀಲನೆಗೆ ಕಾಯುತ್ತಿದೆ.`,
        path: '/admin/writings?status=pending',
      })
      updateState({ writings: [item, ...data.writings] }, notification)
    } catch (error) {
      await deleteWritingAttachments(fileAttachments)
      throw error
    }
  }

  const addAdminWriting = async (writing) => {
    const item = {
      ...writing,
      id: createId('w'),
      authorId: user?.id || null,
      likes: 0,
      featured: false,
      status: 'approved',
      date: new Date().toISOString().slice(0, 10),
    }
    const notification = createNotification('member', {
      title: 'ಸಾಹಿತ್ಯ ಲೋಕಕ್ಕೆ ಹೊಸ ಬರಹ',
      message: `“${item.title}” ಎಂಬ ಹೊಸ ಬರಹವನ್ನು ಪ್ರಕಟಿಸಲಾಗಿದೆ.`,
      path: '/writings',
    })
    updateState({ writings: [item, ...data.writings] }, notification)
  }

  const updateWriting = async (id, changes) => {
    const previous = data.writings.find((item) => item.id === id)
    const updated = previous ? { ...previous, ...changes } : null
    const publicFields = ['title', 'author', 'category', 'content', 'excerpt', 'featured']
    const visibleChange = previous && updated && (
      (previous.status !== 'approved' && updated.status === 'approved')
      || (previous.status === 'approved' && publicFields.some((field) => previous[field] !== updated[field]))
    )
    const notification = visibleChange
      ? createNotification('member', {
        title: updated.featured !== previous.featured ? 'ಆಯ್ದ ಬರಹಗಳ ನವೀಕರಣ' : 'ಸಾಹಿತ್ಯ ಲೋಕ ನವೀಕರಣ',
        message: `“${updated.title}” ಬರಹವನ್ನು ${updated.status === 'approved' ? 'ನವೀಕರಿಸಲಾಗಿದೆ' : 'ಪ್ರಕಟಿಸಲಾಗಿದೆ'}.`,
        path: updated.featured !== previous.featured ? '/#featured' : '/writings',
      })
      : null
    updateState({ writings: data.writings.map((item) => item.id === id ? updated : item) }, notification)
  }

  const deleteWriting = async (id) => {
    const writing = data.writings.find((item) => item.id === id)
    const notification = writing?.status === 'approved'
      ? createNotification('member', {
        title: 'ಸಾಹಿತ್ಯ ಲೋಕ ನವೀಕರಣ',
        message: `“${writing.title}” ಬರಹವನ್ನು ಸಾಹಿತ್ಯ ಲೋಕದಿಂದ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.`,
        path: '/writings',
      })
      : null
    updateState({ writings: data.writings.filter((item) => item.id !== id) }, notification)
    await deleteWritingAttachments(writing?.attachments || [])
  }

  const addActivity = async (activity) => {
    const item = { ...activity, id: createId('a') }
    const notification = createNotification('member', {
      title: 'ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮಗಳ ನವೀಕರಣ',
      message: `“${item.title}” ಕಾರ್ಯಕ್ರಮವನ್ನು ಸೇರಿಸಲಾಗಿದೆ.`,
      path: '/activities',
    })
    updateState({ activities: [item, ...data.activities] }, notification)
  }

  const updateActivity = async (id, changes) => {
    const previous = data.activities.find((item) => item.id === id)
    const updated = previous ? { ...previous, ...changes } : null
    const notification = previous && updated && JSON.stringify(previous) !== JSON.stringify(updated)
      ? createNotification('member', {
        title: 'ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮಗಳ ನವೀಕರಣ',
        message: `“${updated.title}” ಕಾರ್ಯಕ್ರಮವನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.`,
        path: '/activities',
      })
      : null
    updateState({ activities: data.activities.map((item) => item.id === id ? updated : item) }, notification)
  }

  const deleteActivity = async (id) => {
    const activity = data.activities.find((item) => item.id === id)
    const notification = activity
      ? createNotification('member', {
        title: 'ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮಗಳ ನವೀಕರಣ',
        message: `“${activity.title}” ಕಾರ್ಯಕ್ರಮವನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ.`,
        path: '/activities',
      })
      : null
    updateState({ activities: data.activities.filter((item) => item.id !== id) }, notification)
  }

  const addGalleryItem = async (galleryItem) => {
    const item = { ...galleryItem, id: createId('g') }
    const notification = createNotification('member', {
      title: 'ಚಿತ್ರಸಂಪುಟ ನವೀಕರಣ',
      message: `“${item.title}” ಚಿತ್ರಸಂಪುಟಕ್ಕೆ ಸೇರಿಸಲಾಗಿದೆ.`,
      path: '/gallery',
    })
    updateState({ gallery: [item, ...data.gallery] }, notification)
  }

  const updateGalleryItem = async (id, changes) => {
    const previous = data.gallery.find((item) => item.id === id)
    const updated = previous ? { ...previous, ...changes } : null
    const notification = previous && updated && JSON.stringify(previous) !== JSON.stringify(updated)
      ? createNotification('member', {
        title: 'ಚಿತ್ರಸಂಪುಟ ನವೀಕರಣ',
        message: `“${updated.title}” ಚಿತ್ರಸಂಪುಟದ ಅಂಶವನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.`,
        path: '/gallery',
      })
      : null
    updateState({ gallery: data.gallery.map((item) => item.id === id ? updated : item) }, notification)
  }

  const deleteGalleryItem = async (id) => {
    const galleryItem = data.gallery.find((item) => item.id === id)
    const notification = galleryItem
      ? createNotification('member', {
        title: 'ಚಿತ್ರಸಂಪುಟ ನವೀಕರಣ',
        message: `“${galleryItem.title}” ಚಿತ್ರಸಂಪುಟದಿಂದ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.`,
        path: '/gallery',
      })
      : null
    updateState({ gallery: data.gallery.filter((item) => item.id !== id) }, notification)
  }

  const addInquiry = async (inquiry) => {
    const item = { ...inquiry, id: createId('m'), created_at: new Date().toISOString(), resolved: false }
    const notification = createNotification('admin', {
      title: 'ಹೊಸ ಸಂಪರ್ಕ ಸಂದೇಶ',
      message: `${item.name} ಅವರಿಂದ “${item.subject}” ಕುರಿತು ಸಂದೇಶ ಬಂದಿದೆ.`,
      path: '/admin/messages',
    })
    updateState({ inquiries: [item, ...data.inquiries] }, notification)
  }

  const deleteInquiry = async (id) => {
    updateState({ inquiries: data.inquiries.filter((item) => item.id !== id) })
  }

  const updateSettings = async (settings) => {
    const nextSettings = { ...data.settings, ...settings }
    const notification = JSON.stringify(data.settings) !== JSON.stringify(nextSettings)
      ? createNotification('member', {
        title: 'ವೆಬ್‌ಸೈಟ್ ನವೀಕರಣ',
        message: 'ಮುಖಪುಟದ ಪ್ರಕಟಣೆ ಅಥವಾ ವೆಬ್‌ಸೈಟ್ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.',
        path: '/',
      })
      : null
    updateState({ settings: nextSettings }, notification)
  }

  const updateAboutContent = async (aboutContent) => {
    const notification = JSON.stringify(data.aboutContent) !== JSON.stringify(aboutContent)
      ? createNotification('member', {
        title: 'ನಮ್ಮ ಬಗ್ಗೆ ಪುಟ ನವೀಕರಣ',
        message: 'ನಮ್ಮ ಬಗ್ಗೆ ಪುಟದ ಮಾಹಿತಿಯನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.',
        path: '/about',
      })
      : null
    updateState({ aboutContent }, notification)
  }

  const markNotificationRead = async (id) => {
    if (!user?.id) return
    updateState({
      notifications: data.notifications.map((item) => item.id === id
        ? { ...item, readBy: [...new Set([...(item.readBy || []), user.id])] }
        : item),
    })
  }

  const markAllNotificationsRead = async () => {
    if (!user?.id) return
    updateState({
      notifications: data.notifications.map((item) => item.recipientIds?.includes(user.id)
        ? { ...item, readBy: [...new Set([...(item.readBy || []), user.id])] }
        : item),
    })
  }

  const dismissNotification = async (id) => {
    if (!user?.id) return
    updateState({
      notifications: data.notifications.map((item) => item.id === id
        ? { ...item, dismissedBy: [...new Set([...(item.dismissedBy || []), user.id])] }
        : item),
    })
  }

  const clearNotifications = async () => {
    if (!user?.id) return
    updateState({
      notifications: data.notifications.map((item) => item.recipientIds?.includes(user.id)
        ? { ...item, dismissedBy: [...new Set([...(item.dismissedBy || []), user.id])] }
        : item),
    })
  }

  const likeWriting = async (id) => {
    if (!user?.id) throw new Error('ಮೆಚ್ಚುಗೆ ನೀಡಲು ಲಾಗಿನ್ ಆಗಬೇಕು.')
    const writing = data.writings.find((item) => item.id === id)
    if (!writing) throw new Error('ಬರಹ ಲಭ್ಯವಿಲ್ಲ.')
    const likedBy = Array.isArray(writing.likedBy) ? writing.likedBy : []
    const hasLiked = likedBy.includes(user.id)
    const nextLikedBy = hasLiked ? likedBy.filter((userId) => userId !== user.id) : [...likedBy, user.id]
    const likes = Math.max(0, (Number(writing.likes) || 0) + (hasLiked ? -1 : 1))
    updateState({
      writings: data.writings.map((item) => item.id === id ? { ...item, likes, likedBy: nextLikedBy } : item),
    })
    return { liked: !hasLiked, likes }
  }

  const value = {
    ...data, addWriting, addAdminWriting, updateWriting, deleteWriting, addActivity, updateActivity,
    deleteActivity, addGalleryItem, updateGalleryItem, deleteGalleryItem, addInquiry, deleteInquiry,
    updateSettings, updateAboutContent, likeWriting, markNotificationRead, markAllNotificationsRead,
    dismissNotification, clearNotifications,
  }
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used within DataProvider')
  return context
}
