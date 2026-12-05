import { useState } from 'react'
import { Bell, Check, Trash2 } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'

export default function NotificationCenter({ admin = false }) {
  const { user } = useAuth()
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    clearNotifications,
  } = useData()
  const [error, setError] = useState('')
  const visible = notifications
    .filter((item) => item.recipientIds?.includes(user?.id) && !item.dismissedBy?.includes(user?.id))
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
  const unreadCount = visible.filter((item) => !item.readBy?.includes(user?.id)).length

  if (admin && user?.role !== 'admin') return <Navigate to="/notifications" replace />
  if (!admin && user?.role === 'admin') return <Navigate to="/admin/notifications" replace />

  const runAction = async (action) => {
    try {
      await action()
      setError('')
    } catch (actionError) {
      setError(actionError.message || 'ಸೂಚನೆಗಳನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  return <section className={`notification-center${admin ? ' notification-center-admin' : ''}`}>
    <div className="notification-heading">
      <div>
        <span className="eyebrow">{admin ? 'ನಿರ್ವಹಣಾ ವಿಭಾಗ' : 'ನಿಮ್ಮ ಖಾತೆ'}</span>
        <h1>ಸೂಚನೆಗಳು</h1>
        <p>{unreadCount ? `${unreadCount} ಓದದ ಸೂಚನೆಗಳು` : 'ನಿಮ್ಮ ಎಲ್ಲ ಸೂಚನೆಗಳನ್ನು ಓದಲಾಗಿದೆ.'}</p>
      </div>
      <div className="notification-actions">
        {unreadCount > 0 && <button type="button" onClick={() => runAction(markAllNotificationsRead)}><Check size={15} /> ಎಲ್ಲವನ್ನೂ ಓದಿದವು ಎಂದು ಗುರುತಿಸಿ</button>}
        {visible.length > 0 && <button type="button" onClick={() => runAction(clearNotifications)}><Trash2 size={15} /> ಎಲ್ಲವನ್ನೂ ತೆರವುಗೊಳಿಸಿ</button>}
      </div>
    </div>
    {error && <p className="notification-error" role="alert">{error}</p>}
    {visible.length ? <div className="notification-list">
      {visible.map((item) => {
        const unread = !item.readBy?.includes(user?.id)
        return <article className={`notification-item${unread ? ' notification-unread' : ''}`} key={item.id}>
          <span className="notification-item-icon"><Bell size={17} /></span>
          <Link to={item.path} className="notification-copy" onClick={() => runAction(() => markNotificationRead(item.id))}>
            <span className="notification-item-title">{item.title}{unread && <i aria-label="ಓದಿಲ್ಲ" />}</span>
            <span>{item.message}</span>
            <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('kn-IN')}</time>
          </Link>
          <button type="button" className="notification-dismiss" aria-label={`${item.title} ಸೂಚನೆಯನ್ನು ತೆರವುಗೊಳಿಸಿ`} title="ಈ ಸೂಚನೆಯನ್ನು ತೆರವುಗೊಳಿಸಿ" onClick={() => runAction(() => dismissNotification(item.id))}><Trash2 size={16} /></button>
        </article>
      })}
    </div> : <div className="notification-empty"><Bell size={25} /><b>ಸೂಚನೆಗಳಿಲ್ಲ</b><span>ಹೊಸ ನವೀಕರಣಗಳು ಬಂದಾಗ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.</span></div>}
  </section>
}
