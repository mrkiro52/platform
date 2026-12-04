import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { SplitHandle, SPLIT_MEDIA, RATIO_KEY, readRatio } from '../HomeworkSplit'

export function useSplitMedia() {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(SPLIT_MEDIA).matches : false
  )
  useEffect(() => {
    const mq = window.matchMedia(SPLIT_MEDIA)
    const onChange = (e) => setMatches(e.matches)
    setMatches(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return matches
}

export default function WinterSplitPanel({ kicker, title, subtitle, statusLabel, scrollKey, onClose, children }) {
  const [target, setTarget] = useState(null)
  useLayoutEffect(() => { setTarget(document.querySelector('main.pages-wrap')) }, [])
  const [ratio, setRatio] = useState(readRatio)
  const paneRef = useRef(null)

  useEffect(() => {
    document.body.style.setProperty('--split-a', `${ratio}fr`)
    document.body.style.setProperty('--split-b', `${100 - ratio}fr`)
    try { localStorage.setItem(RATIO_KEY, String(Math.round(ratio))) } catch { /* приватный режим */ }
  }, [ratio])

  useEffect(() => () => {
    document.body.style.removeProperty('--split-a')
    document.body.style.removeProperty('--split-b')
  }, [])

  useEffect(() => { paneRef.current?.scrollTo({ top: 0 }) }, [scrollKey])

  if (!target) return null

  return createPortal(
    <>
      <SplitHandle ratio={ratio} setRatio={setRatio} container={target} className="is-winter" />
      <section className="split-pane is-winter" ref={paneRef} aria-label="Задание к главе">
        <header className="split-head">
          <div className="split-head-main">
            {kicker && <div className="split-kicker">{kicker}</div>}
            <h2 className="split-title">{title}</h2>
            {subtitle && <div className="split-subtitle">{subtitle}</div>}
          </div>
          <div className="split-head-side">
            <div className="split-actions">
              {statusLabel && <span className="split-status-chip">{statusLabel}</span>}
              <button
                type="button"
                className="split-close"
                onClick={onClose}
                aria-label="Закрыть сплит скрин"
                title="Закрыть сплит"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>
        </header>
        <div className="split-body">{children}</div>
      </section>
    </>,
    target
  )
}
