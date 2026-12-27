import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api'
import deckHtml from '../../data/winter/pythonTop100Deck.html?raw'
import advancedDeckHtml from '../../data/winter/pythonAdvancedInterview.html?raw'
import algorithmsDeckHtml from '../../data/winter/algorithmsAutumnCamp.html?raw'
import dataStructuresDeckHtml from '../../data/winter/dataStructures.html?raw'
import sqlDeckHtml from '../../data/winter/bazyDannyhISql.html?raw'
import advDsDeckHtml from '../../data/winter/prodvinutyeStrukturyDannyh.html?raw'
import { PYTHON_TOP100_TOC } from '../../data/winter/pythonTop100Toc'
import '../../winterPresentation.css'

const PY_KW = [
  'def', 'if', 'elif', 'else', 'for', 'while', 'in', 'return', 'break', 'continue',
  'import', 'from', 'as', 'True', 'False', 'None', 'and', 'or', 'not', 'class', 'pass',
  'try', 'except', 'finally', 'with', 'lambda', 'is', 'raise', 'yield', 'nonlocal',
  'global', 'async', 'await', 'del', 'assert', 'match', 'case',
]

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function highlightPython(code) {
  let h = escHtml(code)
  const t = []
  const enc = (i) => String(i).replace(/\d/g, (d) => String.fromCharCode(0xE010 + +d))
  const st = (cls) => (m) => {
    t.push(`<span class="${cls}">${m}</span>`)
    return `\uE000${enc(t.length - 1)}\uE001`
  }
  h = h.replace(/"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, st('str'))
  h = h.replace(/#.*$/gm, st('com'))
  h = h.replace(new RegExp(`\\b(${PY_KW.join('|')})\\b`, 'g'), st('kw'))
  h = h.replace(/\b[a-zA-Z_][a-zA-Z0-9_]*(?=\()/g, st('fn'))
  h = h.replace(/\b\d+(\.\d+)?\b/g, st('num'))
  return h.replace(/\uE000([\uE010-\uE019]+)\uE001/g, (_, s) => {
    const idx = +[...s].map((c) => c.charCodeAt(0) - 0xE010).join('')
    return t[idx]
  })
}

const DIFF_FILTERS = [
  { key: 'ALL', label: 'Все (100)' },
  { key: 'Junior', label: 'Junior' },
  { key: 'Junior+', label: 'Junior+' },
  { key: 'Middle', label: 'Middle' },
  { key: 'Middle+', label: 'Middle+' },
  { key: 'Senior', label: 'Senior' },
]

function PresentationDeck() {
  const deckRef = useRef(null)
  const searchRef = useRef(null)
  const [hudLabel, setHudLabel] = useState('Титульный')
  const [hudPct, setHudPct] = useState(0)
  const [tocOpen, setTocOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [diffFilter, setDiffFilter] = useState('ALL')

  useEffect(() => {
    document.body.classList.add('wpres-lock')
    return () => { document.body.classList.remove('wpres-lock') }
  }, [])

  const getSlides = useCallback(() => {
    const deck = deckRef.current
    return deck ? Array.from(deck.querySelectorAll('.slide')) : []
  }, [])

  const getCurrentIdx = useCallback(() => {
    const deck = deckRef.current
    if (!deck) return 0
    const slides = getSlides()
    const st = deck.scrollTop
    let best = 0
    let bestDist = Infinity
    slides.forEach((s, i) => {
      const d = Math.abs(s.offsetTop - st)
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    })
    return best
  }, [getSlides])

  const goTo = useCallback((i) => {
    const slides = getSlides()
    if (!slides.length) return
    const clamped = Math.max(0, Math.min(slides.length - 1, i))
    slides[clamped].scrollIntoView({ behavior: 'smooth' })
  }, [getSlides])

  const jumpToId = useCallback((targetId) => {
    const deck = deckRef.current
    if (!deck) return
    const target = deck.querySelector(`#${CSS.escape(targetId)}`)
    if (target) {
      setTocOpen(false)
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  useEffect(() => {
    const deck = deckRef.current
    if (!deck) return

    const slides = Array.from(deck.querySelectorAll('.slide'))
    const total = String(slides.length).padStart(3, '0')
    slides.forEach((s, i) => {
      const f = s.querySelector('.folio')
      if (f) {
        f.innerHTML = `<span class="n">${String(i + 1).padStart(3, '0')}</span><span class="sep">/</span><span>${total}</span>`
      }
    })

    deck.querySelectorAll('pre.code[data-lang="py"]').forEach((b) => {
      b.innerHTML = highlightPython(b.textContent || '')
    })

    const updateHud = (idx) => {
      const pct = slides.length > 1 ? (idx / (slides.length - 1)) * 100 : 100
      setHudPct(pct)
      const s = slides[idx]
      if (!s) return
      if (s.dataset.q) setHudLabel(`Q${String(s.dataset.q).padStart(2, '0')} / 100`)
      else if (s.dataset.a) setHudLabel(`A${String(s.dataset.a).padStart(2, '0')} / 100`)
      else if (s.dataset.sec) setHudLabel(`Раздел ${s.dataset.sec}`)
      else if (idx === 0) setHudLabel('Титульный')
      else if (idx === 1) setHudLabel('План встречи')
      else setHudLabel('Финал')
    }

    updateHud(0)

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = slides.indexOf(e.target)
            if (idx !== -1) updateHud(idx)
          }
        })
      },
      { root: deck, threshold: 0.55 }
    )
    slides.forEach((s) => io.observe(s))

    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (tocOpen) {
      searchRef.current?.focus()
    }
  }, [tocOpen])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (document.activeElement === searchRef.current) {
        if (e.key === 'Escape') setTocOpen(false)
        return
      }
      if (e.key === 'Escape') {
        setTocOpen(false)
        return
      }
      if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
        e.preventDefault()
        setTocOpen((prev) => !prev)
        return
      }
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault()
        goTo(getCurrentIdx() + 1)
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        goTo(getCurrentIdx() - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        goTo(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        goTo(getSlides().length - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [getCurrentIdx, getSlides, goTo])

  const filteredToc = useMemo(() => {
    const q = search.trim().toLowerCase()
    return PYTHON_TOP100_TOC.map((sec) => {
      const items = sec.questions.filter((item) => {
        const matchDiff = diffFilter === 'ALL' || item.diff === diffFilter
        const matchQ =
          !q ||
          item.title.toLowerCase().includes(q) ||
          String(item.id).padStart(2, '0').includes(q) ||
          sec.short.toLowerCase().includes(q)
        return matchDiff && matchQ
      })
      return { ...sec, items }
    }).filter((sec) => sec.items.length > 0)
  }, [search, diffFilter])

  return (
    <div className="wpres-root">
      <Link className="wpres-back" to="/winter-camp/recordings">
        ← Все записи
      </Link>

      <div className="hud-bar">
        <div className="hud-progress">
          <span className="hud-label">{hudLabel}</span>
          <div className="hud-track">
            <div className="hud-fill" style={{ width: `${hudPct.toFixed(1)}%` }} />
          </div>
        </div>
        <button
          type="button"
          className="navbtn"
          aria-label="Оглавление (M)"
          title="Оглавление (M)"
          onClick={() => setTocOpen(true)}
        >
          &#9776;
        </button>
        <button
          type="button"
          className="navbtn"
          aria-label="Предыдущий слайд"
          title="Предыдущий (↑)"
          onClick={() => goTo(getCurrentIdx() - 1)}
        >
          &#8593;
        </button>
        <button
          type="button"
          className="navbtn"
          aria-label="Следующий слайд"
          title="Следующий (↓)"
          onClick={() => goTo(getCurrentIdx() + 1)}
        >
          &#8595;
        </button>
      </div>

      <div
        className={`toc-backdrop${tocOpen ? ' open' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setTocOpen(false)
        }}
      >
        <div className="toc-panel">
          <div className="toc-head">
            <h3>Навигация по 100 вопросам</h3>
            <button
              type="button"
              className="toc-close"
              aria-label="Закрыть"
              onClick={() => setTocOpen(false)}
            >
              &times;
            </button>
          </div>
          <input
            ref={searchRef}
            className="toc-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по номеру, теме или слову (например, GIL, MRO, 42)..."
          />
          <div className="toc-filters">
            {DIFF_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`toc-fbtn${diffFilter === f.key ? ' active' : ''}`}
                onClick={() => setDiffFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="toc-list">
            {filteredToc.length === 0 ? (
              <p style={{ color: 'var(--text-faint)', fontSize: '13px', padding: '12px 0' }}>
                Ничего не найдено
              </p>
            ) : (
              filteredToc.map((sec) => (
                <div key={sec.num}>
                  <div
                    className="toc-sec"
                    onClick={() => jumpToId(`sec-${sec.num}`)}
                  >
                    <span>Раздел {sec.num} · {sec.short}</span>
                    <span>{sec.range}</span>
                  </div>
                  {sec.items.map((it) => {
                    const qn = String(it.id).padStart(2, '0')
                    return (
                      <div
                        key={it.id}
                        className="toc-item"
                        onClick={() => jumpToId(`q-${qn}`)}
                      >
                        <span className="qn">Q{qn}</span>
                        <span className="qt">{it.title}</span>
                        <span className="qd">{it.diff}</span>
                      </div>
                    )
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div
        ref={deckRef}
        id="deck"
        className="wpres-deck"
        dangerouslySetInnerHTML={{ __html: deckHtml }}
      />
    </div>
  )
}

function IframePresentationDeck({ html, title }) {
  useEffect(() => {
    document.body.classList.add('wpres-lock')
    return () => { document.body.classList.remove('wpres-lock') }
  }, [])

  return (
    <div className="wpres-root">
      <Link className="wpres-back" to="/winter-camp/recordings">
        ← Все записи
      </Link>
      <iframe
        srcDoc={html}
        title={title}
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
      />
    </div>
  )
}

export default function WinterPresentationPage({ user }) {
  const { id } = useParams()
  const [kind, setKind] = useState(() => (String(id) === '1' ? 'top100' : String(id) === '2' ? 'advanced' : 'checking'))

  useEffect(() => {
    if (String(id) === '1') { setKind('top100'); return }
    if (String(id) === '2') { setKind('advanced'); return }
    let alive = true
    setKind('checking')
    api.winterRecording(id)
      .then((rec) => {
        if (!alive) return
        const url = String(rec?.videoUrl || '')
        if (url.includes('part1.mp4')) setKind('advanced')
        else if (url.includes('video1692349219.mp4') || url.includes('video1126159408.mp4')) setKind('algorithms')
        else if (url.includes('video1360439765.mp4') || url.includes('video1358422651.mp4')) setKind('data-structures')
        else if (url.includes('video2617497917.mp4')) setKind('sql')
        else if (url.includes('video1638720376.mp4')) setKind('adv-ds')
        else setKind('none')
      })
      .catch(() => { if (alive) setKind('none') })
    return () => { alive = false }
  }, [id])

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

  if (kind === 'checking') {
    return (
      <section className="page active prg-page is-winter wrec-page">
        <Link className="prg-back" to="/winter-camp/recordings">← Все записи встреч</Link>
        <div className="prg-section"><p className="prg-loading">Загружаем презентацию…</p></div>
      </section>
    )
  }

  if (kind === 'top100') return <PresentationDeck />
  if (kind === 'advanced') return <IframePresentationDeck html={advancedDeckHtml} title="Продвинутые вопросы с собеседований Python" />
  if (kind === 'algorithms') return <IframePresentationDeck html={algorithmsDeckHtml} title="Алгоритмы: суть и реализация" />
  if (kind === 'data-structures') return <IframePresentationDeck html={dataStructuresDeckHtml} title="Структуры данных" />
  if (kind === 'sql') return <IframePresentationDeck html={sqlDeckHtml} title="Базы данных и SQL" />
  if (kind === 'adv-ds') return <IframePresentationDeck html={advDsDeckHtml} title="Продвинутые структуры данных" />

  return (
    <section className="page active prg-page is-winter wrec-page">
      <Link className="prg-back" to="/winter-camp/recordings">← Все записи встреч</Link>
      <div className="prg-section">
        <p className="prg-empty">Презентация для этой записи не найдена.</p>
      </div>
    </section>
  )
}
