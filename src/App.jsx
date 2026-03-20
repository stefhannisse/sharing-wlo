import { useEffect, useState } from 'react'
import axios from 'axios'
import volkswagen from './assets/volkswagen.png'
import logo from './assets/logo.png'
import './App.css'

// ── Navbar ────────────────────────────────────────────────────────────────
function Navbar({ translations, language, setLanguage }) {
  return (
    <header className="navbar">
      <div className="navbar-logo-wrap">
        <img src={logo} alt="We Love Oldtimers" className="navbar-logo" />
      </div>
      <div className="navbar-actions">
        {translations && (
          <select className="lang-select" value={language}
            onChange={(e) => setLanguage(e.target.value)}>
            {translations.Languages.map((l) => (
              <option key={l.id} value={l.id}>{l.title}</option>
            ))}
          </select>
        )}
        {translations && (
          <button className="order-btn"
            onClick={() => window.open(translations.websiteLink, '_blank')}>
            {translations.OrderButton?.[language] ?? 'Website'}
          </button>
        )}
      </div>
    </header>
  )
}

// ── Hero score ────────────────────────────────────────────────────────────
function HeroScore({ score, translations, language }) {
  if (!score || !translations) return null
  return (
    <div className="hero-score">
      <div className="hero-image-wrap">
        {score.Image ? (
          <img src={score.Image} alt={score.Name} className="hero-img" />
        ) : (
          <div className="hero-img-placeholder">
            {/* Removed inline width/height so CSS handles the aspect ratio */}
            <img src={volkswagen} alt="oldtimer placeholder" />
          </div>
        )}
        <div className="hero-badge">
          {translations.Title?.[language] ?? 'Score'}
        </div>
      </div>
      <div className="hero-info">
        <p className="hero-label">{translations.ScoreOf?.[language] ?? 'Score van'}</p>
        <h2 className="hero-name">{score.Name}</h2>
        <div className="hero-pts">
          <span className="pts-number">{score.Score}</span>
          <span className="pts-unit">pt</span>
        </div>
      </div>
    </div>
  )
}

// ── Score card ────────────────────────────────────────────────────────────
function ScoreCard({ entry, index, onClick }) {
  return (
    <div className={`score-card ${entry.Image ? 'clickable' : ''}`}
      onClick={() => entry.Image && onClick(entry)}>
      <div className="card-rank">{index + 1}</div>
      <div className="card-img-wrap">
        {entry.Image ? (
          <img src={entry.Image} alt={entry.Name} className="card-img" />
        ) : (
          <div className="card-img-placeholder">
             {/* Swapped the SVG for the imported volkswagen image */}
            <img src={volkswagen} alt="oldtimer placeholder" />
          </div>
        )}
      </div>
      <p className="card-name">{entry.Name}</p>
      <p className="card-pts">{entry.Score} <em>pt</em></p>
    </div>
  )
}

// ── Photo modal ───────────────────────────────────────────────────────────
function PhotoModal({ data, onClose }) {
  if (!data) return null
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <img src={data.Image} alt={data.Name} className="modal-img" />
        <p className="modal-name">{data.Name} — <em>{data.Score} pt</em></p>
      </div>
    </div>
  )
}

// ── Share FAB ─────────────────────────────────────────────────────────────
function ShareFab({ translations, language, score, docId }) {
  const [open, setOpen] = useState(false)
  if (!translations || !score) return null
  const ins = (str) => str?.replace('${score}', score.Score)?.replace('${docId}', docId) ?? ''
  const actions = [
    { label: 'WhatsApp', emoji: '💬', url: ins(translations.WhatsAppShareUrl?.[language]) },
    { label: 'Email',    emoji: '✉️', url: ins(translations.MailShareUrl?.[language]) },
    { label: 'Facebook', emoji: '👍', url: ins(translations.facebookShareUrl?.[language]) },
  ]
  return (
    <div className="share-fab-wrap">
      {open && (
        <div className="share-actions">
          {actions.map((a) => (
            <button key={a.label} className="share-action"
              onClick={() => window.open(a.url, '_blank')}>
              <span>{a.emoji}</span>
              <span className="share-label">{a.label}</span>
            </button>
          ))}
        </div>
      )}
      <button className="share-fab" onClick={() => setOpen((v) => !v)}>
        {open ? '✕' : '↗'}
      </button>
    </div>
  )
}

// ── Scroll-to-top ─────────────────────────────────────────────────────────
function ScrollTopBtn() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 200)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!visible) return null
  return (
    <button className="scroll-top-btn"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top">↑</button>
  )
}

// ── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [score, setScore] = useState(null)
  const [scores, setScores] = useState(null)
  const [rllyTitle, setRllyTitle] = useState('')
  const [docId, setDocId] = useState(null)
  const [modalData, setModalData] = useState(null)
  const [translations, setTranslations] = useState(null)
  const [language, setLanguage] = useState('nl')

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id')
    setDocId(id)
    axios.get(`https://us-central1-rlly-9a6da.cloudfunctions.net/supportSitesApi/share/get?id=${id}`)
      .then(({ data }) => {
        setRllyTitle(data.rllyTitle)
        setScore(data.scorePerson)
        const sorted = [...data.allScores].sort((a, b) => Number(b.Score) - Number(a.Score))
        setScores(sorted)
      }).catch(console.error)
  }, [])

  useEffect(() => {
    axios.get('https://us-central1-rlly-9a6da.cloudfunctions.net/supportSitesApi/sharing/translations?whitelabel=ContentWLO')
      .then(({ data }) => setTranslations(data.RllySharing))
      .catch(() => alert('Error while retrieving translations'))
  }, [])

  if (!score || !scores || !translations) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p className="loading-text">Laden…</p>
      </div>
    )
  }

  return (
    <>
      <Navbar translations={translations} language={language} setLanguage={setLanguage} />
      <main className="main">
        <h1 className="page-title">{rllyTitle}</h1>
        <HeroScore score={score} translations={translations} language={language} />
        <div className="section-header">
          <div className="section-line" />
          <p className="section-label">{translations.OtherScores?.[language] ?? 'Andere scores'}</p>
          <div className="section-line" />
        </div>
        <div className="scores-grid">
          {scores.map((s, i) => (
            <ScoreCard key={i} entry={s} index={i} onClick={setModalData} />
          ))}
        </div>
      </main>
      <footer className="footer">
        <span className="footer-logo">We Love Oldtimers</span>
      </footer>
      <PhotoModal data={modalData} onClose={() => setModalData(null)} />
      <ShareFab translations={translations} language={language} score={score} docId={docId} />
      <ScrollTopBtn />
    </>
  )
}