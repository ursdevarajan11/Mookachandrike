import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bell, BookOpen, CalendarDays, Camera, Home, Image, Info, LogOut, Mail, Menu, ShieldCheck, UserRound, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'

const links = [
  ['/', 'ಮುಖಪುಟ', Home], ['/about', 'ನಮ್ಮ ಬಗ್ಗೆ', Info], ['/writings', 'ಸಾಹಿತ್ಯ ಲೋಕ', BookOpen],
  ['/activities', 'ಚಟುವಟಿಕೆಗಳು', CalendarDays], ['/gallery', 'ಚಿತ್ರಸಂಪುಟ', Image], ['/contact', 'ಸಂಪರ್ಕಿಸಿ', Mail],
]

export function Logo({ small = false }) {
  const [imageAvailable, setImageAvailable] = useState(true)
  return (
    <span className={`brand-mark${small ? ' brand-mark-small' : ''}`} role="img" aria-label="ಮೂಕಚಂದ್ರಿಕೆ ಲಾಂಛನ">
      {imageAvailable
        ? <img src="/images/logo.jpeg" alt="" onError={() => setImageAvailable(false)} />
        : <><BookOpen size={small ? 19 : 24} strokeWidth={1.5} aria-hidden="true" /><span aria-hidden="true">ಮೂ</span></>}
    </span>
  )
}

export function InstagramIcon() {
  return <Camera size={18} strokeWidth={1.8} aria-hidden="true" />
}

export function HistoryControls() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const backRoutes = {
    '/profile': '/contact',
    '/contact': '/gallery',
    '/gallery': '/activities',
    '/activities': '/writings',
    '/writings': '/about',
    '/about': '/',
  }
  const forwardRoutes = {
    '/': '/about',
    '/about': '/writings',
    '/writings': '/activities',
    '/activities': '/gallery',
    '/gallery': '/contact',
    '/contact': '/profile',
  }
  const backTarget = backRoutes[pathname]
  const forwardTarget = forwardRoutes[pathname]
  return (
    <div className="page-history-controls" role="group" aria-label="ಪುಟ ಸಂಚಾರ">
      <button type="button" disabled={!backTarget} onClick={() => backTarget && navigate(backTarget, { replace: true })} aria-label="ಹಿಂದಿನ ಪುಟ" title="ಹಿಂದಿನ ಪುಟ"><ArrowLeft size={17} /></button>
      <button type="button" disabled={!forwardTarget} onClick={() => forwardTarget && navigate(forwardTarget, { replace: true })} aria-label="ಮುಂದಿನ ಪುಟ" title="ಮುಂದಿನ ಪುಟ"><ArrowRight size={17} /></button>
    </div>
  )
}

export function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { notifications } = useData()
  const unreadNotifications = notifications.filter((item) =>
    item.recipientIds?.includes(user?.id) && !item.readBy?.includes(user?.id) && !item.dismissedBy?.includes(user?.id),
  ).length
  const signOut = async () => {
    try {
      const result = await logout()
      if (!result.ok) { setLogoutError(result.message); return }
      setLogoutError('')
      setOpen(false)
      navigate('/', { replace: true, state: { toast: 'ನೀವು ಯಶಸ್ವಿಯಾಗಿ ಲಾಗ್ ಔಟ್ ಆಗಿದ್ದೀರಿ.', scrollToHome: true } })
    } catch (error) {
      setLogoutError(error.message || 'ಲಾಗ್ ಔಟ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
    }
  }
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" state={{ scrollToHome: true }} className="brand" onClick={() => setOpen(false)}><Logo small /><span><b>ಮೂಕಚಂದ್ರಿಕೆ</b><small>ಜ್ಞಾನಪೀಠ</small></span></Link>
        <div className="header-actions">
          <Link className="notification-bell" to="/notifications" aria-label={`ಸೂಚನೆಗಳು${unreadNotifications ? `, ${unreadNotifications} ಓದದವು` : ''}`} title="ಸೂಚನೆಗಳು"><Bell size={20} />{unreadNotifications > 0 && <span className="notification-count">{unreadNotifications > 99 ? '99+' : unreadNotifications}</span>}</Link>
          <button className="icon-button mobile-menu-button" onClick={() => setOpen(!open)} aria-label={open ? 'ಮೆನು ಮುಚ್ಚಿ' : 'ಮೆನು ತೆರೆಯಿರಿ'}>{open ? <X /> : <Menu />}</button>
        </div>
        <nav className={`main-nav${open ? ' nav-open' : ''}`} aria-label="ಮುಖ್ಯ ಸಂಚರಣೆ">
          {links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/' || to === '/admin/login'} onClick={() => setOpen(false)}><Icon size={15} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span></NavLink>)}
          {user?.role === 'member' ? <>
            <Link className="nav-profile" to="/profile" state={{ from: `${location.pathname}${location.search}` }} onClick={() => setOpen(false)}><UserRound size={15} strokeWidth={1.8} aria-hidden="true" /><span>ನನ್ನ ಪ್ರೊಫೈಲ್</span></Link>
            <span className="nav-greeting">{user.name}</span>
            <button className="nav-login" onClick={signOut}><LogOut size={15} /> ಹೊರಹೋಗಿ</button>
          </> : user?.role === 'admin'
            ? <span className="nav-greeting">{user.name}</span>
            : <Link className="nav-login" to="/login" onClick={() => setOpen(false)}>ಲಾಗಿನ್</Link>}
          {!user && <Link className="nav-join" to="/register" onClick={() => setOpen(false)}>ಸದಸ್ಯರಾಗಿ</Link>}
          {logoutError && <span className="nav-error" role="alert">{logoutError}</span>}
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  const { settings } = useData()
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand"><Logo /><div><strong>ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ</strong><p>ಜ್ಞಾನದ ಬೆಳಕು . ಸಾಹಿತ್ಯದ ಸೊಬಗು</p></div></div>
        <div className="footer-links"><Link to="/admin/login"><ShieldCheck size={16} strokeWidth={1.8} aria-hidden="true" /> ನಿರ್ವಾಹಕರ ಪುಟ</Link><a href={settings.instagramUrl} target="_blank" rel="noreferrer"><InstagramIcon /> ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್</a><Link to="/contact#message-form"><Mail size={16} strokeWidth={1.8} aria-hidden="true" /> ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ</Link></div>
        <small>© {new Date().getFullYear()} ಮೂಕಚಂದ್ರಿಕೆ. ಕನ್ನಡ ಸಾಹಿತ್ಯದ ಸೇವೆಗೆ ಸಮರ್ಪಿತ.</small>
      </div>
    </footer>
  )
}

export function PageShell({ children }) {
  return <><Navbar /><main className="page-main">{children}</main><Footer /></>
}

export function PageHeading({ eyebrow, title, description }) {
  return <div className="page-heading"><span className="eyebrow">{eyebrow || 'ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ'}</span><h1>{title}</h1>{description && <p>{description}</p>}<span className="heading-rule" /></div>
}

export function Notice({ message, type = 'success', onClose, className = '' }) {
  if (!message) return null
  return <div className={`notice notice-${type}${className ? ` ${className}` : ''}`} role="status"><span>{message}</span><button type="button" aria-label="ಸಂದೇಶ ಮುಚ್ಚಿ" onClick={onClose}>×</button></div>
}
