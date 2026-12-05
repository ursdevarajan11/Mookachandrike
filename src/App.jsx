import { useLayoutEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { PageShell } from './components/common/Shared'
import NotificationCenter from './components/common/NotificationCenter'
import ToastNotification from './components/common/ToastNotification'
import AdminRoute from './routes/AdminRoute'
import ProtectedRoute from './routes/ProtectedRoute'
import {
  AboutPage, ActivitiesPage, ContactPage, GalleryPage, HomePage, LiteraryWorldPage,
  LoginPage, MemberProfilePage, RegisterPage, SubmitWritingPage,
} from './pages/PublicPages'
import {
  AdminDashboard, AdminLayout, AdminLoginPage, AdminProfile, AdminRecoveryPage, ManageAbout, ManageActivities, ManageGallery, ManageMessages,
  ManageUsers, ManageWritings, SiteSettings,
} from './admin/AdminPages'

function PublicPage({ children }) {
  return <PageShell>{children}</PageShell>
}

function ScrollToTop() {
  const location = useLocation()
  const previousPath = useRef(location.pathname)
  useLayoutEffect(() => {
    const pathChanged = previousPath.current !== location.pathname
    previousPath.current = location.pathname
    if (location.hash) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    if (!pathChanged && !location.state?.scrollToHome) return
    const previousScrollBehavior = document.documentElement.style.scrollBehavior
    document.documentElement.style.scrollBehavior = 'auto'
    window.scrollTo(0, 0)
    document.documentElement.style.scrollBehavior = previousScrollBehavior
  }, [location.hash, location.pathname, location.state?.scrollToHome])
  return null
}

function AppRoutes() {
  return <><ScrollToTop /><Routes>
    <Route path="/" element={<PublicPage><HomePage /></PublicPage>} />
    <Route path="/about" element={<PublicPage><AboutPage /></PublicPage>} />
    <Route path="/writings" element={<ProtectedRoute><PublicPage><LiteraryWorldPage /></PublicPage></ProtectedRoute>} />
    <Route path="/submit" element={<PublicPage><ProtectedRoute><SubmitWritingPage /></ProtectedRoute></PublicPage>} />
    <Route path="/activities" element={<ProtectedRoute><PublicPage><ActivitiesPage /></PublicPage></ProtectedRoute>} />
    <Route path="/gallery" element={<ProtectedRoute><PublicPage><GalleryPage /></PublicPage></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><PublicPage><MemberProfilePage /></PublicPage></ProtectedRoute>} />
    <Route path="/notifications" element={<ProtectedRoute><PublicPage><NotificationCenter /></PublicPage></ProtectedRoute>} />
    <Route path="/contact" element={<PublicPage><ContactPage /></PublicPage>} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/admin/login" element={<AdminLoginPage />} />
    <Route path="/admin/recovery" element={<AdminRecoveryPage />} />
    <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
      <Route index element={<AdminDashboard />} />
      <Route path="notifications" element={<NotificationCenter admin />} />
      <Route path="profile" element={<AdminProfile />} />
      <Route path="about" element={<ManageAbout />} />
      <Route path="writings" element={<ManageWritings />} />
      <Route path="users" element={<ManageUsers />} />
      <Route path="activities" element={<ManageActivities />} />
      <Route path="gallery" element={<ManageGallery />} />
      <Route path="messages" element={<ManageMessages />} />
      <Route path="settings" element={<SiteSettings />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><ToastNotification /></>
}

function App() {
  return <BrowserRouter><AuthProvider><DataProvider><AppRoutes /></DataProvider></AuthProvider></BrowserRouter>
}

export default App
