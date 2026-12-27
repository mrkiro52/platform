import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api'
import VideoPlayer from '../../components/VideoPlayer'
import MultiPartVideo from '../../components/MultiPartVideo'
import { humanDate } from '../../data/winter/schedule'
import '../../winter.css'

function formatDate(dateStr) {
  if (!dateStr) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return humanDate(dateStr)
  return dateStr
}

function youtubeEmbedUrl(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|live\/))([A-Za-z0-9_-]{11})/)
  return m ? `https://www.youtube.com/embed/${m[1]}` : null
}

function parseVideoUrls(rec) {
  if (!rec) return []
  if (Array.isArray(rec.videoUrls) && rec.videoUrls.length) return rec.videoUrls
  return String(rec.videoUrl || '')
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean)
}

function hasPresentation(rec) {
  if (!rec) return false
  const url = String(rec.videoUrl || '')
  return (
    String(rec.id) === '1' ||
    String(rec.id) === '2' ||
    url.includes('part1.mp4') ||
    url.includes('video1692349219.mp4') ||
    url.includes('video1126159408.mp4') ||
    url.includes('video1360439765.mp4') ||
    url.includes('video1358422651.mp4') ||
    url.includes('video2617497917.mp4') ||
    url.includes('video1638720376.mp4')
  )
}

function RecordingDetail({ id }) {
  const [rec, setRec] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    api.winterRecording(id)
      .then(data => { if (alive) setRec(data) })
      .catch(e => { if (alive) setError(e.message || 'Запись не найдена') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [id])

  const urls = parseVideoUrls(rec)
  const yt = urls.length === 1 ? youtubeEmbedUrl(urls[0]) : null

  return (
    <section className="page active prg-page is-winter wrec-page">
      <Link className="prg-back" to="/winter-camp/recordings">← Все записи встреч</Link>

      {loading ? (
        <div className="prg-section"><p className="prg-loading">Загружаем запись…</p></div>
      ) : error || !rec ? (
        <div className="prg-section"><p className="prg-empty">{error || 'Запись не найдена'}</p></div>
      ) : (
        <>
          <div className="prg-hero">
            {rec.date && <span className="prg-tag">{formatDate(rec.date)}</span>}
            <h1 className="prg-title">{rec.title}</h1>
            {rec.description && <p className="prg-lead wrec-detail-desc">{rec.description}</p>}
            {hasPresentation(rec) && (
              <div className="prg-hero-meta" style={{ marginTop: 14 }}>
                <Link className="wrec-card-btn is-secondary" to={`/winter-camp/recordings/${rec.id}/presentation`}>
                  Открыть презентацию
                </Link>
              </div>
            )}
          </div>

          <div className="wrec-player-wrap">
            {yt ? (
              <div className="wrec-iframe-wrap">
                <iframe
                  src={yt}
                  title={rec.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : urls.length > 1 ? (
              <MultiPartVideo parts={urls} theme="winter" />
            ) : (
              <VideoPlayer src={urls[0] || ''} />
            )}
          </div>
        </>
      )}
    </section>
  )
}

function RecordingsGallery() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    api.winterRecordings()
      .then(data => { if (alive) setItems(data) })
      .catch(e => { if (alive) setError(e.message || 'Не удалось загрузить записи') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  return (
    <section className="page active prg-page is-winter wrec-page">
      <Link className="prg-back" to="/winter-camp">← Winter Camp</Link>
      <div className="prg-hero">
        <span className="prg-tag">Winter Camp</span>
        <h1 className="prg-title">Записи встреч</h1>
        <p className="prg-lead">Записи общих созвонов, групповых разборов и встреч зимнего потока.</p>
      </div>

      {loading ? (
        <div className="prg-section"><p className="prg-loading">Загружаем записи…</p></div>
      ) : error ? (
        <div className="prg-section"><p className="prg-empty">{error}</p></div>
      ) : items.length === 0 ? (
        <div className="prg-section">
          <p className="prg-empty">Записей встреч пока нет — они появятся здесь после первых созвонов.</p>
        </div>
      ) : (
        <div className="wrec-grid">
          {items.map(rec => (
            <article key={rec.id} className="wrec-card">
              {rec.date && <span className="wrec-card-date">{formatDate(rec.date)}</span>}
              <h2 className="wrec-card-title">{rec.title}</h2>
              {rec.description && <p className="wrec-card-desc">{rec.description}</p>}
              <div className="wrec-card-foot">
                <Link className="wrec-card-btn" to={`/winter-camp/recordings/${rec.id}`}>
                  Видео
                </Link>
                {hasPresentation(rec) && (
                  <Link className="wrec-card-btn is-secondary" to={`/winter-camp/recordings/${rec.id}/presentation`}>
                    Презентация
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default function WinterRecordingsPage({ user }) {
  const { id } = useParams()
  if (!user?.isWinterCamp2027) {
    return (
      <section className="page active prg-page is-winter">
        <Link className="prg-back" to="/winter-camp">← Winter Camp</Link>
        <div className="prg-hero">
          <span className="prg-tag">Winter Camp</span>
          <h1 className="prg-title">Раздел доступен участникам зимнего лагеря</h1>
        </div>
      </section>
    )
  }
  return id ? <RecordingDetail id={id} /> : <RecordingsGallery />
}
