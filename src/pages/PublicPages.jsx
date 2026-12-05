import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, Feather, Heart, Landmark, MapPin, Search, Send, Sparkles, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { MEMBER_GENDER_OPTIONS } from '../data/memberOptions'
import { HistoryControls, InstagramIcon, Logo, Notice, PageHeading } from '../components/common/Shared'
import WritingAttachments from '../components/common/WritingAttachments'
import { formatAttachmentSize, isSupportedWritingFile, MAX_WRITING_ATTACHMENT_BYTES } from '../lib/writingAttachmentStore'

const writingCategories = ['ಎಲ್ಲಾ', 'ಕನ್ನಡ ಕವನಗಳು', 'ಸಣ್ಣ ಕಥೆಗಳು', 'ಚುಟುಕುಗಳು', 'ಸಾಹಿತ್ಯ ಚಿಂತನೆಗಳು']
const activityCategories = ['ಎಲ್ಲಾ', 'ಸಾಹಿತ್ಯ ಕಾರ್ಯಕ್ರಮಗಳು', 'ಕವನ / ಕಥಾ ಸ್ಪರ್ಧೆಗಳು', 'ಕನ್ನಡ ದಿನಾಚರಣೆಗಳು']
const galleryCategories = ['ಎಲ್ಲಾ', 'ಕಾರ್ಯಕ್ರಮದ ಭಿತ್ತಿಪತ್ರಗಳು', 'ಕವಿಗಳ ಮಾಹಿತಿ', 'ಛಾಯಾಚಿತ್ರಗಳು', 'ಸಮುದಾಯದ ನೆನಪುಗಳು']

function getLocalDateString() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function MemberOnlyPrompt({ from, description }) {
  return <div className="empty-state member-only-prompt">
    <BookOpen size={28} />
    <h3>ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ</h3>
    <p>{description}</p>
    <div className="member-access-actions">
      <Link to="/login" state={{ from }} className="button button-primary button-small">ಲಾಗಿನ್ ಮಾಡಿ</Link>
      <Link to="/register" state={{ from }} className="button button-outline button-small">ನೋಂದಣಿ ಮಾಡಿ</Link>
    </div>
  </div>
}

function WritingCard({ writing, onLike, onRead, liked = false }) {
  return <article className="writing-card">
    <div className="writing-card-top"><span className="category-tag">{writing.category}</span><span className="writing-date">{new Date(`${writing.date}T00:00:00`).toLocaleDateString('kn-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
    <h3>{writing.title}</h3><span className="author-line">ಬರೆದವರು · {writing.author}</span>
    <p>{writing.excerpt}</p>
    {writing.attachments?.length > 0 && <div className="writing-attachment-count">ಲಗತ್ತುಗಳು · {writing.attachments.length}</div>}
    <div className="writing-card-bottom"><button className="read-link" onClick={onRead}>ಪೂರ್ಣವಾಗಿ ಓದಿ <ArrowRight size={15} /></button><button className={`like-button${liked ? ' liked' : ''}`} onClick={onLike} aria-label={liked ? 'ಮೆಚ್ಚುಗೆ ಹಿಂಪಡೆಯಿರಿ' : 'ಮೆಚ್ಚುಗೆ ನೀಡಿ'} aria-pressed={liked}><Heart size={16} fill={liked ? 'currentColor' : 'none'} /> {writing.likes}</button></div>
  </article>
}

function WritingDialog({ writing, onClose }) {
  if (!writing) return null
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="reading-modal" role="dialog" aria-modal="true" aria-labelledby="reading-title"><button className="modal-close" onClick={onClose} aria-label="ಮುಚ್ಚಿ"><X /></button><span className="category-tag">{writing.category}</span><h2 id="reading-title">{writing.title}</h2><p className="author-line">{writing.author} · {new Date(`${writing.date}T00:00:00`).toLocaleDateString('kn-IN')}</p><div className="reading-content">{writing.content}</div><WritingAttachments attachments={writing.attachments} /><span className="signature">ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ</span></section></div>
}

export function HomePage() {
  const { writings, activities, settings, likeWriting } = useData()
  const { user } = useAuth()
  const featured = writings.filter((item) => item.status === 'approved' && item.featured).slice(0, 3)
  const upcoming = activities.filter((item) => item.status !== 'completed').slice(0, 2)
  const [selected, setSelected] = useState(null)
  const [likeError, setLikeError] = useState('')
  const like = async (id) => {
    try { await likeWriting(id); setLikeError('') }
    catch (error) { setLikeError(error.message || 'ಮೆಚ್ಚುಗೆಯನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.') }
  }
  return <>
    <section className="hero-section">
      <div className="hero-pattern" />
      <div className="hero-content">
        <div className="hero-seal"><span className="seal-sun"></span><Logo /><span></span></div>
        <span className="hero-kicker">ಜ್ಞಾನದ ಬೆಳಕು · ಸಾಹಿತ್ಯದ ಸೊಬಗು</span>
        <h1>ಮೂಕಚಂದ್ರಿಕೆ – <em>ಜ್ಞಾನಪೀಠ</em></h1>
        <div className="hero-divider"><i /><Link to="/admin/recovery" className="hero-admin-recovery" aria-label="ನಿರ್ವಾಹಕರ ಖಾತೆ ಮರುಹೊಂದಿಕೆ" title="ನಿರ್ವಾಹಕರ ಖಾತೆ ಮರುಹೊಂದಿಕೆ">❋</Link><i /></div>
        <p className="hero-announcement">{settings.announcement}</p>
        <p>ಜ್ಞಾನದ ಬೆಳಕಿನಲ್ಲಿ ಅರಳುವ ಚಿಂತನೆಗಳಿಗೆ, ಸಾಹಿತ್ಯದ ಸೊಬಗಿನಲ್ಲಿ ಮೆರೆಯುವ ಮಾತುಗಳಿಗೆ, ಸ್ನೇಹ, ಸಂಸ್ಕೃತಿ ಮತ್ತು ಸೌಹಾರ್ದದ ಸಂಗಮಕ್ಕೆ ನಿಮ್ಮೆಲ್ಲರಿಗೂ ಆತ್ಮೀಯ ಸ್ವಾಗತ!</p>
        <p>ಇದು ಕೇವಲ ಒಂದು ಗುಂಪಲ್ಲ, ಜ್ಞಾನ ಹಂಚಿಕೊಳ್ಳುವ ವೇದಿಕೆ, ಭಾವನೆಗಳನ್ನು ಬೆಸೆಯುವ ಕುಟುಂಬ, ಕನ್ನಡದ ಕಂಪನ್ನು ಪಸರಿಸುವ ಪುಟ್ಟ ಜಗತ್ತು.</p>
        <p>ನಿಮ್ಮ ಅಮೂಲ್ಯ ವಿಚಾರಗಳು, ಸುಂದರ ಬರಹಗಳು ಹಾಗೂ ಸಕಾರಾತ್ಮಕ ಚಿಂತನೆಗಳಿಂದ ಈ ಬಳಗವನ್ನು ಇನ್ನಷ್ಟು ಸುಂದರಗೊಳಿಸಿ. ಬನ್ನಿ, ಜ್ಞಾನದ ದೀಪ ಬೆಳಗಿಸೋಣ; ಕನ್ನಡದ ಕಂಪನ್ನು ಎಲ್ಲೆಡೆ ಹರಡೋಣ! ಮತ್ತೊಮ್ಮೆ ಎಲ್ಲರಿಗೂ ಹಾರ್ದಿಕ ಸ್ವಾಗತ! </p>
        <span className="hero-signature">ಇಂತಿ ನಿಮ್ಮ <br></br> ಮೂಕಚಂದ್ರಿಕೆ</span>
        <Link to="/register" className="button button-gold">ನಮ್ಮ ಬಳಗವನ್ನು ಸೇರಿ <ArrowRight size={17} /></Link>
      </div>
      <a className="scroll-cue" href="#ಪರಿಚಯ"><ArrowDown size={16} /> ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ</a>
    </section>
    <section id="ಪರಿಚಯ" className="section-wrap intro-section">
      <div className="intro-copy"><span className="eyebrow">ನಮ್ಮ ಸಂಭ್ರಮದ ಸಾಹಿತ್ಯ ಮನೆ</span><h2>ಅಕ್ಷರಗಳಲಿ ಅರಳುವ<br /><em>ಆತ್ಮೀಯತೆ</em></h2><p>ಕನ್ನಡದ ಓದು, ಬರಹ ಮತ್ತು ಸೃಜನಶೀಲ ಚಿಂತನೆಗಳನ್ನು ಪ್ರೀತಿಯಿಂದ ಬೆಸೆಯುವ ಒಂದು ಮುಕ್ತ ಸಮುದಾಯ. ಇಲ್ಲಿ ಪ್ರತಿ ಧ್ವನಿಗೂ ಜಾಗವಿದೆ, ಪ್ರತಿ ಬರಹಕ್ಕೂ ಓದುಗರಿದ್ದಾರೆ.</p><Link className="text-link" to="/about">ನಮ್ಮ ಬಗ್ಗೆ ತಿಳಿಯಿರಿ <ArrowRight size={16} /></Link></div>
      <div className="intro-ornament"><div className="ornament-ring"><BookOpen size={47} strokeWidth={1.2} /><span>ಅಕ್ಷರವೇ<br />ಆಭರಣ</span></div><i className="ornament-leaf leaf-one">❧</i><i className="ornament-leaf leaf-two">❧</i></div>
    </section>
    <section id="featured" className="section-wrap featured-section">
      <div className="section-title-row"><div><span className="eyebrow">ಓದುಗರ ಮೆಚ್ಚಿನ ಆಯ್ಕೆ</span><h2>ಆಯ್ದ ಬರಹಗಳು</h2></div>{user && <Link className="text-link" to="/writings">ಎಲ್ಲ ಬರಹಗಳು <ArrowRight size={16} /></Link>}</div>
      {user
        ? <><Notice message={likeError} type="error" onClose={() => setLikeError('')} /><div className="card-grid">{featured.map((item) => <WritingCard key={item.id} writing={item} liked={Array.isArray(item.likedBy) && item.likedBy.includes(user.id)} onLike={() => like(item.id)} onRead={() => setSelected({ owner: user, writing: item })} />)}</div></>
        : <MemberOnlyPrompt from="/writings" description="ಆಯ್ದ ಬರಹಗಳನ್ನು ಓದಲು ಸದಸ್ಯರಾಗಿ ನೋಂದಣಿ ಮಾಡಿ ಅಥವಾ ಲಾಗಿನ್ ಮಾಡಿ." />}
    </section>
    <section className="event-band">
      <div className={`section-wrap event-inner${user ? '' : ' event-inner-locked'}`}>
        {user
          ? <><div><span className="eyebrow">ಕಲೆತು ಕಲಿಯೋಣ</span><h2>ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮಗಳು</h2><p>ನಮ್ಮ ಸಾಹಿತ್ಯ ಕೂಟದಲ್ಲಿ ನಿಮ್ಮನ್ನೂ ಎದುರು ನೋಡುತ್ತೇವೆ.</p></div><div className="event-mini-list">{upcoming.map((event) => <Link key={event.id} to="/activities" className="event-mini"><span className="event-date-icon"><CalendarDays /></span><span><b>{event.title}</b><small>{new Date(`${event.date}T00:00:00`).toLocaleDateString('kn-IN')} · {event.venue}</small></span><ChevronRight size={18} /></Link>)}</div></>
          : <div><span className="eyebrow">ಕಲೆತು ಕಲಿಯೋಣ</span><h2>ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮಗಳು</h2><MemberOnlyPrompt from="/activities" description="ಕಾರ್ಯಕ್ರಮಗಳ ವಿವರಗಳನ್ನು ನೋಡಲು ಸದಸ್ಯರಾಗಿ ನೋಂದಣಿ ಮಾಡಿ ಅಥವಾ ಲಾಗಿನ್ ಮಾಡಿ." /></div>}
      </div>
    </section>
    <section className="join-strip"><Sparkles size={20} /><span>ನಿಮ್ಮ ಬರಹವೂ ಇಲ್ಲಿ ಅರಳಲಿ</span><Link to="/submit" className="button button-light">ಬರಹ ಕಳುಹಿಸಿ <ArrowRight size={16} /></Link></section>
    {user && <WritingDialog writing={selected?.owner === user ? selected.writing : null} onClose={() => setSelected(null)} />}
  </>
}

const aboutIcons = [BookOpen, Landmark, Feather, Sparkles]

export function AboutPage() {
  const { aboutContent } = useData()
  return <div className="page-container"><HistoryControls /><PageHeading eyebrow="ನಮ್ಮ ಕಥೆ, ನಮ್ಮ ಕನಸು" title="ನಮ್ಮ ಬಗ್ಗೆ" description="ಅಕ್ಷರಗಳ ಪ್ರೀತಿ ಮತ್ತು ಸ್ನೇಹದ ನಂಟಿನಿಂದ ಬೆಳೆದ ಕನ್ನಡ ಸಾಹಿತ್ಯ ಕುಟುಂಬ." /><div className="about-grid">{aboutContent.sections.map(({ id, title, text }, index) => { const Icon = aboutIcons[index] || BookOpen; return <article className="about-card" key={id}><span className="about-icon"><Icon size={22} /></span><h2>{title}</h2><p>{text}</p></article> })}</div><section className="values-panel"><div><span className="eyebrow">ನಮ್ಮ ನೆಲೆಗಟ್ಟು</span><h2>{aboutContent.valuesTitle}</h2><p>{aboutContent.valuesDescription}</p></div><div className="value-list">{aboutContent.values.map((value) => <span key={value}><Check size={17} />{value}</span>)}</div></section><div className="center-cta"><Link to="/register" className="button button-primary">ನಮ್ಮ ಕುಟುಂಬದ ಭಾಗವಾಗಿ <ArrowRight size={17} /></Link></div></div>
}

export function LiteraryWorldPage() {
  const { writings, likeWriting } = useData()
  const { user } = useAuth()
  const [category, setCategory] = useState('ಎಲ್ಲಾ')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const filtered = useMemo(() => writings.filter((item) => item.status === 'approved' && (category === 'ಎಲ್ಲಾ' || item.category === category) && `${item.title} ${item.author} ${item.excerpt}`.toLowerCase().includes(search.toLowerCase())), [writings, category, search])
  const like = async (id) => {
    try { await likeWriting(id); setError('') }
    catch (likeError) { setError(likeError.message || 'ಮೆಚ್ಚುಗೆಯನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.') }
  }
  return <div className="page-container"><HistoryControls /><PageHeading eyebrow="ಅಕ್ಷರಗಳ ಹಬ್ಬ" title="ಸಾಹಿತ್ಯ ಲೋಕ" description="ಕವಿತೆ, ಕಥೆ ಮತ್ತು ಚಿಂತನೆಗಳ ಓದು-ಹಂಚಿಕೆಯ ಮುಕ್ತ ವೇದಿಕೆ." /><Notice message={error} type="error" onClose={() => setError('')} /><div className="filter-toolbar"><div className="filter-tabs">{writingCategories.map((item) => <button key={item} className={category === item ? 'filter-tab active' : 'filter-tab'} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-box"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ಬರಹ ಅಥವಾ ಲೇಖಕರ ಹೆಸರು ಹುಡುಕಿ..." /></label></div><div className="card-grid">{filtered.map((item) => <WritingCard key={item.id} writing={item} liked={Array.isArray(item.likedBy) && item.likedBy.includes(user?.id)} onLike={() => like(item.id)} onRead={() => setSelected(item)} />)}</div>{filtered.length === 0 && <div className="empty-state"><BookOpen size={30} /><h3>ಈ ಹುಡುಕಾಟಕ್ಕೆ ಬರಹಗಳು ಕಂಡುಬಂದಿಲ್ಲ</h3><p>ಬೇರೆ ಪದ ಅಥವಾ ವಿಭಾಗ ಆಯ್ಕೆ ಮಾಡಿ.</p></div>}<WritingDialog writing={selected} onClose={() => setSelected(null)} /></div>
}

export function SubmitWritingPage() {
  const { user } = useAuth()
  const { addWriting } = useData()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ author: user?.name || '', category: writingCategories[1], title: '', content: '' })
  const [files, setFiles] = useState([])
  const [links, setLinks] = useState([])
  const [linkDraft, setLinkDraft] = useState({ name: '', url: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  if (!user) return <Navigate to="/login" replace state={{ from: '/submit' }} />

  const addFiles = (event) => {
    const selectedFiles = Array.from(event.currentTarget.files || [])
    event.currentTarget.value = ''
    const accepted = []
    const errors = []

    selectedFiles.forEach((file) => {
      if (!isSupportedWritingFile(file)) {
        errors.push(`${file.name}: PDF, Word, ಚಿತ್ರ ಅಥವಾ ಪಠ್ಯ ಕಡತ ಮಾತ್ರ ಸೇರಿಸಿ.`)
      } else if (file.size > MAX_WRITING_ATTACHMENT_BYTES) {
        errors.push(`${file.name}: ಕಡತದ ಗಾತ್ರ 722 MB ಮೀರಿದೆ.`)
      } else {
        const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
        accepted.push({ id, file })
      }
    })

    if (accepted.length) setFiles((current) => [...current, ...accepted])
    setError(errors.join(' '))
  }

  const addLink = () => {
    try {
      const url = new URL(linkDraft.url.trim())
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
      const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
      setLinks((current) => [...current, {
        id,
        kind: 'link',
        name: linkDraft.name.trim() || url.hostname,
        url: url.href,
      }])
      setLinkDraft({ name: '', url: '' })
      setError('')
    } catch {
      setError('ದಯವಿಟ್ಟು ಸರಿಯಾದ https:// ಅಥವಾ http:// ಕೊಂಡಿಯನ್ನು ನಮೂದಿಸಿ.')
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    if (form.title.trim().length < 3 || form.content.trim().length < 20) {
      setError('ಶೀರ್ಷಿಕೆ ಕನಿಷ್ಠ 3 ಅಕ್ಷರ ಮತ್ತು ಬರಹ ಕನಿಷ್ಠ 20 ಅಕ್ಷರಗಳಿರಲಿ.')
      return
    }

    setIsSubmitting(true)
    try {
      await addWriting({
        ...form,
        author: user.name,
        files: files.map(({ file }) => file),
        links,
        excerpt: form.content.replace(/\s+/g, ' ').slice(0, 115) + '…',
      })
      setError('')
      setNotice('ನಿಮ್ಮ ಬರಹವನ್ನು ಸ್ವೀಕರಿಸಲಾಗಿದೆ. ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆಯ ನಂತರ ಅದು ಸಾಹಿತ್ಯ ಲೋಕದಲ್ಲಿ ಪ್ರಕಟವಾಗುತ್ತದೆ.')
      setForm({ author: user.name, category: writingCategories[1], title: '', content: '' })
      setFiles([])
      setLinks([])
      setLinkDraft({ name: '', url: '' })
    } catch (submitError) {
      setError(submitError.message || 'ಬರಹವನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
    } finally {
      setIsSubmitting(false)
    }
  }
  return <div className="page-container narrow-container">
    <PageHeading eyebrow="ನಿಮ್ಮ ಸೃಜನಶೀಲತೆಗೆ ವೇದಿಕೆ" title="ಬರಹ ಕಳುಹಿಸಿ" description="ನಿಮ್ಮ ಕನ್ನಡ ಬರಹವನ್ನು ಓದುಗರೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಿ." />
    <Notice message={error} type="error" onClose={() => setError('')} />
    <form className="form-card" onSubmit={submit}>
      <label>ಬರಹಗಾರರ ಹೆಸರು<input value={form.author} readOnly /></label>
      <label>ಬರಹದ ವಿಭಾಗ<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{writingCategories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>ಶೀರ್ಷಿಕೆ<input required maxLength={100} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="ನಿಮ್ಮ ಬರಹಕ್ಕೆ ಒಂದು ಶೀರ್ಷಿಕೆ" /></label>
      <label>ನಿಮ್ಮ ಬರಹ<textarea required minLength={20} rows={9} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} placeholder="ನಿಮ್ಮ ಕವಿತೆ, ಕಥೆ ಅಥವಾ ಚಿಂತನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ..." /></label>
      <section className="writing-attachment-form">
        <h2>ಕಡತಗಳು ಮತ್ತು ಕೊಂಡಿಗಳನ್ನು ಲಗತ್ತಿಸಿ</h2>
        <p>PDF, Word, ಚಿತ್ರ ಮತ್ತು ಪಠ್ಯ ಕಡತಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಪ್ರತಿ ಕಡತ ಗರಿಷ್ಠ 722 MB ಇರಬಹುದು; ಹಲವು ಲಗತ್ತುಗಳನ್ನು ಸೇರಿಸಬಹುದು.</p>
        <label className="file-upload">ಕಡತಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ<input type="file" multiple accept=".pdf,.doc,.docx,.odt,.rtf,.txt,.md,.csv,image/*" onChange={addFiles} /></label>
        {(files.length > 0 || links.length > 0) && <ul className="writing-attachment-list">
          {files.map(({ id, file }) => <li key={id}><span>{file.name} · {formatAttachmentSize(file.size)}</span><button type="button" onClick={() => setFiles((current) => current.filter((item) => item.id !== id))}>ತೆಗೆದುಹಾಕಿ</button></li>)}
          {links.map((link) => <li key={link.id}><span>{link.name} · {link.url}</span><button type="button" onClick={() => setLinks((current) => current.filter((item) => item.id !== link.id))}>ತೆಗೆದುಹಾಕಿ</button></li>)}
        </ul>}
        <div className="writing-link-fields">
          <label>ಕೊಂಡಿಯ ಹೆಸರು (ಐಚ್ಛಿಕ)<input value={linkDraft.name} onChange={(event) => setLinkDraft({ ...linkDraft, name: event.target.value })} placeholder="ಉದಾ: ಹೆಚ್ಚುವರಿ ಓದು" /></label>
          <label>ಕೊಂಡಿ ವಿಳಾಸ<input type="url" value={linkDraft.url} onChange={(event) => setLinkDraft({ ...linkDraft, url: event.target.value })} placeholder="https://..." /></label>
          <button type="button" className="button button-outline button-small" onClick={addLink}>ಕೊಂಡಿ ಸೇರಿಸಿ</button>
        </div>
        <small className="writing-attachment-warning">ಲಗತ್ತು ಕಡತಗಳು ಈ ಬ್ರೌಸರ್‌ನ IndexedDB ಸಂಗ್ರಹದಲ್ಲಿ ಉಳಿಯುತ್ತವೆ. ನಿಜವಾದ ಗರಿಷ್ಠ ಗಾತ್ರವು ಸಾಧನದ ಖಾಲಿ ಸಂಗ್ರಹ ಸ್ಥಳವನ್ನು ಅವಲಂಬಿಸಿರುತ್ತದೆ; ಬೇರೆ ಸಾಧನಗಳಿಗೆ ಹಂಚಲಾಗುವುದಿಲ್ಲ.</small>
      </section>
      <p className="form-hint">ನಿಮ್ಮ ಬರಹ ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆಯ ನಂತರ ಪ್ರಕಟವಾಗುತ್ತದೆ.</p>
      <button className="button button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…' : 'ಬರಹ ಸಲ್ಲಿಸಿ'} <Send size={16} /></button>
      <Notice message={notice} onClose={() => setNotice('')} className="notice-after-actions" />
    </form>
  </div>
}

export function ActivitiesPage() {
  const { activities } = useData()
  const [category, setCategory] = useState('ಎಲ್ಲಾ')
  const filtered = activities.filter((item) => category === 'ಎಲ್ಲಾ' || item.type === category)
  return <div className="page-container"><HistoryControls /><PageHeading eyebrow="ಜೊತೆಯಾಗಿ ಕಲಿಯೋಣ, ಬೆಳೆದು ಅರಳೋಣ" title="ನಮ್ಮ ಚಟುವಟಿಕೆಗಳು" description="ಸಾಹಿತ್ಯ, ಸಂವಾದ ಮತ್ತು ಸಂಭ್ರಮದ ಮೂಲಕ ಒಂದಾಗುವ ಅವಕಾಶಗಳು." /><div className="filter-tabs activity-tabs">{activityCategories.map((item) => <button className={category === item ? 'filter-tab active' : 'filter-tab'} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="activity-list">{filtered.map((event) => <article className="activity-card" key={event.id}><div className="activity-date"><span>{new Date(`${event.date}T00:00:00`).toLocaleDateString('kn-IN', { day: '2-digit' })}</span><small>{new Date(`${event.date}T00:00:00`).toLocaleDateString('kn-IN', { month: 'short', year: 'numeric' })}</small></div><div className="activity-details"><span className="category-tag">{event.type}</span><h2>{event.title}</h2><p>{event.description}</p><div className="activity-meta"><span><MapPin size={15} />{event.venue}</span><span className={`status-badge ${event.status === 'completed' ? 'status-done' : ''}`}>{event.status === 'completed' ? 'ಮುಕ್ತಾಯವಾಗಿದೆ' : 'ಚಾಲ್ತಿಯಲ್ಲಿದೆ'}</span></div></div><Link className="activity-action" to="/contact">{event.status === 'completed' ? 'ವಿವರ ಪಡೆಯಿರಿ' : 'ಭಾಗವಹಿಸಲು'} <ArrowRight size={16} /></Link></article>)}</div></div>
}

function GalleryArtwork({ item, index }) {
  if (item.image) return <img src={item.image} alt={item.title} loading="lazy" />
  const initials = item.title.split(' ').slice(0, 2).join('')
  return <div className={`artwork artwork-${index % 5}`}><span className="artwork-decoration">{item.type === 'ಕವಿಗಳ ಮಾಹಿತಿ' ? '❋' : '✽'}</span><span className="artwork-initials">{initials}</span><small>{item.type}</small></div>
}

export function GalleryPage() {
  const { gallery } = useData()
  const [category, setCategory] = useState('ಎಲ್ಲಾ')
  const [selected, setSelected] = useState(null)
  const filtered = gallery.filter((item) => category === 'ಎಲ್ಲಾ' || item.type === category)
  return <div className="page-container"><HistoryControls /><PageHeading eyebrow="ಕ್ಷಣಗಳು, ನೆನಪುಗಳು, ಪ್ರೇರಣೆ" title="ಚಿತ್ರಸಂಪುಟ" description="ನಮ್ಮ ಸಾಹಿತ್ಯ ಕುಟುಂಬದ ಸುಂದರ ಕ್ಷಣಗಳು ಮತ್ತು ಕನ್ನಡ ಕವಿಗಳ ಪರಿಚಯ." /><div className="filter-tabs gallery-tabs">{galleryCategories.map((item) => <button key={item} className={category === item ? 'filter-tab active' : 'filter-tab'} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="gallery-grid">{filtered.map((item, index) => <button className={`gallery-card${item.type === 'ಕವಿಗಳ ಮಾಹಿತಿ' ? ' poet-gallery-card' : ''}`} key={item.id} onClick={() => setSelected(item)}><GalleryArtwork item={item} index={index} /><span className="gallery-caption"><span className="category-tag">{item.type}</span><b>{item.title}</b><small>{item.subtitle}</small></span></button>)}</div>{selected && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}><section className="gallery-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={() => setSelected(null)} aria-label="ಮುಚ್ಚಿ"><X /></button><div className="gallery-modal-art"><GalleryArtwork item={selected} index={2} /></div><div className="gallery-modal-copy"><span className="category-tag">{selected.type}</span><h2>{selected.title}</h2><p className="muted">{selected.subtitle}</p><p>{selected.description}</p>{selected.works && <p><b>ಪ್ರಮುಖ ಕೃತಿಗಳು:</b> {selected.works}</p>}</div></section></div>}</div>
}

export function ContactPage() {
  const { settings, addInquiry } = useData()
  const location = useLocation()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', contact: '', subject: '', message: '' })
  useEffect(() => {
    if (location.hash !== '#message-form') return
    document.getElementById('message-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [location.hash])
  const submit = async (event) => {
    event.preventDefault()
    if (form.message.trim().length < 10) { setError('ಸಂದೇಶ ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳಿರಲಿ.'); return }
    try {
      await addInquiry(form)
      setNotice('ನಿಮ್ಮ ಸಂದೇಶ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಇಮೇಲ್ ಮೂಲಕ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.')
      setError('')
      setForm({ name: '', contact: '', subject: '', message: '' })
    } catch (submitError) {
      setError(submitError.message || 'ಸಂದೇಶ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
    }
  }
  return <div className="page-container"><HistoryControls /><PageHeading eyebrow="ನಿಮ್ಮ ಮಾತು ನಮಗೆ ಮುಖ್ಯ" title="ಸಂಪರ್ಕಿಸಿ" description="ಸಲಹೆ, ವಿಚಾರಣೆ ಅಥವಾ ಸಹಕಾರದ ಕುರಿತು ನಮ್ಮೊಂದಿಗೆ ಮಾತನಾಡಿ." /><div className="contact-grid"><div className="contact-info"><a className="contact-card" href={settings.instagramUrl} target="_blank" rel="noreferrer"><span className="contact-icon"><InstagramIcon /></span><span><small>ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್</small><b>{settings.instagramId}</b><em>ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ಅನುಸರಿಸಿ <ArrowRight size={14} /></em></span></a></div><div><Notice message={error} type="error" onClose={() => setError('')} /><form className="form-card contact-form" onSubmit={submit}><h2 id="message-form">ನಮಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿ</h2><label>ನಿಮ್ಮ ಹೆಸರು<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="ಪೂರ್ಣ ಹೆಸರು" /></label><label>ಇಮೇಲ್<input required value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} placeholder="ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುವ ವಿವರ" /></label><label>ವಿಷಯ<input required value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="ಸಂದೇಶದ ವಿಷಯ" /></label><label>ಸಂದೇಶ<textarea required rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಬರೆಯಿರಿ..." /></label><button className="button button-primary">ಸಂದೇಶ ಕಳುಹಿಸಿ <Send size={16} /></button><Notice message={notice} onClose={() => setNotice('')} className="notice-after-actions" /></form></div></div></div>
}

export function MemberProfilePage() {
  const { user, updateUser } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const backTo = location.state?.from || '/'
  const [form, setForm] = useState({
    name: user?.name || '',
    city: user?.city || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || '',
    occupation: user?.occupation || '',
    bio: user?.bio || '',
    profileImage: user?.profileImage || '',
  })
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const today = getLocalDateString()
  const changeField = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const uploadProfileImage = (event) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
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
    if (form.name.trim().length < 2 || form.city.trim().length < 2) {
      setNoticeType('error')
      setNotice('ದಯವಿಟ್ಟು ಪೂರ್ಣ ಹೆಸರು ಮತ್ತು ಊರನ್ನು ನಮೂದಿಸಿ.')
      return
    }
    if (!form.dateOfBirth || form.dateOfBirth > today) {
      setNoticeType('error')
      setNotice('ಸರಿಯಾದ ಜನ್ಮ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.')
      return
    }
    if (!MEMBER_GENDER_OPTIONS.includes(form.gender)) {
      setNoticeType('error')
      setNotice('ದಯವಿಟ್ಟು ಲಿಂಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.')
      return
    }
    try {
      const profile = {
        name: form.name.trim(),
        city: form.city.trim(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        occupation: form.occupation.trim(),
        bio: form.bio.trim(),
        profileImage: form.profileImage,
      }
      await updateUser(user.id, profile)
      navigate(backTo, { replace: true, state: { toast: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.' } })
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message || 'ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  const clearOptionalDetails = async () => {
    if (!window.confirm('ಉದ್ಯೋಗ, ಪರಿಚಯ ಮತ್ತು ಪ್ರೊಫೈಲ್ ಚಿತ್ರವನ್ನು ಅಳಿಸಬೇಕೇ? ಕಡ್ಡಾಯ ವಿವರಗಳು ಮತ್ತು ಖಾತೆ ಉಳಿಯುತ್ತವೆ.')) return
    const optionalDetails = { occupation: '', bio: '', profileImage: '' }
    try {
      await updateUser(user.id, optionalDetails)
      setForm((current) => ({ ...current, ...optionalDetails }))
      setNoticeType('success')
      setNotice('ಐಚ್ಛಿಕ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಅಳಿಸಲಾಗಿದೆ.')
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message || 'ಐಚ್ಛಿಕ ವಿವರಗಳನ್ನು ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  if (user?.role !== 'member') return <Navigate to={user ? '/admin/profile' : '/login'} replace />

  return <div className="page-container narrow-container">
    <HistoryControls />
    <PageHeading eyebrow="ನಿಮ್ಮ ಸದಸ್ಯತ್ವ" title="ನನ್ನ ಪ್ರೊಫೈಲ್" description="ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ನವೀಕರಿಸಿ." />
    <div className="demo-mode-warning" role="status">ಸ್ಥಳೀಯ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ: ಪ್ರೊಫೈಲ್ ವಿವರಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಉಳಿಯುತ್ತವೆ.</div>
    {noticeType === 'error' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} />}
    <form className="form-card profile-form" onSubmit={submit}>
      <h2>ವೈಯಕ್ತಿಕ ವಿವರಗಳು</h2>
      <div className="profile-image-field">
        <div className="profile-image-preview">
          {form.profileImage
            ? <img src={form.profileImage} alt="ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಚಿತ್ರ" />
            : <span>{form.name.slice(0, 1) || 'ನ'}</span>}
        </div>
        <div>
          <label className="file-upload">ಪ್ರೊಫೈಲ್ ಚಿತ್ರ<input type="file" accept="image/*" onChange={uploadProfileImage} /></label>
          <small className="settings-help">ಗರಿಷ್ಠ 1 MB; ಚಿತ್ರ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಉಳಿಯುತ್ತದೆ.</small>
          {form.profileImage && <button type="button" className="table-action profile-image-remove" onClick={() => changeField('profileImage', '')}>ಚಿತ್ರ ತೆಗೆದುಹಾಕಿ</button>}
        </div>
      </div>
      <label>ಪೂರ್ಣ ಹೆಸರು<input required minLength={2} maxLength={120} value={form.name} onChange={(event) => changeField('name', event.target.value)} /></label>
      <label>ಊರು<input required minLength={2} maxLength={120} value={form.city} onChange={(event) => changeField('city', event.target.value)} /></label>
      <label>ಲಾಗಿನ್ ಇಮೇಲ್ / ಮೊಬೈಲ್<input value={user?.email || user?.phone || ''} readOnly /><small className="settings-help">ಲಾಗಿನ್ ಗುರುತನ್ನು ಇಲ್ಲಿ ಬದಲಾಯಿಸಲಾಗುವುದಿಲ್ಲ.</small></label>
      <label>ಜನ್ಮ ದಿನಾಂಕ<input type="date" required max={today} value={form.dateOfBirth} onChange={(event) => changeField('dateOfBirth', event.target.value)} /></label>
      <label>ಲಿಂಗ<select required value={form.gender} onChange={(event) => changeField('gender', event.target.value)}><option value="">ಲಿಂಗ ಆಯ್ಕೆಮಾಡಿ</option>{MEMBER_GENDER_OPTIONS.map((gender) => <option key={gender} value={gender}>{gender}</option>)}</select></label>
      <label>ಉದ್ಯೋಗ / ವೃತ್ತಿ<input maxLength={120} value={form.occupation} onChange={(event) => changeField('occupation', event.target.value)} placeholder="ಐಚ್ಛಿಕ" /></label>
      <label>ನಿಮ್ಮ ಪರಿಚಯ<textarea rows={4} maxLength={500} value={form.bio} onChange={(event) => changeField('bio', event.target.value)} placeholder="ನಿಮ್ಮ ಬಗ್ಗೆ ಕೆಲವು ಮಾತುಗಳು (ಐಚ್ಛಿಕ)" /></label>
      <div className="profile-form-actions">
        <button className="button button-primary button-small">ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ <Check size={15} /></button>
        <button type="button" className="button button-outline button-small" onClick={clearOptionalDetails}>ಐಚ್ಛಿಕ ವಿವರಗಳನ್ನು ಅಳಿಸಿ</button>
      </div>
      {noticeType === 'success' && <Notice message={notice} type={noticeType} onClose={() => setNotice('')} className="notice-after-actions" />}
    </form>
  </div>
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const submit = async (event) => {
    event.preventDefault()
    try {
      const result = await login(identity, password)
      if (!result.ok) { setError(result.message); return }
      navigate(result.user.role === 'admin' ? '/admin' : location.state?.from || '/', { replace: true })
    } catch (loginError) {
      setError(loginError.message || 'ಲಾಗಿನ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
    }
  }
  return <div className="auth-page"><div className="auth-aside"><div className="auth-quote-mark">“</div><h2>ಅಕ್ಷರಗಳ ನಡುವೆ<br />ನಮ್ಮ ಆತ್ಮೀಯತೆ</h2><p>ಕನ್ನಡದ ಓದುಗರ ಮತ್ತು ಬರಹಗಾರರ ಕುಟುಂಬಕ್ಕೆ ಸುಸ್ವಾಗತ.</p><span>ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ</span></div><div className="auth-main"><form className="auth-form" onSubmit={submit}><Link to="/" className="back-link"><ArrowLeft size={16} /> ಮುಖಪುಟಕ್ಕೆ ಮರಳಿ</Link><span className="eyebrow">ಮತ್ತೆ ಭೇಟಿಯಾದ ಸಂತೋಷ</span><h1>ಲಾಗಿನ್</h1><p className="muted">ನಿಮ್ಮ ಖಾತೆಗೆ ಪ್ರವೇಶಿಸಿ, ಸಾಹಿತ್ಯದ ಸಂಭ್ರಮದಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಿ.</p><Notice message={error} type="error" onClose={() => setError('')} /><label>ಇಮೇಲ್ / ಮೊಬೈಲ್ ಸಂಖ್ಯೆ<input required autoComplete="username" value={identity} onChange={(event) => setIdentity(event.target.value)} placeholder="ನಿಮ್ಮ ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್" /></label><label>ಪಾಸ್‌ವರ್ಡ್<input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ" /></label><button className="button button-primary button-full">ಲಾಗಿನ್ <ArrowRight size={16} /></button><p className="auth-switch">ಖಾತೆ ಇಲ್ಲವೇ? <Link to="/register" state={location.state}>ನೋಂದಣಿ ಮಾಡಿಕೊಳ್ಳಿ</Link></p></form></div></div>
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', city: '', dateOfBirth: '', gender: '', identity: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (form.name.trim().length < 2 || form.city.trim().length < 2) { setError('ದಯವಿಟ್ಟು ಪೂರ್ಣ ಹೆಸರು ಮತ್ತು ಊರನ್ನು ನಮೂದಿಸಿ.'); return }
      if (form.password.length < 4) { setError('ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 4 ಅಕ್ಷರಗಳಿರಲಿ.'); return }
      if (form.password !== form.confirm) { setError('ಎರಡೂ ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.'); return }
      const result = await register(form)
      if (!result.ok) { setError(result.message); return }
      navigate(location.state?.from || '/', { replace: true })
    } catch (registrationError) {
      setError(registrationError.message || 'ನೋಂದಣಿ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.')
    }
  }
  return <div className="auth-page">
    <div className="auth-aside"><div className="auth-quote-mark">❋</div><h2>ನಿಮ್ಮ ಬರಹಕ್ಕೆ<br />ಹೊಸ ಓದುಗರು</h2><p>ಸಾಹಿತ್ಯದ ಸ್ನೇಹಿತರ ಬಳಗಕ್ಕೆ ಸೇರಿ; ಓದಿ, ಬರೆದು, ಹಂಚಿಕೊಳ್ಳಿ.</p><span>ನಿಮ್ಮ ಆಗಮನಕ್ಕೆ ಸ್ವಾಗತ</span></div>
    <div className="auth-main">
      <form className="auth-form" onSubmit={submit}>
        <Link to="/" className="back-link"><ArrowLeft size={16} /> ಮುಖಪುಟಕ್ಕೆ ಮರಳಿ</Link>
        <span className="eyebrow">ನಮ್ಮ ಆತ್ಮೀಯ ಕುಟುಂಬಕ್ಕೆ ಸೇರಿ</span>
        <h1>ನೋಂದಣಿ</h1>
        <p className="muted">ಹೊಸ ಸದಸ್ಯ ಖಾತೆಯನ್ನು ರಚಿಸಿ. ವಿವರಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಷ್ಟೇ ಉಳಿಯುತ್ತವೆ.</p>
        <Notice message={error} type="error" onClose={() => setError('')} />
        <label>ಪೂರ್ಣ ಹೆಸರು<input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು" /></label>
        <label>ಊರು<input required minLength={2} value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} placeholder="ನಿಮ್ಮ ಊರು" /></label>
        <label>ಜನ್ಮ ದಿನಾಂಕ<input type="date" required max={getLocalDateString()} value={form.dateOfBirth} onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })} /></label>
        <label>ಲಿಂಗ<select required value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}><option value="">ಲಿಂಗ ಆಯ್ಕೆಮಾಡಿ</option>{MEMBER_GENDER_OPTIONS.map((gender) => <option key={gender} value={gender}>{gender}</option>)}</select></label>
        <label>ಇಮೇಲ್ / ಮೊಬೈಲ್ ಸಂಖ್ಯೆ<input required value={form.identity} onChange={(event) => setForm({ ...form, identity: event.target.value })} placeholder="ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" /></label>
        <label>ಪಾಸ್‌ವರ್ಡ್<input required type="password" minLength={4} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="ಕನಿಷ್ಠ 4 ಅಕ್ಷರಗಳು" /></label>
        <label>ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ<input required type="password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} placeholder="ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತೊಮ್ಮೆ ನಮೂದಿಸಿ" /></label>
        <button className="button button-primary button-full">ಸದಸ್ಯರಾಗಿ <ArrowRight size={16} /></button>
        <p className="auth-switch">ಈಗಾಗಲೇ ಸದಸ್ಯರೇ? <Link to="/login" state={location.state}>ಲಾಗಿನ್ ಮಾಡಿ</Link></p>
      </form>
    </div>
  </div>
}
