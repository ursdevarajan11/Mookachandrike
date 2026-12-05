import { createContext, useContext, useState } from 'react'
import { demoUsers } from '../data/initialKannadaData'
import { MEMBER_GENDER_OPTIONS } from '../data/memberOptions'

const AuthContext = createContext(null)
const USERS_KEY = 'mooka-users-v1'
const SESSION_KEY = 'mooka-session-v1'
const BLOCKED_MESSAGE = 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
export const ADMIN_EMAIL = 'mookachandrike@gmail.com'
const ADMIN_LOGIN_NAME = 'ದೇವರಾಜ ರಾಜನ್'
const ADMIN_RECOVERY_PIN_HASH = '3dd03761a7033aef47ce66a4050921ce1da5da1aa91de5fa2ba441acfad4d806'

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

function loadUsers() {
  const saved = readStorage(USERS_KEY, null)
  return (saved?.length ? saved : demoUsers).filter((item) => item.id !== 'admin-demo')
}

async function hashPassword(password) {
  if (!globalThis.crypto?.subtle) throw new Error('ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳೀಯ ಪಾಸ್‌ವರ್ಡ್ ಪರಿಶೀಲನೆ ಲಭ್ಯವಿಲ್ಲ.')
  const bytes = new TextEncoder().encode(password)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function hashAdminLoginName(name) {
  return hashPassword(`admin-login-name:${name.trim().normalize('NFC').toLowerCase()}`)
}

async function hashAdminRecoveryPin(pin) {
  return hashPassword(`admin-recovery-pin:${pin.trim()}`)
}

function sessionUser(account) {
  return {
    id: account.id,
    name: account.name,
    role: account.role,
    city: account.city,
    email: account.email,
    phone: account.phone || '',
    profileImage: account.profileImage || '',
    dateOfBirth: account.dateOfBirth || '',
    gender: account.gender || '',
    occupation: account.occupation || '',
    bio: account.bio || '',
  }
}

function getLocalUser(users, session) {
  if (!session) return null
  const account = users.find((item) => item.id === session.id)
  if (!account || account.status === 'blocked' || account.role === 'admin') return null
  return sessionUser(account)
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers)
  const [user, setUser] = useState(() => getLocalUser(loadUsers(), readStorage(SESSION_KEY, null)))

  const saveUsers = (next) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(next))
    setUsers(next)
  }

  const login = async (identity, password) => {
    const normalized = identity.trim().toLowerCase()
    const passwordHash = await hashPassword(password)
    const account = users.find((item) =>
      [item.email, item.phone].filter(Boolean).some((value) => value.toLowerCase() === normalized)
      && (item.passwordHash === passwordHash || item.password === password),
    )
    if (!account) return { ok: false, message: 'ನೀವು ನಮೂದಿಸಿದ ವಿವರಗಳು ಸರಿಯಾಗಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪರಿಶೀಲಿಸಿ.' }
    if (account.role === 'admin') return { ok: false, message: 'ನಿರ್ವಾಹಕರು ಪ್ರತ್ಯೇಕ ನಿರ್ವಾಹಕ ಲಾಗಿನ್ ಬಳಸಿ.' }
    if (account.status === 'blocked') return { ok: false, message: BLOCKED_MESSAGE }

    const signedInUser = sessionUser(account)
    setUser(signedInUser)
    localStorage.setItem(SESSION_KEY, JSON.stringify(signedInUser))
    return { ok: true, user: signedInUser }
  }

  const loginAdmin = async (loginName, password) => {
    const account = users.find((item) => item.role === 'admin' && item.email?.toLowerCase() === ADMIN_EMAIL)
    if (!account) return { ok: false, message: 'ನಿರ್ವಾಹಕ ಖಾತೆಯನ್ನು ಇನ್ನೂ ರಚಿಸಿಲ್ಲ.' }
    const normalizedLoginName = typeof loginName === 'string' ? loginName.trim() : ''
    if (!normalizedLoginName) return { ok: false, message: 'ನಿರ್ವಾಹಕರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಾಗಿಲ್ಲ.' }
    const passwordHash = await hashPassword(password)
    const loginNameHash = await hashAdminLoginName(normalizedLoginName)
    const expectedLoginNameHash = account.loginNameHash || await hashAdminLoginName(ADMIN_LOGIN_NAME)
    if (account.passwordHash !== passwordHash && account.password !== password) {
      return { ok: false, message: 'ನಿರ್ವಾಹಕರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಾಗಿಲ್ಲ.' }
    }
    if (loginNameHash !== expectedLoginNameHash) {
      return { ok: false, message: 'ನಿರ್ವಾಹಕರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಾಗಿಲ್ಲ.' }
    }
    if (account.status === 'blocked') return { ok: false, message: BLOCKED_MESSAGE }

    if (account.loginNameHash !== expectedLoginNameHash) {
      const updatedUsers = users.map((item) => item.id === account.id ? { ...item, loginNameHash: expectedLoginNameHash } : item)
      saveUsers(updatedUsers)
    }
    const signedInUser = sessionUser(account)
    setUser(signedInUser)
    localStorage.removeItem(SESSION_KEY)
    return { ok: true, user: signedInUser }
  }

  const saveAdminPassword = async (newPassword) => {
    if (newPassword.length < 8) return { ok: false, message: 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಲಿ.' }
    const account = users.find((item) => item.role === 'admin' && item.email?.toLowerCase() === ADMIN_EMAIL)
    if (!account) return { ok: false, message: 'ನಿರ್ವಾಹಕ ಖಾತೆ ಲಭ್ಯವಿಲ್ಲ.' }

    const passwordHash = await hashPassword(newPassword)
    const updatedUsers = users.map((item) => {
      if (item.id !== account.id) return item
      const updatedAccount = { ...item, passwordHash }
      delete updatedAccount.password
      return updatedAccount
    })
    saveUsers(updatedUsers)
    return { ok: true }
  }

  const changeAdminPassword = async (currentPassword, newPassword) => {
    const account = users.find((item) => item.role === 'admin' && item.email?.toLowerCase() === ADMIN_EMAIL)
    if (!account) return { ok: false, message: 'ನಿರ್ವಾಹಕ ಖಾತೆ ಲಭ್ಯವಿಲ್ಲ.' }

    const currentPasswordHash = await hashPassword(currentPassword)
    if (account.passwordHash !== currentPasswordHash && account.password !== currentPassword) {
      return { ok: false, message: 'ಈಗಿನ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಾಗಿಲ್ಲ.' }
    }
    return saveAdminPassword(newPassword)
  }

  const verifyAdminRecoveryPin = async (pin) => {
    if (typeof pin !== 'string' || !/^\d{6}$/.test(pin.trim())) return false
    return (await hashAdminRecoveryPin(pin)) === ADMIN_RECOVERY_PIN_HASH
  }

  const recoverAdminCredentials = async (pin, loginName, password) => {
    if (!(await verifyAdminRecoveryPin(pin))) {
      return { ok: false, message: 'ಭದ್ರತಾ PIN ಸರಿಯಾಗಿಲ್ಲ.' }
    }
    const account = users.find((item) => item.role === 'admin' && item.email?.toLowerCase() === ADMIN_EMAIL)

    const normalizedLoginName = typeof loginName === 'string' ? loginName.trim() : ''
    if (normalizedLoginName.length < 3) return { ok: false, message: 'ಖಾಸಗಿ ನಿರ್ವಾಹಕ ಹೆಸರು ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳಿರಲಿ.' }
    if (typeof password !== 'string' || password.length < 8) return { ok: false, message: 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಲಿ.' }

    const [loginNameHash, passwordHash] = await Promise.all([
      hashAdminLoginName(normalizedLoginName),
      hashPassword(password),
    ])
    const updatedUsers = users.map((item) => {
      if (!account || item.id !== account.id) return item
      const updatedAccount = { ...item, loginNameHash, passwordHash }
      delete updatedAccount.password
      return updatedAccount
    })
    if (!account) {
      updatedUsers.push({
        id: 'admin-local',
        name: normalizedLoginName,
        email: ADMIN_EMAIL,
        role: 'admin',
        status: 'active',
        loginNameHash,
        passwordHash,
      })
    }
    saveUsers(updatedUsers)
    if (account && user?.id === account.id) {
      setUser(null)
      localStorage.removeItem(SESSION_KEY)
    }
    return { ok: true }
  }

  const register = async ({ name, city, identity, password, dateOfBirth, gender }) => {
    const normalized = identity.trim().toLowerCase()
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
    const isPhone = /^\+?[\d\s()-]{7,18}$/.test(normalized) && normalized.replace(/\D/g, '').length >= 7
    const [birthYear, birthMonth, birthDay] = (dateOfBirth || '').split('-').map(Number)
    const birthDate = new Date(birthYear, birthMonth - 1, birthDay)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (!isEmail && !isPhone) return { ok: false, message: 'ಸರಿಯಾದ ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.' }
    if (!dateOfBirth || birthDate.getFullYear() !== birthYear || birthDate.getMonth() !== birthMonth - 1 || birthDate.getDate() !== birthDay || birthDate > today) {
      return { ok: false, message: 'ಸರಿಯಾದ ಜನ್ಮ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' }
    }
    if (!MEMBER_GENDER_OPTIONS.includes(gender)) return { ok: false, message: 'ದಯವಿಟ್ಟು ಲಿಂಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' }
    if (normalized === ADMIN_EMAIL) return { ok: false, message: 'ಈ ಇಮೇಲ್ ನಿರ್ವಾಹಕರ ಖಾತೆಗೆ ಮೀಸಲಾಗಿದೆ.' }
    if (users.some((item) => item.email?.toLowerCase() === normalized || item.phone?.toLowerCase() === normalized)) {
      return { ok: false, message: 'ಈ ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ಈಗಾಗಲೇ ಖಾತೆ ಇದೆ.' }
    }

    const account = {
      id: `member-${Date.now()}`,
      name: name.trim(),
      city: city.trim(),
      dateOfBirth,
      gender,
      ...(isEmail ? { email: normalized } : { phone: normalized }),
      passwordHash: await hashPassword(password),
      role: 'member',
      status: 'active',
    }
    saveUsers([...users, account])
    const signedInUser = sessionUser(account)
    setUser(signedInUser)
    localStorage.setItem(SESSION_KEY, JSON.stringify(signedInUser))
    return { ok: true, user: signedInUser }
  }

  const logout = async () => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
    return { ok: true }
  }

  const updateUser = async (id, changes) => {
    const account = users.find((item) => item.id === id)
    if (!account) throw new Error('ಬಳಕೆದಾರರ ಖಾತೆ ಲಭ್ಯವಿಲ್ಲ.')
    const updatedAccount = { ...account, ...changes }
    const updatedUsers = users.map((item) => item.id === id ? { ...item, ...changes } : item)
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers))
    if (id === user?.id) {
      const updatedUser = sessionUser(updatedAccount)
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser))
      setUser(updatedUser)
    }
    setUsers(updatedUsers)
  }

  const deleteUser = async (id) => {
    saveUsers(users.filter((item) => item.id !== id))
  }

  const value = {
    user, users, login, loginAdmin, changeAdminPassword, verifyAdminRecoveryPin, recoverAdminCredentials,
    register, logout, updateUser, deleteUser,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
