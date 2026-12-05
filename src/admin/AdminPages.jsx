import { Fragment, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Activity, ArrowLeft, ArrowRight, Bell, BookOpen, Check, Image, LayoutDashboard, LogOut, Mail, Menu, Pencil, Plus, Settings, ShieldCheck, Trash2, UserRound, Users, X } from 'lucide-react'
import { ADMIN_EMAIL, useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { Logo, Notice } from '../components/common/Shared'
import WritingAttachments from '../components/common/WritingAttachments'

const adminLinks = [
  ['/admin', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', LayoutDashboard],
  ['/admin/notifications', 'ಸೂಚನೆಗಳು', Bell],
  ['/admin/writings', 'ಸಾಹಿತ್ಯ ಲೋಕ ನಿರ್ವಹಣೆ', BookOpen],
  ['/admin/users', 'ಸದಸ್ಯರ ನಿರ್ವಹಣೆ', Users],
  ['/admin/activities', 'ನಮ್ಮ ಚಟುವಟಿಕೆಗಳು', Activity],
  ['/admin/gallery', 'ಚಿತ್ರಸಂಪುಟ', Image],
  ['/admin/about', 'ನಮ್ಮ ಬಗ್ಗೆ ನಿರ್ವಹಣೆ', BookOpen],
  ['/admin/messages', 'ಸಂಪರ್ಕ ಸಂದೇಶಗಳು', Mail],
  ['/admin/settings', 'ತಾಣದ ಸೆಟ್ಟಿಂಗ್ಸ್', Settings],
]

const adminPageSequence = [
  '/admin',
  '/admin/notifications',
  '/admin/writings',
  '/admin/users',
  '/admin/activities',
  '/admin/gallery',
  '/admin/about',
  '/admin/messages',
  '/admin/settings',
  '/admin/profile',
]

function AdminAvatar({ user }) {
  return <span className="avatar">{user?.profileImage
    ? <img src={user.profileImage} alt="" />
    : user?.name?.slice(0, 1)}</span>
}

export function AdminLayout() {
  const { user, logout } = useAuth()
  const { notifications } = useData()
  const [drawer, setDrawer] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const currentIndex = adminPageSequence.indexOf(location.pathname)
  const unreadNotifications = notifications.filter((item) =>
    item.recipientIds?.includes(user?.id) && !item.readBy?.includes(user?.id) && !item.dismissedBy?.includes(user?.id),
  ).length

  const signOut = async () => {
    try {
      const result = await logout()
      if (!result.ok) { setLogoutError(result.message); return }
      setLogoutError('')
      navigate('/', { replace: true, state: { toast: 'ನೀವು ಯಶಸ್ವಿಯಾಗಿ ಲಾಗ್ ಔಟ್ ಆಗಿದ್ದೀರಿ.', scrollToHome: true } })
    } catch (error) {
      setLogoutError(error.message || 'ಲಾಗ್ ಔಟ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
    }
  }
  return <div className="admin-shell">
    {drawer && <button className="admin-scrim" onClick={() => setDrawer(false)} aria-label="ಮೆನು ಮುಚ್ಚಿ" />}
    <aside className={`admin-sidebar${drawer ? ' admin-sidebar-open' : ''}`}>
      <Link to="/admin" className="admin-brand"><Logo small /><span><b>ಮೂಕಚಂದ್ರಿಕೆ</b><small>ನಿರ್ವಾಹಕ ಫಲಕ</small></span><button className="admin-drawer-close" onClick={(event) => { event.preventDefault(); setDrawer(false) }} aria-label="ಮುಚ್ಚಿ"><X /></button></Link>
      <span className="sidebar-label">ನಿರ್ವಹಣೆ</span>
      <nav>{adminLinks.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setDrawer(false)}><Icon size={18} />{label}{to === '/admin/notifications' && unreadNotifications > 0 && <span className="sidebar-count">{unreadNotifications > 99 ? '99+' : unreadNotifications}</span>}{to === '/admin/messages' && <span className="sidebar-dot" />}</NavLink>)}</nav>
      <div className="sidebar-bottom"><Link to="/" className="live-site-link">ವೆಬ್‌ಸೈಟ್ ನೋಡಿ <ArrowRight size={15} /></Link><NavLink to="/admin/profile" state={{ from: `${location.pathname}${location.search}` }} className="admin-profile-link" onClick={() => setDrawer(false)}><UserRound size={16} /> ನಿರ್ವಾಹಕರ ಪ್ರೊಫೈಲ್</NavLink><div className="admin-user-mini"><AdminAvatar user={user} /><span><b>{user?.name}</b><small>ನಿರ್ವಾಹಕರು</small></span><button onClick={signOut} title="ಲಾಗ್ ಔಟ್" aria-label="ಲಾಗ್ ಔಟ್"><LogOut size={17} /></button></div></div>
    </aside>
    <div className="admin-workspace"><header className="admin-topbar"><button className="icon-button admin-menu-button" onClick={() => setDrawer(true)} aria-label="ಮೆನು ತೆರೆಯಿರಿ"><Menu /></button><div className="admin-history-controls admin-top-history-controls" role="group" aria-label="ನಿರ್ವಾಹಕ ಪುಟ ಸಂಚಾರ"><button type="button" disabled={currentIndex <= 0} onClick={() => currentIndex > 0 && navigate(adminPageSequence[currentIndex - 1])} aria-label="ಹಿಂದಿನ ನಿರ್ವಾಹಕ ಪುಟ" title="ಹಿಂದಿನ ಪುಟ"><ArrowLeft size={17} /></button><button type="button" disabled={currentIndex < 0 || currentIndex >= adminPageSequence.length - 1} onClick={() => currentIndex >= 0 && currentIndex < adminPageSequence.length - 1 && navigate(adminPageSequence[currentIndex + 1])} aria-label="ಮುಂದಿನ ನಿರ್ವಾಹಕ ಪುಟ" title="ಮುಂದಿನ ಪುಟ"><ArrowRight size={17} /></button></div><div className="admin-top-title"><span className="admin-top-eyebrow">ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ</span><b>ನಿರ್ವಾಹಕರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್</b></div><div className="admin-top-actions"><Link to="/" className="admin-live-link">ವೆಬ್‌ಸೈಟ್ ನೋಡಿ <ArrowRight size={15} /></Link><Link className="notification-bell admin-notification-bell" to="/admin/notifications" aria-label={`ಸೂಚನೆಗಳು${unreadNotifications ? `, ${unreadNotifications} ಓದದವು` : ''}`} title="ಸೂಚನೆಗಳು"><Bell size={19} />{unreadNotifications > 0 && <span className="notification-count">{unreadNotifications > 99 ? '99+' : unreadNotifications}</span>}</Link><AdminAvatar user={user} /><button className="top-logout" onClick={signOut} title="ಲಾಗ್ ಔಟ್" aria-label="ಲಾಗ್ ಔಟ್"><LogOut size={16} /><span>ಲಾಗ್ ಔಟ್</span></button></div></header>{logoutError && <div className="connection-error" role="alert">{logoutError}</div>}<main className="admin-content"><Outlet /></main></div>
  </div>
}

export function AdminLoginPage() {
  const { user, loginAdmin } = useAuth()
  const navigate = useNavigate()
  const [loginName, setLoginName] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  if (user?.role === 'admin') return <Navigate to="/admin" replace />

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    try {
      const result = await loginAdmin(loginName, password)
      if (!result?.ok) {
        setMessage(result?.message || 'ಕ್ರಿಯೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ.')
        return
      }
      navigate('/admin', { replace: true })
    } catch (loginError) {
      setMessage(loginError.message || 'ನಿರ್ವಾಹಕರ ಪ್ರವೇಶ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  return <div className="auth-page">
    <div className="auth-aside"><div className="auth-quote-mark">“</div><h2>ಅಕ್ಷರಗಳ ನಡುವೆ<br />ನಮ್ಮ ಆತ್ಮೀಯತೆ</h2><p>ಕನ್ನಡದ ಓದುಗರ ಮತ್ತು ಬರಹಗಾರರ ಕುಟುಂಬಕ್ಕೆ ಸುಸ್ವಾಗತ.</p><span>ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ</span></div>
    <div className="auth-main">
      <form className="auth-form" onSubmit={submit}>
        <Link to="/" className="back-link"><ArrowLeft size={16} /> ಮುಖಪುಟಕ್ಕೆ ಮರಳಿ</Link>
        <span className="eyebrow">ನಿರ್ವಾಹಕರ ವಿಭಾಗ</span>
        <h1>ಲಾಗಿನ್</h1>
        <p className="muted">ಸ್ಥಿರ ಇಮೇಲ್, ಖಾಸಗಿ ನಿರ್ವಾಹಕ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.</p>
        <div className="demo-mode-warning" role="note">ಇದು ಸ್ಥಳೀಯ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಮಾತ್ರ. ಖಾಸಗಿ ನಿರ್ವಾಹಕ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಪರಿಶೀಲನೆಯಾಗುತ್ತವೆ; ಇದು ನೈಜ ಎರಡು-ಹಂತದ ದೃಢೀಕರಣ ಅಥವಾ ಸರ್ವರ್ ಭದ್ರತೆ ಅಲ್ಲ.</div>
        <Notice message={message} type="error" onClose={() => setMessage('')} />
        <label>ಇಮೇಲ್ / ಮೊಬೈಲ್ ಸಂಖ್ಯೆ<input type="email" autoComplete="username" value={ADMIN_EMAIL} readOnly /></label>
        <label>ಖಾಸಗಿ ನಿರ್ವಾಹಕ ಹೆಸರು<input required autoComplete="off" name="admin-login-name" value={loginName} onChange={(event) => setLoginName(event.target.value)} placeholder="ನಿಮ್ಮ ಖಾಸಗಿ ಹೆಸರನ್ನು ನಮೂದಿಸಿ" /></label>
        <label>ಪಾಸ್‌ವರ್ಡ್<input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ" /></label>
        <button className="button button-primary button-full">ಲಾಗಿನ್</button>
      </form>
    </div>
  </div>
}

export function AdminRecoveryPage() {
  const { verifyAdminRecoveryPin, recoverAdminCredentials } = useAuth()
  const [pin, setPin] = useState('')
  const [verified, setVerified] = useState(false)
  const [loginName, setLoginName] = useState('')
  const [confirmLoginName, setConfirmLoginName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('error')

  const unlock = async (event) => {
    event.preventDefault()
    setNotice('')
    try {
      if (!(await verifyAdminRecoveryPin(pin))) {
        setNoticeType('error')
        setNotice('ಭದ್ರತಾ PIN ಸರಿಯಾಗಿಲ್ಲ.')
        return
      }
      setVerified(true)
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message || 'PIN ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  const save = async (event) => {
    event.preventDefault()
    setNotice('')
    if (loginName.trim().normalize('NFC').toLowerCase() !== confirmLoginName.trim().normalize('NFC').toLowerCase()) {
      setNoticeType('error')
      setNotice('ಖಾಸಗಿ ನಿರ್ವಾಹಕ ಹೆಸರುಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.')
      return
    }
    if (password !== confirmPassword) {
      setNoticeType('error')
      setNotice('ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.')
      return
    }
    try {
      const result = await recoverAdminCredentials(pin, loginName, password)
      if (!result.ok) {
        setNoticeType('error')
        setNotice(result.message)
        return
      }
      setVerified(false)
      setPin('')
      setLoginName('')
      setConfirmLoginName('')
      setPassword('')
      setConfirmPassword('')
      setNoticeType('success')
      setNotice('ನಿರ್ವಾಹಕರ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಲಾಗಿದೆ. ವೆಬ್‌ಸೈಟ್‌ನ ಇತರ ಮಾಹಿತಿಯನ್ನು ಉಳಿಸಲಾಗಿದೆ.')
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message || 'ನಿರ್ವಾಹಕರ ವಿವರಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  return <div className="auth-page">
    <div className="auth-aside"><div className="auth-quote-mark">❋</div><h2>ನಿರ್ವಾಹಕರ<br />ಖಾತೆ ಮರುಹೊಂದಿಕೆ</h2><p>ನಿರ್ವಾಹಕರ ಲಾಗಿನ್ ಹೆಸರನ್ನು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ನವೀಕರಿಸಿ.</p><span>ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ</span></div>
    <div className="auth-main">
      {verified
        ? <form className="auth-form" onSubmit={save}>
          <Link to="/" className="back-link"><ArrowLeft size={16} /> ಮುಖಪುಟಕ್ಕೆ ಮರಳಿ</Link>
          <span className="eyebrow">ಖಾತೆ ಭದ್ರತೆ</span>
          <h1>ಲಾಗಿನ್ ವಿವರಗಳನ್ನು ಬದಲಿಸಿ</h1>
          <p className="muted">ಹೊಸ ಖಾಸಗಿ ನಿರ್ವಾಹಕ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ.</p>
          <div className="demo-mode-warning" role="note">ಬದಲಾವಣೆಗಳು ನಿರ್ವಾಹಕ ಖಾತೆಗೆ ಮಾತ್ರ ಅನ್ವಯಿಸುತ್ತವೆ. ಬರಹಗಳು, ಸದಸ್ಯರು, ಸಂದೇಶಗಳು ಮತ್ತು ತಾಣದ ಮಾಹಿತಿಯನ್ನು ಅಳಿಸಲಾಗುವುದಿಲ್ಲ.</div>
          <Notice message={notice} type={noticeType} onClose={() => setNotice('')} />
          <label>ಹೊಸ ಖಾಸಗಿ ನಿರ್ವಾಹಕ ಹೆಸರು<input required minLength={3} maxLength={80} autoComplete="off" value={loginName} onChange={(event) => setLoginName(event.target.value)} /></label>
          <label>ಖಾಸಗಿ ಹೆಸರು ದೃಢೀಕರಿಸಿ<input required minLength={3} maxLength={80} autoComplete="off" value={confirmLoginName} onChange={(event) => setConfirmLoginName(event.target.value)} /></label>
          <label>ಹೊಸ ಪಾಸ್‌ವರ್ಡ್<input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <label>ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ<input required type="password" minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
          <button className="button button-primary button-full">ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ</button>
        </form>
        : <form className="auth-form" onSubmit={unlock}>
          <Link to="/" className="back-link"><ArrowLeft size={16} /> ಮುಖಪುಟಕ್ಕೆ ಮರಳಿ</Link>
          <span className="eyebrow">ಖಾತೆ ಭದ್ರತೆ</span>
          <h1>ನಿರ್ವಾಹಕ ವಿವರಗಳನ್ನು ಮರುಹೊಂದಿಸಿ</h1>
          <p className="muted">ಮುಂದುವರಿಯಲು ಭದ್ರತಾ PIN ನಮೂದಿಸಿ.</p>
          <div className="demo-mode-warning" role="note">ಇದು ಬ್ರೌಸರ್‌ನಲ್ಲಿನ ಸ್ಥಳೀಯ ಪರಿಶೀಲನೆ ಮಾತ್ರ; ನೈಜ ಸರ್ವರ್ ಭದ್ರತೆ ಅಲ್ಲ. ವೆಬ್‌ಸೈಟ್‌ನ ಇತರ ಮಾಹಿತಿಯನ್ನು ಬದಲಾಯಿಸುವುದಿಲ್ಲ.</div>
          <Notice message={notice} type={noticeType} onClose={() => setNotice('')} />
          <label>ಭದ್ರತಾ PIN<input required type="password" inputMode="numeric" maxLength={6} autoComplete="off" value={pin} onChange={(event) => setPin(event.target.value)} /></label>
          <button className="button button-primary button-full">PIN ಪರಿಶೀಲಿಸಿ</button>
          <Link to="/admin/login" className="auth-switch">ಲಾಗಿನ್ ಪುಟಕ್ಕೆ ಮರಳಿ</Link>
        </form>}
    </div>
  </div>
}

function AdminHeading({ eyebrow = 'ನಿರ್ವಹಣಾ ವಿಭಾಗ', title, description, children }) {
  return <div className="admin-page-heading">
    <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>
    <div className="admin-heading-actions">
      {children}
    </div>
  </div>
}

export function AdminDashboard() {
  const { users } = useAuth()
  const { writings, activities, inquiries } = useData()
  const pending = writings.filter((item) => item.status === 'pending')
  const stats = [
    ['ಒಟ್ಟು ಸದಸ್ಯರು', users.filter((item) => item.role === 'member').length, Users, '/admin/users'],
    ['ಅನುಮೋದಿತ ಬರಹಗಳು', writings.filter((item) => item.status === 'approved').length, BookOpen, '/admin/writings?status=approved'],
    ['ಅನುಮೋದನೆಗೆ ಬಾಕಿ', pending.length, ShieldCheck, '/admin/writings?status=pending'],
    ['ಒಟ್ಟು ಚಟುವಟಿಕೆಗಳು', activities.length, Activity, '/admin/activities'],
    ['ಹೊಸ ಸಂದೇಶಗಳು', inquiries.length, Mail, '/admin/messages'],
  ]
  return <>
    <AdminHeading eyebrow="ಇಂದಿನ ನೋಟ" title="ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" description="ನಿಮ್ಮ ಸಾಹಿತ್ಯ ಸಮುದಾಯದ ಇತ್ತೀಚಿನ ಸ್ಥಿತಿಗತಿ." />
    <div className="demo-mode-warning" role="status">ಸ್ಥಳೀಯ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಮೋಡ್: ಖಾತೆಗಳು ಮತ್ತು ಬದಲಾವಣೆಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಉಳಿಯುತ್ತವೆ; ಇದು ಸುರಕ್ಷಿತ ಸರ್ವರ್ ಲಾಗಿನ್ ಅಥವಾ ಹಂಚಿಕೆಯ ಸಂಗ್ರಹವಲ್ಲ.</div>
    <div className="stats-grid">{stats.map(([label, count, Icon, to]) => <Link className="stat-card" to={to} key={label}><span className="stat-icon"><Icon size={19} /></span><span className="stat-label">{label}</span><b>{count}</b><small>ವಿವರಗಳನ್ನು ತೆರೆಯಲು ಆಯ್ಕೆಮಾಡಿ</small></Link>)}</div>
    <section className="admin-panel"><div className="panel-heading"><div><h2>ಅನುಮೋದನೆಗೆ ಕಾಯುತ್ತಿರುವ ಬರಹಗಳು</h2><p>ಪರಿಶೀಲಿಸಿ ಪ್ರಕಟಣೆಗೆ ಅನುಮೋದಿಸಿ.</p></div><Link to="/admin/writings?status=pending">ಎಲ್ಲ ಬಾಕಿ ಬರಹಗಳು <ArrowRight size={15} /></Link></div>{pending.length ? pending.slice(0, 5).map((item) => <div className="pending-row" key={item.id}><span className="pending-icon"><BookOpen size={17} /></span><span className="pending-title"><b>{item.title}</b><small>{item.author} · {item.category}</small></span><span className="pending-date">{new Date(`${item.date}T00:00:00`).toLocaleDateString('kn-IN')}</span><Link className="review-link" to="/admin/writings?status=pending">ಪರಿಶೀಲಿಸಿ</Link></div>) : <div className="empty-admin"><Check size={18} /> ಪರಿಶೀಲನೆಗೆ ಬರಹಗಳಿಲ್ಲ. ಎಲ್ಲವೂ ನವೀಕೃತವಾಗಿದೆ.</div>}</section>
  </>
}

export function ManageWritings() {
  const { user } = useAuth()
  const { writings, addAdminWriting, updateWriting, deleteWriting } = useData()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('status') === 'approved' ? 'approved' : 'pending'
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [noticePlacement, setNoticePlacement] = useState('list')
  const [editing, setEditing] = useState(null)
  const [newWriting, setNewWriting] = useState({ title: '', author: '', category: 'ಕನ್ನಡ ಕವನಗಳು', content: '' })
  const selected = writings.filter((item) => item.status === (tab === 'pending' ? 'pending' : 'approved'))
  const notifyError = (error, placement = 'list') => { setNoticePlacement(placement); setNoticeType('error'); setNotice(error.message || 'ಕ್ರಿಯೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ.') }
  const approve = async (item) => {
    try {
      await updateWriting(item.id, { status: 'approved' })
      setNoticeType('success')
      setNoticePlacement('list')
      setNotice('ಬರಹವನ್ನು ಅನುಮೋದಿಸಿ ಪ್ರಕಟಿಸಲಾಗಿದೆ.')
    } catch (error) { notifyError(error) }
  }
  const toggleFeatured = async (item) => {
    try {
      await updateWriting(item.id, { featured: !item.featured })
      setNoticeType('success')
      setNoticePlacement('list')
      setNotice(item.featured ? 'ಮುಖಪುಟದ ಆಯ್ಕೆಯಿಂದ ಬರಹವನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ.' : 'ಬರಹವನ್ನು ಮುಖಪುಟದಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.')
    } catch (error) { notifyError(error) }
  }
  const removeWriting = async (item) => {
    try { await deleteWriting(item.id); setNoticePlacement('list'); setNoticeType('success'); setNotice('ಬರಹವನ್ನು ಅಳಿಸಲಾಗಿದೆ.') }
    catch (error) { notifyError(error) }
  }
  const saveEdit = async (event) => {
    event.preventDefault()
    try {
      await updateWriting(editing.id, {
        title: editing.title.trim(),
        author: editing.author.trim(),
        category: editing.category,
        content: editing.content.trim(),
        excerpt: editing.content.trim().replace(/\s+/g, ' ').slice(0, 115) + '…',
      })
      setEditing(null)
      setNoticeType('success')
      setNoticePlacement('list')
      setNotice('ಬರಹದ ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.')
    } catch (error) { notifyError(error) }
  }
  const createWriting = async (event) => {
    event.preventDefault()
    try {
      const content = newWriting.content.trim()
      await addAdminWriting({
        title: newWriting.title.trim(),
        author: newWriting.author.trim() || user?.name || 'ಮೂಕಚಂದ್ರಿಕೆ',
        category: newWriting.category,
        content,
        excerpt: content.replace(/\s+/g, ' ').slice(0, 115) + (content.length > 115 ? '…' : ''),
      })
      setNewWriting({ title: '', author: '', category: 'ಕನ್ನಡ ಕವನಗಳು', content: '' })
      setSearchParams({ status: 'approved' })
      setNoticeType('success')
      setNoticePlacement('form')
      setNotice('ಹೊಸ ಬರಹವನ್ನು ಪ್ರಕಟಿಸಲಾಗಿದೆ.')
    } catch (error) { notifyError(error, 'form') }
  }
  return <>
    <AdminHeading title="ಬರಹಗಳ ನಿರ್ವಹಣೆ" description="ಸದಸ್ಯರು ಸಲ್ಲಿಸಿದ ಬರಹಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ತಿದ್ದುಪಡಿ ಮಾಡಿ ಅಥವಾ ಮುಖಪುಟದಲ್ಲಿ ಆಯ್ಕೆಮಾಡಿ." />
    <form className="admin-form-card" onSubmit={createWriting}>
      <h2>ಹೊಸ ಸಾಹಿತ್ಯ ಕೃತಿ ಸೇರಿಸಿ</h2>
      <div className="admin-form-grid">
        <label>ಶೀರ್ಷಿಕೆ<input required maxLength={180} value={newWriting.title} onChange={(event) => setNewWriting({ ...newWriting, title: event.target.value })} /></label>
        <label>ಬರಹಗಾರರ ಹೆಸರು<input value={newWriting.author} onChange={(event) => setNewWriting({ ...newWriting, author: event.target.value })} placeholder={user?.name || 'ಬರಹಗಾರರ ಹೆಸರು'} /></label>
        <label>ವಿಭಾಗ<select value={newWriting.category} onChange={(event) => setNewWriting({ ...newWriting, category: event.target.value })}>{['ಕನ್ನಡ ಕವನಗಳು', 'ಸಣ್ಣ ಕಥೆಗಳು', 'ಚುಟುಕುಗಳು', 'ಸಾಹಿತ್ಯ ಚಿಂತನೆಗಳು'].map((category) => <option key={category}>{category}</option>)}</select></label>
        <label className="span-two">ಪೂರ್ಣ ಬರಹ<textarea required minLength={1} rows={5} value={newWriting.content} onChange={(event) => setNewWriting({ ...newWriting, content: event.target.value })} /></label>
      </div>
      <button className="button button-primary button-small"><Plus size={15} /> ಬರಹ ಪ್ರಕಟಿಸಿ</button>
      {noticePlacement === 'form' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    </form>
    <div className="admin-tabs">
      <button className={tab === 'pending' ? 'active' : ''} onClick={() => setSearchParams({ status: 'pending' })}>ಬಾಕಿ ಇರುವವು <span>{writings.filter((item) => item.status === 'pending').length}</span></button>
      <button className={tab === 'approved' ? 'active' : ''} onClick={() => setSearchParams({ status: 'approved' })}>ಪ್ರಕಟಿತ <span>{writings.filter((item) => item.status === 'approved').length}</span></button>
    </div>
    <div className="admin-writing-list">
      {selected.map((item) => <article className="manage-writing-card" key={item.id}>
        <div className="manage-writing-main"><span className="category-tag">{item.category}</span><h2>{item.title}</h2><p className="muted">{item.author} · {new Date(`${item.date}T00:00:00`).toLocaleDateString('kn-IN')}</p><p className="manage-excerpt">{item.content}</p><WritingAttachments attachments={item.attachments} /></div>
        <div className="manage-writing-actions">
          <button className="edit-icon" onClick={() => setEditing({ ...item })} aria-label="ಬರಹ ತಿದ್ದುಪಡಿ"><Pencil size={16} /></button>
          {tab === 'pending'
            ? <button className="button button-primary button-small" onClick={() => approve(item)}><Check size={15} /> ಅನುಮೋದಿಸಿ</button>
            : <button className={`button button-small ${item.featured ? 'button-featured' : 'button-outline'}`} onClick={() => toggleFeatured(item)}><BookOpen size={15} /> {item.featured ? 'ಆಯ್ಕೆಯಿಂದ ತೆಗೆ' : 'ಮುಖಪುಟದಲ್ಲಿ ತೋರಿಸಿ'}</button>}
          <button className="danger-icon" onClick={() => removeWriting(item)} aria-label="ಬರಹ ಅಳಿಸಿ"><Trash2 size={17} /></button>
        </div>
      </article>)}
      {selected.length === 0 && <div className="empty-state"><BookOpen /><p>ಈ ವಿಭಾಗದಲ್ಲಿ ಬರಹಗಳಿಲ್ಲ.</p></div>}
    </div>
    {noticePlacement === 'list' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    {editing && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setEditing(null)}><form className="reading-modal admin-edit-form" onSubmit={saveEdit} aria-label="ಬರಹ ತಿದ್ದುಪಡಿ"><button type="button" className="modal-close" onClick={() => setEditing(null)} aria-label="ಮುಚ್ಚಿ"><X /></button><h2>ಬರಹ ತಿದ್ದುಪಡಿ</h2><label>ಶೀರ್ಷಿಕೆ<input required value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></label><label>ಬರಹಗಾರರ ಹೆಸರು<input required value={editing.author} onChange={(event) => setEditing({ ...editing, author: event.target.value })} /></label><label>ವಿಭಾಗ<select value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })}>{['ಕನ್ನಡ ಕವನಗಳು', 'ಸಣ್ಣ ಕಥೆಗಳು', 'ಚುಟುಕುಗಳು', 'ಸಾಹಿತ್ಯ ಚಿಂತನೆಗಳು'].map((category) => <option key={category}>{category}</option>)}</select></label><label>ಪೂರ್ಣ ಬರಹ<textarea required rows={10} value={editing.content} onChange={(event) => setEditing({ ...editing, content: event.target.value })} /></label><button className="button button-primary button-small">ಬದಲಾವಣೆ ಉಳಿಸಿ <Check size={15} /></button></form></div>}
  </>
}

export function ManageUsers() {
  const { users, user, updateUser, deleteUser } = useAuth()
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [expandedMemberId, setExpandedMemberId] = useState(null)
  const members = users.filter((item) => item.role === 'member')
  const changeStatus = async (member) => {
    try {
      await updateUser(member.id, { status: member.status === 'blocked' ? 'active' : 'blocked' })
      setNoticeType('success')
      setNotice(member.status === 'blocked' ? 'ಸದಸ್ಯರ ಖಾತೆಯನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ.' : 'ಸದಸ್ಯರ ಖಾತೆಯನ್ನು ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ.')
    } catch (error) { setNoticeType('error'); setNotice(error.message) }
  }
  const removeMember = async (member) => {
    if (member.id === user?.id) return
    try { await deleteUser(member.id); setNoticeType('success'); setNotice('ಸದಸ್ಯರ ಖಾತೆಯನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ.') }
    catch (error) { setNoticeType('error'); setNotice(error.message) }
  }
  return <>
    <AdminHeading title="ಸದಸ್ಯರ ನಿರ್ವಹಣೆ" description="ಸದಸ್ಯರ ಖಾತೆಯ ಮಾಹಿತಿ ಮತ್ತು ಸ್ಥಿತಿಯನ್ನು ನಿರ್ವಹಿಸಿ." />
    <div className="table-scroll">
      <table className="admin-table">
        <thead><tr><th>ಸದಸ್ಯರು</th><th>ಊರು</th><th>ಇಮೇಲ್ / ಮೊಬೈಲ್</th><th>ಪಾತ್ರ</th><th>ಸ್ಥಿತಿ</th><th>ಕ್ರಿಯೆ</th></tr></thead>
        <tbody>{members.map((member) => <Fragment key={member.id}>
          <tr>
            <td>
              <div className="member-name-cell">
                <span className="table-person"><AdminAvatar user={member} /><b>{member.name}</b></span>
                <button type="button" className="table-action" aria-expanded={expandedMemberId === member.id} aria-controls={`member-profile-${member.id}`} onClick={() => setExpandedMemberId((current) => current === member.id ? null : member.id)}>{expandedMemberId === member.id ? 'ವಿವರ ಮರೆಮಾಡಿ' : 'ವಿವರ ನೋಡಿ'}</button>
              </div>
            </td>
            <td>{member.city || '—'}</td>
            <td>{member.email || member.phone}</td>
            <td>ಸದಸ್ಯರು</td>
            <td><span className={`status-badge ${member.status === 'blocked' ? 'status-blocked' : ''}`}>{member.status === 'blocked' ? 'ನಿರ್ಬಂಧಿತ' : 'ಸಕ್ರಿಯ'}</span></td>
            <td><div className="table-actions"><button className="table-action" onClick={() => changeStatus(member)}>{member.status === 'blocked' ? 'ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'ನಿರ್ಬಂಧಿಸಿ'}</button><button className="danger-icon" onClick={() => removeMember(member)} aria-label="ಸದಸ್ಯರನ್ನು ತೆಗೆದುಹಾಕಿ" disabled={member.id === user?.id}><Trash2 size={16} /></button></div></td>
          </tr>
          {expandedMemberId === member.id && <tr id={`member-profile-${member.id}`} className="member-details-row">
            <td colSpan={6}>
              <div className="member-profile-details">
                <AdminAvatar user={member} />
                <div className="member-profile-fields">
                  <div><small>ಜನ್ಮ ದಿನಾಂಕ</small><span>{member.dateOfBirth ? new Date(`${member.dateOfBirth}T00:00:00`).toLocaleDateString('kn-IN') : 'ನಮೂದಿಸಿಲ್ಲ'}</span></div>
                  <div><small>ಲಿಂಗ</small><span>{member.gender || 'ನಮೂದಿಸಿಲ್ಲ'}</span></div>
                  <div><small>ಉದ್ಯೋಗ / ವೃತ್ತಿ</small><span>{member.occupation || 'ನಮೂದಿಸಿಲ್ಲ'}</span></div>
                  <div className="member-bio"><small>ಪರಿಚಯ</small><span>{member.bio || 'ನಮೂದಿಸಿಲ್ಲ'}</span></div>
                </div>
              </div>
            </td>
          </tr>}
        </Fragment>)}</tbody>
      </table>
      {members.length === 0 && <div className="empty-state">ಸದಸ್ಯರು ಇನ್ನೂ ನೋಂದಾಯಿಸಿಲ್ಲ.</div>}
    </div>
    <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />
  </>
}

const activityTypes = ['ಸಾಹಿತ್ಯ ಕಾರ್ಯಕ್ರಮಗಳು', 'ಕವನ / ಕಥಾ ಸ್ಪರ್ಧೆಗಳು', 'ಕನ್ನಡ ದಿನಾಚರಣೆಗಳು']
const galleryCategories = ['ಕಾರ್ಯಕ್ರಮದ ಪೋಸ್ಟರ್‌ಗಳು', 'ಕವಿಗಳ ಮಾಹಿತಿ', 'ಛಾಯಾಚಿತ್ರಗಳು', 'ಸಮುದಾಯದ ನೆನಪುಗಳು']
const blankActivity = { title: '', type: activityTypes[0], date: '', venue: '', description: '', status: 'upcoming', registration: '' }

export function ManageActivities() {
  const { activities, addActivity, updateActivity, deleteActivity } = useData()
  const [form, setForm] = useState(blankActivity)
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [noticePlacement, setNoticePlacement] = useState('form')
  const save = async (event) => {
    event.preventDefault()
    try {
      if (editing) await updateActivity(editing, form)
      else await addActivity(form)
      setNoticeType('success')
      setNoticePlacement('form')
      setNotice(editing ? 'ಚಟುವಟಿಕೆಯನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.' : 'ಹೊಸ ಚಟುವಟಿಕೆಯನ್ನು ಸೇರಿಸಲಾಗಿದೆ.')
      setForm(blankActivity); setEditing(null)
    } catch (error) { setNoticePlacement('form'); setNoticeType('error'); setNotice(error.message) }
  }
  const removeActivity = async (id) => {
    try { await deleteActivity(id); setNoticePlacement('list'); setNoticeType('success'); setNotice('ಚಟುವಟಿಕೆಯನ್ನು ಅಳಿಸಲಾಗಿದೆ.') }
    catch (error) { setNoticePlacement('list'); setNoticeType('error'); setNotice(error.message) }
  }
  const edit = (item) => { setEditing(item.id); setForm({ ...blankActivity, ...item }); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  return <>
    <AdminHeading title="ಚಟುವಟಿಕೆಗಳ ನಿರ್ವಹಣೆ" description="ಕಾರ್ಯಕ್ರಮಗಳು, ಸ್ಪರ್ಧೆಗಳು ಮತ್ತು ಕನ್ನಡ ಆಚರಣೆಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ತಿದ್ದುಪಡಿ ಮಾಡಿ." />
    <form className="admin-form-card" onSubmit={save}>
      <h2>{editing ? 'ಚಟುವಟಿಕೆ ತಿದ್ದುಪಡಿ' : 'ಹೊಸ ಚಟುವಟಿಕೆ ಸೇರಿಸಿ'}</h2>
      <div className="admin-form-grid">
        <label>ಕಾರ್ಯಕ್ರಮದ ಹೆಸರು<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>ವಿಭಾಗ<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{activityTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
        <label>ದಿನಾಂಕ<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <label>ಸ್ಥಳ / ಆನ್‌ಲೈನ್<input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></label>
        <label className="span-two">ವಿವರಣೆ<textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label>ಸ್ಥಿತಿ<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="upcoming">ಚಾಲ್ತಿಯಲ್ಲಿದೆ</option><option value="completed">ಮುಕ್ತಾಯವಾಗಿದೆ</option></select></label>
        <label>ಸೂಚನೆ<input value={form.registration} onChange={(e) => setForm({ ...form, registration: e.target.value })} /></label>
      </div>
      <div className="form-actions">
        <button className="button button-primary button-small"><Plus size={15} /> {editing ? 'ನವೀಕರಿಸಿ' : 'ಚಟುವಟಿಕೆ ಸೇರಿಸಿ'}</button>
        {editing && <button type="button" className="button button-outline button-small" onClick={() => { setEditing(null); setForm(blankActivity) }}>ರದ್ದುಮಾಡಿ</button>}
      </div>
      {noticePlacement === 'form' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    </form>
    <div className="admin-item-list">
      {activities.map((item) => <div className="admin-list-row" key={item.id}><span className="row-icon"><CalendarIcon /></span><span className="row-title"><b>{item.title}</b><small>{item.type} · {new Date(`${item.date}T00:00:00`).toLocaleDateString('kn-IN')}</small></span><button className="table-action" onClick={() => edit(item)}>ತಿದ್ದುಪಡಿ</button><button className="danger-icon" onClick={() => removeActivity(item.id)} aria-label="ಚಟುವಟಿಕೆ ಅಳಿಸಿ"><Trash2 size={16} /></button></div>)}
    </div>
    {noticePlacement === 'list' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
  </>
}

function CalendarIcon() { return <Activity size={17} /> }

export function ManageGallery() {
  const { gallery, addGalleryItem, updateGalleryItem, deleteGalleryItem } = useData()
  const [form, setForm] = useState({ title: '', type: 'ಕಾರ್ಯಕ್ರಮದ ಪೋಸ್ಟರ್‌ಗಳು', subtitle: '', description: '', works: '', image: '' })
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [noticePlacement, setNoticePlacement] = useState('form')
  const emptyForm = { title: '', type: 'ಕಾರ್ಯಕ್ರಮದ ಪೋಸ್ಟರ್‌ಗಳು', subtitle: '', description: '', works: '', image: '' }
  const submit = async (event) => {
    event.preventDefault()
    try {
      if (editing) await updateGalleryItem(editing, form)
      else await addGalleryItem(form)
      setNoticeType('success')
      setNoticePlacement('form')
      setNotice(editing ? 'ಚಿತ್ರಸಂಪುಟದ ಅಂಶವನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.' : 'ಚಿತ್ರಸಂಪುಟಕ್ಕೆ ಹೊಸ ಅಂಶ ಸೇರಿಸಲಾಗಿದೆ.')
      setForm(emptyForm)
      setEditing(null)
    } catch (error) { setNoticePlacement('form'); setNoticeType('error'); setNotice(error.message) }
  }
  const edit = (item) => {
    setEditing(item.id)
    setForm({ ...emptyForm, ...item })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const remove = async (id) => {
    try { await deleteGalleryItem(id); setNoticePlacement('list'); setNoticeType('success'); setNotice('ಚಿತ್ರಸಂಪುಟದ ಅಂಶವನ್ನು ಅಳಿಸಲಾಗಿದೆ.') }
    catch (error) { setNoticePlacement('list'); setNoticeType('error'); setNotice(error.message) }
  }
  const upload = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) { setNoticePlacement('form'); setNoticeType('error'); setNotice('ಚಿತ್ರದ ಗಾತ್ರ 2 MB ಒಳಗಿರಲಿ ಮತ್ತು ಚಿತ್ರ ಕಡತವಾಗಿರಲಿ.'); return }
    const reader = new FileReader()
    reader.onload = () => setForm((current) => ({ ...current, image: String(reader.result) }))
    reader.onerror = () => { setNoticePlacement('form'); setNoticeType('error'); setNotice('ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.') }
    reader.readAsDataURL(file)
  }
  return <>
    <AdminHeading title="ಚಿತ್ರಸಂಪುಟ ನಿರ್ವಹಣೆ" description="ಕವಿಗಳ ಮಾಹಿತಿ, ಕಾರ್ಯಕ್ರಮದ ಪೋಸ್ಟರ್‌ಗಳು ಮತ್ತು ನೆನಪುಗಳನ್ನು ನಿರ್ವಹಿಸಿ." />
    <form className="admin-form-card" onSubmit={submit}>
      <h2>{editing ? 'ಚಿತ್ರಸಂಪುಟದ ಅಂಶ ತಿದ್ದುಪಡಿ' : 'ಚಿತ್ರಸಂಪುಟಕ್ಕೆ ಸೇರಿಸಿ'}</h2>
      <div className="admin-form-grid">
        <label>ಶೀರ್ಷಿಕೆ<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>ವಿಭಾಗ<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{galleryCategories.map((type) => <option key={type}>{type}</option>)}</select></label>
        <label>ಉಪಶೀರ್ಷಿಕೆ / ಕಾಲಘಟ್ಟ<input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></label>
        <label>ಚಿತ್ರದ ವಿಳಾಸ<input value={form.image.startsWith('data:') ? '' : form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></label>
        <label className="span-two">ವಿವರಣೆ<textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        {form.type === 'ಕವಿಗಳ ಮಾಹಿತಿ' && <label className="span-two">ಪ್ರಮುಖ ಕೃತಿಗಳು<input value={form.works} onChange={(e) => setForm({ ...form, works: e.target.value })} /></label>}
        <label className="file-upload span-two">ಅಥವಾ ಸ್ಥಳೀಯ ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ<input type="file" accept="image/*" onChange={upload} /><small>ಗರಿಷ್ಠ 2 MB. ಚಿತ್ರವು ಈ ಸಾಧನದ ಸ್ಥಳೀಯ ಸಂಗ್ರಹದಲ್ಲಿರುತ್ತದೆ.</small></label>
      </div>
      {form.image && <img className="admin-image-preview" src={form.image} alt="ಆಯ್ಕೆ ಮಾಡಿದ ಚಿತ್ರ" />}
      <div className="form-actions">
        <button className="button button-primary button-small"><Plus size={15} /> {editing ? 'ಬದಲಾವಣೆ ಉಳಿಸಿ' : 'ಸೇರಿಸಿ'}</button>
        {editing && <button type="button" className="button button-outline button-small" onClick={() => { setEditing(null); setForm(emptyForm) }}>ರದ್ದುಮಾಡಿ</button>}
      </div>
      {noticePlacement === 'form' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    </form>
    <div className="admin-gallery-list">
      {gallery.map((item) => <div className="admin-gallery-row" key={item.id}>{item.image ? <img src={item.image} alt="" /> : <span className="row-icon"><Image size={17} /></span>}<span className="row-title"><b>{item.title}</b><small>{item.type}</small></span><button className="edit-icon" onClick={() => edit(item)} aria-label="ಚಿತ್ರಸಂಪುಟದ ಅಂಶ ತಿದ್ದುಪಡಿ"><Pencil size={16} /></button><button className="danger-icon" onClick={() => remove(item.id)} aria-label="ಚಿತ್ರಸಂಪುಟ ಅಂಶ ಅಳಿಸಿ"><Trash2 size={16} /></button></div>)}
    </div>
    {noticePlacement === 'list' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
  </>
}

export function ManageMessages() {
  const { inquiries, deleteInquiry } = useData()
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const remove = async (id) => {
    try { await deleteInquiry(id); setNoticeType('success'); setNotice('ಸಂದೇಶವನ್ನು ಅಳಿಸಲಾಗಿದೆ.') }
    catch (error) { setNoticeType('error'); setNotice(error.message) }
  }
  return <>
    <AdminHeading title="ಸಂಪರ್ಕ ಸಂದೇಶಗಳು" description="ಸಂಪರ್ಕ ಪುಟದ ಮೂಲಕ ಬಂದ ಸಂದೇಶಗಳನ್ನು ಪರಿಶೀಲಿಸಿ." />
    {inquiries.length ? <div className="message-list">{inquiries.map((item) => <article className="message-card" key={item.id}><div className="message-card-head"><span className="avatar">{item.name.slice(0, 1)}</span><div><h2>{item.name}</h2><small>{item.contact} · {new Date(item.created_at || item.createdAt).toLocaleString('kn-IN')}</small></div><button className="danger-icon" onClick={() => remove(item.id)} aria-label="ಸಂದೇಶ ಅಳಿಸಿ"><Trash2 size={17} /></button></div><b className="message-subject">{item.subject}</b><p>{item.message}</p></article>)}</div> : <div className="empty-admin empty-admin-box"><Mail size={24} /><span>ಹೊಸ ಸಂದೇಶಗಳಿಲ್ಲ.</span></div>}
    <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />
  </>
}

export function ManageAbout() {
  const { aboutContent, updateAboutContent } = useData()
  const [draft, setDraft] = useState(null)
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const form = draft || aboutContent
  const editForm = (update) => setDraft((current) => update(current || JSON.parse(JSON.stringify(aboutContent))))

  const updateSection = (index, key, value) => {
    editForm((current) => ({
      ...current,
      sections: current.sections.map((section, sectionIndex) => sectionIndex === index
        ? { ...section, [key]: value }
        : section),
    }))
  }
  const addSection = () => {
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}`
    editForm((current) => ({
      ...current,
      sections: [...current.sections, { id: `about-${id}`, title: '', text: '' }],
    }))
  }
  const removeSection = (id) => {
    editForm((current) => ({ ...current, sections: current.sections.filter((section) => section.id !== id) }))
  }
  const updateValue = (index, value) => {
    editForm((current) => ({
      ...current,
      values: current.values.map((item, valueIndex) => valueIndex === index ? value : item),
    }))
  }
  const submit = async (event) => {
    event.preventDefault()
    const content = {
      ...form,
      sections: form.sections.map((section) => ({
        ...section,
        title: section.title.trim(),
        text: section.text.trim(),
      })),
      valuesTitle: form.valuesTitle.trim(),
      valuesDescription: form.valuesDescription.trim(),
      values: form.values.map((value) => value.trim()).filter(Boolean),
    }
    if (!content.sections.length || content.sections.some((section) => !section.title || !section.text)) {
      setNoticeType('error')
      setNotice('ಕನಿಷ್ಠ ಒಂದು ವಿಭಾಗ ಇರಲಿ; ಪ್ರತಿ ವಿಭಾಗಕ್ಕೂ ಶೀರ್ಷಿಕೆ ಮತ್ತು ವಿವರಣೆ ಅಗತ್ಯ.')
      return
    }
    if (!content.valuesTitle || !content.values.length) {
      setNoticeType('error')
      setNotice('ಸಮುದಾಯದ ಮೌಲ್ಯಗಳ ಶೀರ್ಷಿಕೆ ಮತ್ತು ಕನಿಷ್ಠ ಒಂದು ಮೌಲ್ಯ ನಮೂದಿಸಿ.')
      return
    }
    try {
      await updateAboutContent(content)
      setDraft(content)
      setNoticeType('success')
      setNotice('ನಮ್ಮ ಬಗ್ಗೆ ಪುಟದ ಮಾಹಿತಿಯನ್ನು ಉಳಿಸಲಾಗಿದೆ.')
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message || 'ನಮ್ಮ ಬಗ್ಗೆ ಮಾಹಿತಿಯನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  return <>
    <AdminHeading title="ನಮ್ಮ ಬಗ್ಗೆ ನಿರ್ವಹಣೆ" description="ಪರಿಚಯ, ಉದ್ದೇಶ, ಧ್ಯೇಯ, ಆಶಯಗಳು ಮತ್ತು ಸಮುದಾಯದ ಮೌಲ್ಯಗಳನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ." >
      <Link to="/about" className="button button-outline button-small">ಸಾರ್ವಜನಿಕ ಪುಟ ನೋಡಿ <ArrowRight size={15} /></Link>
    </AdminHeading>
    <div className="demo-mode-warning" role="status">ಸ್ಥಳೀಯ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಮೋಡ್: ಬದಲಾವಣೆಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಉಳಿಯುತ್ತವೆ; ಇತರ ಸಾಧನಗಳೊಂದಿಗೆ ಹಂಚಲಾಗುವುದಿಲ್ಲ.</div>
    {noticeType === 'error' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} />}
    <form className="admin-form-card settings-form" onSubmit={submit}>
      <h2>ನಮ್ಮ ಬಗ್ಗೆ ವಿಭಾಗಗಳು</h2>
      {form.sections.map((section, index) => <fieldset className="about-admin-section" key={section.id}>
        <legend>{section.title || `ವಿಭಾಗ ${index + 1}`}</legend>
        <label>ಶೀರ್ಷಿಕೆ<input required maxLength={120} value={section.title} onChange={(event) => updateSection(index, 'title', event.target.value)} /></label>
        <label>ವಿವರಣೆ<textarea required rows={5} value={section.text} onChange={(event) => updateSection(index, 'text', event.target.value)} /></label>
        <button type="button" className="button button-outline button-small" onClick={() => removeSection(section.id)}><Trash2 size={15} /> ವಿಭಾಗ ತೆಗೆದುಹಾಕಿ</button>
      </fieldset>)}
      <button type="button" className="button button-outline button-small" onClick={addSection}><Plus size={15} /> ವಿಭಾಗ ಸೇರಿಸಿ</button>
      <fieldset className="about-admin-section">
        <legend>ಸಮುದಾಯದ ಮೌಲ್ಯಗಳು</legend>
        <label>ಶೀರ್ಷಿಕೆ<input required maxLength={120} value={form.valuesTitle} onChange={(event) => editForm((current) => ({ ...current, valuesTitle: event.target.value }))} /></label>
        <label>ಸಣ್ಣ ಪರಿಚಯ<textarea rows={2} value={form.valuesDescription} onChange={(event) => editForm((current) => ({ ...current, valuesDescription: event.target.value }))} /></label>
        <div className="about-value-editor">{form.values.map((value, index) => <div className="about-value-row" key={`value-${index}`}><label>ಮೌಲ್ಯ {index + 1}<input required maxLength={80} value={value} onChange={(event) => updateValue(index, event.target.value)} /></label><button type="button" className="danger-icon" onClick={() => editForm((current) => ({ ...current, values: current.values.filter((_, valueIndex) => valueIndex !== index) }))} aria-label={`ಮೌಲ್ಯ ${index + 1} ಅಳಿಸಿ`}><Trash2 size={16} /></button></div>)}</div>
        <button type="button" className="button button-outline button-small" onClick={() => editForm((current) => ({ ...current, values: [...current.values, ''] }))}><Plus size={15} /> ಮೌಲ್ಯ ಸೇರಿಸಿ</button>
      </fieldset>
      <button className="button button-primary button-small">ಬದಲಾವಣೆ ಉಳಿಸಿ <Check size={15} /></button>
      {noticeType === 'success' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    </form>
  </>
}

export function SiteSettings() {
  const { settings, updateSettings } = useData()
  const [editedForm, setEditedForm] = useState(null)
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const form = editedForm || settings
  const changeField = (key, value) => setEditedForm((current) => ({ ...(current || settings), [key]: value }))
  const submit = async (event) => {
    event.preventDefault()
    try { await updateSettings(form); setEditedForm(null); setNoticeType('success'); setNotice('ತಾಣದ ಸೆಟ್ಟಿಂಗ್ಸ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.') }
    catch (error) { setNoticeType('error'); setNotice(error.message) }
  }
  return <>
    <AdminHeading title="ತಾಣದ ಸೆಟ್ಟಿಂಗ್ಸ್" description="ಮುಖಪುಟದ ಪ್ರಕಟಣೆ ಮತ್ತು ಸಮುದಾಯದ ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಿ." />
    {noticeType === 'error' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} />}
    <form className="admin-form-card settings-form" onSubmit={submit}>
      <h2>ಸಾರ್ವಜನಿಕ ತಾಣದ ವಿವರಗಳು</h2>
      <label>ಮುಖಪುಟದ ಪ್ರಕಟಣೆ<textarea rows={3} value={form.announcement} onChange={(e) => changeField('announcement', e.target.value)} /></label>
      <label>ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ಹೆಸರು<input value={form.instagramId} onChange={(e) => changeField('instagramId', e.target.value)} /></label>
      <label>ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ವಿಳಾಸ<input type="url" value={form.instagramUrl} onChange={(e) => changeField('instagramUrl', e.target.value)} /></label>
      <label>ಸಂಪರ್ಕ ಇಮೇಲ್<input type="email" value={form.email} onChange={(e) => changeField('email', e.target.value)} /></label>
      <label>ಗೂಗಲ್ ಫಾರ್ಮ್ ವಿಳಾಸ<input type="url" value={form.formUrl} onChange={(e) => changeField('formUrl', e.target.value)} /><small className="settings-help">ನಿಮ್ಮ ಸಾರ್ವಜನಿಕ ಉತ್ತರದಾರರ ಫಾರ್ಮ್ ವಿಳಾಸವನ್ನು ಇಲ್ಲಿ ಸೇರಿಸಿ (ಉದಾ: forms.gle/...).</small></label>
      <button className="button button-primary button-small">ಬದಲಾವಣೆ ಉಳಿಸಿ <Check size={15} /></button>
      {noticeType === 'success' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    </form>
  </>
}

export function AdminProfile() {
  const { user, updateUser, changeAdminPassword } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const backTo = location.state?.from || '/admin'
  const [form, setForm] = useState({
    name: user?.name || '',
    city: user?.city || '',
    phone: user?.phone || '',
    profileImage: user?.profileImage || '',
  })
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' })
  const [passwordNotice, setPasswordNotice] = useState('')
  const [passwordNoticeType, setPasswordNoticeType] = useState('success')

  const changeField = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const changePasswordField = (key, value) => setPasswordForm((current) => ({ ...current, [key]: value }))
  const uploadProfileImage = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setNoticeType('error')
      setNotice('ದಯವಿಟ್ಟು ಚಿತ್ರ ಕಡತವನ್ನೇ ಆಯ್ಕೆಮಾಡಿ.')
      return
    }
    if (file.size > 1024 * 1024) {
      setNoticeType('error')
      setNotice('ಪ್ರೊಫೈಲ್ ಚಿತ್ರದ ಗಾತ್ರ 1 MB ಒಳಗಿರಲಿ.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setNoticeType('error')
        setNotice('ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
        return
      }
      changeField('profileImage', reader.result)
    }
    reader.onerror = () => {
      setNoticeType('error')
      setNotice('ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
    }
    reader.readAsDataURL(file)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setNoticeType('error')
      setNotice('ದಯವಿಟ್ಟು ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.')
      return
    }
    try {
      const profile = {
        name: form.name.trim(),
        city: form.city.trim(),
        phone: form.phone.trim(),
        profileImage: form.profileImage,
      }
      await updateUser(user.id, profile)
      navigate(backTo, { replace: true, state: { toast: 'ನಿರ್ವಾಹಕರ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.' } })
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message || 'ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordNoticeType('error')
      setPasswordNotice('ಹೊಸ ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.')
      return
    }
    try {
      const result = await changeAdminPassword(passwordForm.current, passwordForm.next)
      if (!result.ok) {
        setPasswordNoticeType('error')
        setPasswordNotice(result.message)
        return
      }
      setPasswordForm({ current: '', next: '', confirm: '' })
      setPasswordNoticeType('success')
      setPasswordNotice('ನಿರ்வಾಹಕರ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಲಾಗಿದೆ.')
    } catch (error) {
      setPasswordNoticeType('error')
      setPasswordNotice(error.message || 'ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  return <>
    <AdminHeading title="ನಿರ್ವಾಹಕರ ಪ್ರೊಫೈಲ್" description="ನಿಮ್ಮ ಹೆಸರು, ಊರು ಮತ್ತು ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ಇಲ್ಲಿ ನವೀಕರಿಸಿ.">
      <button type="button" className="profile-back-button" onClick={() => navigate(backTo)}><ArrowLeft size={16} /> ಹಿಂದಕ್ಕೆ</button>
    </AdminHeading>
    <div className="demo-mode-warning" role="status">ಸ್ಥಳೀಯ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಮೋಡ್: ವಿವರಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಉಳಿಯುತ್ತವೆ.</div>
    {noticeType === 'error' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} />}
    <form className="admin-form-card settings-form" onSubmit={submit}>
      <h2>ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿ</h2>
      <div className="profile-image-field">
        <div className="profile-image-preview">
          {form.profileImage
            ? <img src={form.profileImage} alt="ನಿರ್ವಾಹಕರ ಪ್ರೊಫೈಲ್ ಚಿತ್ರ" />
            : <span>{form.name.slice(0, 1) || 'ನ'}</span>}
        </div>
        <div>
          <label className="file-upload">ಪ್ರೊಫೈಲ್ ಚಿತ್ರ<input type="file" accept="image/*" onChange={uploadProfileImage} /></label>
          <small className="settings-help">ಚಿತ್ರ ಕಡತವಾಗಿರಲಿ; ಗರಿಷ್ಠ ಗಾತ್ರ 1 MB. ಚಿತ್ರ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಉಳಿಯುತ್ತದೆ.</small>
          {form.profileImage && <button type="button" className="table-action profile-image-remove" onClick={() => changeField('profileImage', '')}>ಚಿತ್ರ ತೆಗೆದುಹಾಕಿ</button>}
        </div>
      </div>
      <label>ಪೂರ್ಣ ಹೆಸರು<input required maxLength={120} value={form.name} onChange={(event) => changeField('name', event.target.value)} /></label>
      <label>ಊರು<input maxLength={120} value={form.city} onChange={(event) => changeField('city', event.target.value)} /></label>
      <label>ಲಾಗಿನ್ ಇಮೇಲ್<input type="email" value={user?.email || ''} readOnly /><small className="settings-help">ಇದು ಸ್ಥಳೀಯ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಖಾತೆಯ ಲಾಗಿನ್ ಇಮೇಲ್.</small></label>
      <label>ಮೊಬೈಲ್ ಸಂಖ್ಯೆ<input type="tel" maxLength={18} value={form.phone} onChange={(event) => changeField('phone', event.target.value)} /></label>
      <button className="button button-primary button-small">ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ <Check size={15} /></button>
      {noticeType === 'success' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    </form>
    <form className="admin-form-card settings-form" onSubmit={submitPassword}>
      <h2>ನಿರ್ವಾಹಕರ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಿ</h2>
      <p className="form-hint">ಈಗಿರುವ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ, ನಂತರ ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ.</p>
      {passwordNoticeType === 'error' && <Notice message={passwordNotice} type={passwordNoticeType} onClose={() => setPasswordNotice('')} />}
      <label>ಈಗಿನ ಪಾಸ್‌ವರ್ಡ್<input required type="password" autoComplete="current-password" value={passwordForm.current} onChange={(event) => changePasswordField('current', event.target.value)} /></label>
      <label>ಹೊಸ ಪಾಸ್‌ವರ್ಡ್<input required type="password" minLength={8} autoComplete="new-password" value={passwordForm.next} onChange={(event) => changePasswordField('next', event.target.value)} /></label>
      <label>ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ<input required type="password" minLength={8} autoComplete="new-password" value={passwordForm.confirm} onChange={(event) => changePasswordField('confirm', event.target.value)} /></label>
      <button className="button button-primary button-small">ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಿ <Check size={15} /></button>
      {passwordNoticeType === 'success' && <Notice message={passwordNotice} type={passwordNoticeType} onClose={() => setPasswordNotice('')} className="notice-after-actions" />}
    </form>
  </>
}
