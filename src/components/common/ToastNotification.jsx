import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'

export default function ToastNotification() {
  const location = useLocation()
  const message = location.state?.toast
  const [dismissedKey, setDismissedKey] = useState(null)

  useEffect(() => {
    if (!message) return undefined
    const timer = window.setTimeout(() => setDismissedKey(location.key), 3500)
    return () => window.clearTimeout(timer)
  }, [location.key, message])

  const visible = Boolean(message && dismissedKey !== location.key)
  if (!visible || !message) return null
  return <div className="toast-notification" role="status"><span className="toast-check"><Check size={16} /></span><span>{message}</span><button onClick={() => setDismissedKey(location.key)} aria-label="ಸಂದೇಶ ಮುಚ್ಚಿ"><X size={16} /></button></div>
}
