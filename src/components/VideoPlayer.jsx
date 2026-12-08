import { useRef, useState, useEffect, useCallback } from 'react'
import { track } from '../lib/analytics'

const PLAYER_PLAY_EVENT = 'kiro:video-play'

export default function VideoPlayer({ src }) {
  const videoRef = useRef(null)
  const progressRef = useRef(null)
  const containerRef = useRef(null)
  const controlsTimeoutRef = useRef(null)
  const wasPausedRef = useRef(false)
  const draggingRef = useRef(false)
  const seekPendingRef = useRef(false)

  const [playing, setPlaying] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [buffered, setBuffered] = useState(0)
  const [showSpeedMenu, setShowSpeedMenu] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [dragProgress, setDragProgress] = useState(0)
  const [showControls, setShowControls] = useState(true)

  const SPEEDS = [0.5, 1, 1.5, 2]

  // При смене src или размонтировании (например, переключении табов 1-4 в MultiPartVideo)
  // принудительно останавливаем видео, очищаем src и вызываем load() — это немедленно
  // обрывает активный HTTP-запрос браузера и освобождает канал для следующей части.
  useEffect(() => {
    const v = videoRef.current
    setPlaying(false)
    setBuffering(false)
    setCurrentTime(0)
    setDuration(0)
    setBuffered(0)
    return () => {
      if (!v) return
      try {
        v.pause()
        v.removeAttribute('src')
        v.load()
      } catch { /* ignore */ }
    }
  }, [src])

  // Если на странице запустился другой плеер — ставим этот на паузу
  useEffect(() => {
    const onOtherPlay = (e) => {
      const v = videoRef.current
      if (v && e.detail !== v && !v.paused) {
        v.pause()
        setPlaying(false)
      }
    }
    window.addEventListener(PLAYER_PLAY_EVENT, onOtherPlay)
    return () => window.removeEventListener(PLAYER_PLAY_EVENT, onOtherPlay)
  }, [])

  const safePlay = useCallback((v) => {
    if (!v) return
    window.dispatchEvent(new CustomEvent(PLAYER_PLAY_EVENT, { detail: v }))
    const p = v.play()
    if (p && typeof p.catch === 'function') {
      p.catch(() => { setPlaying(!v.paused) })
    }
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch?.(() => {})
    } else {
      document.exitFullscreen?.().catch?.(() => {})
    }
  }, [])

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      setPlaying(true)
      safePlay(v)
    } else {
      v.pause()
      setPlaying(false)
    }
  }, [safePlay])

  const setPlaybackSpeed = useCallback((s) => {
    const v = videoRef.current
    if (v) v.playbackRate = s
    setSpeed(s)
    setShowSpeedMenu(false)
  }, [])

  const getRatio = (clientX) => {
    const bar = progressRef.current
    if (!bar) return 0
    const rect = bar.getBoundingClientRect()
    if (!rect.width) return 0
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  }

  const commitSeek = useCallback((ratio) => {
    const v = videoRef.current
    if (!v || !v.duration || !isFinite(v.duration)) return
    const target = ratio * v.duration
    seekPendingRef.current = true
    setCurrentTime(target)
    setBuffering(true)
    v.currentTime = target
    if (!wasPausedRef.current) {
      setPlaying(true)
      safePlay(v)
    }
  }, [safePlay])

  const handleProgressPointerDown = useCallback((e) => {
    const v = videoRef.current
    if (!v || !v.duration || !isFinite(v.duration)) return
    e.stopPropagation()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    wasPausedRef.current = v.paused
    if (!v.paused) v.pause()
    draggingRef.current = true
    setDragging(true)
    setDragProgress(getRatio(e.clientX) * 100)
  }, [])

  const handleProgressPointerMove = useCallback((e) => {
    if (!draggingRef.current) return
    setDragProgress(getRatio(e.clientX) * 100)
  }, [])

  const handleProgressPointerUp = useCallback((e) => {
    if (!draggingRef.current) return
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    draggingRef.current = false
    setDragging(false)
    commitSeek(getRatio(e.clientX))
  }, [commitSeek])

  const handleVolumeChange = useCallback((e) => {
    const v = videoRef.current
    const val = parseFloat(e.target.value)
    if (v) { v.volume = val; v.muted = val === 0 }
    setVolume(val)
    setMuted(val === 0)
  }, [])

  const toggleMute = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }, [])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return

    let counted = false
    let stallTimer = null

    const clearStallTimer = () => {
      if (stallTimer) { clearTimeout(stallTimer); stallTimer = null }
    }

    const updateBuffered = () => {
      if (!v.duration || !isFinite(v.duration) || v.buffered.length === 0) return
      // Показываем край буфера для текущего диапазона воспроизведения (корректно после перемотки)
      const t = v.currentTime
      let end = v.buffered.end(v.buffered.length - 1)
      for (let i = 0; i < v.buffered.length; i++) {
        if (v.buffered.start(i) <= t + 0.5 && v.buffered.end(i) >= t) {
          end = v.buffered.end(i)
          break
        }
      }
      setBuffered(Math.min(100, (end / v.duration) * 100))
    }

    const onTime = () => {
      if (!draggingRef.current) setCurrentTime(v.currentTime)
      updateBuffered()
    }
    const onMeta = () => {
      if (isFinite(v.duration)) setDuration(v.duration)
      v.playbackRate = speed
      updateBuffered()
    }
    const onPlay = () => {
      setPlaying(true)
      if (!counted) {
        counted = true
        track('video_play', { video: decodeURIComponent(String(v.currentSrc || src || '').split('/').pop().split('?')[0]).slice(0, 80) })
      }
    }
    const onPlaying = () => {
      clearStallTimer()
      seekPendingRef.current = false
      setPlaying(true)
      setBuffering(false)
    }
    const onPause = () => {
      clearStallTimer()
      if (!draggingRef.current) setPlaying(false)
    }
    const onEnded = () => {
      clearStallTimer()
      setPlaying(false)
      setBuffering(false)
    }
    const onWaiting = () => {
      setBuffering(true)
      // Если range-запрос завис на сервере >8 сек, мягко переподключаемся с текущей позиции
      clearStallTimer()
      if (!v.paused && v.readyState < 3) {
        stallTimer = setTimeout(() => {
          if (v.paused || v.readyState >= 3 || !v.src) return
          const resumeAt = v.currentTime
          try {
            v.currentTime = Math.max(0, resumeAt - 0.05)
            safePlay(v)
          } catch { /* ignore */ }
        }, 8000)
      }
    }
    const onSeeking = () => {
      setBuffering(true)
    }
    const onSeeked = () => {
      seekPendingRef.current = false
      if (v.readyState >= 3 || v.paused) setBuffering(false)
      updateBuffered()
    }
    const onCanPlay = () => {
      clearStallTimer()
      if (!seekPendingRef.current) setBuffering(false)
      updateBuffered()
    }

    v.addEventListener('timeupdate', onTime)
    v.addEventListener('loadedmetadata', onMeta)
    v.addEventListener('durationchange', onMeta)
    v.addEventListener('play', onPlay)
    v.addEventListener('playing', onPlaying)
    v.addEventListener('pause', onPause)
    v.addEventListener('ended', onEnded)
    v.addEventListener('progress', updateBuffered)
    v.addEventListener('waiting', onWaiting)
    v.addEventListener('stalled', onWaiting)
    v.addEventListener('seeking', onSeeking)
    v.addEventListener('seeked', onSeeked)
    v.addEventListener('canplay', onCanPlay)

    return () => {
      clearStallTimer()
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('loadedmetadata', onMeta)
      v.removeEventListener('durationchange', onMeta)
      v.removeEventListener('play', onPlay)
      v.removeEventListener('playing', onPlaying)
      v.removeEventListener('pause', onPause)
      v.removeEventListener('ended', onEnded)
      v.removeEventListener('progress', updateBuffered)
      v.removeEventListener('waiting', onWaiting)
      v.removeEventListener('stalled', onWaiting)
      v.removeEventListener('seeking', onSeeking)
      v.removeEventListener('seeked', onSeeked)
      v.removeEventListener('canplay', onCanPlay)
    }
  }, [src, safePlay])

  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('[data-speed-menu]')) setShowSpeedMenu(false)
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])

  useEffect(() => {
    const onFsChange = () => {
      const isFs = !!document.fullscreenElement
      setIsFullscreen(isFs)
      if (isFs) setShowControls(true)
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const scheduleControlsHide = useCallback(() => {
    if (!isFullscreen) return
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
    setShowControls(true)
    controlsTimeoutRef.current = setTimeout(() => {
      if (playing) setShowControls(false)
    }, 3000)
  }, [isFullscreen, playing])

  useEffect(() => {
    if (!isFullscreen) {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
      return
    }
    scheduleControlsHide()
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
    }
  }, [isFullscreen, playing, scheduleControlsHide])

  const fmt = (s) => {
    if (!s || !isFinite(s)) return '0:00'
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = Math.floor(s % 60)
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const progress = dragging ? dragProgress : (duration ? Math.min(100, (currentTime / duration) * 100) : 0)

  const renderProgressBar = () => (
    <div
      ref={progressRef}
      onPointerDown={handleProgressPointerDown}
      onPointerMove={handleProgressPointerMove}
      onPointerUp={handleProgressPointerUp}
      onPointerCancel={handleProgressPointerUp}
      style={{
        height: dragging ? 8 : 5, background: '#1c1c2a',
        cursor: 'pointer', position: 'relative',
        transition: 'height 0.1s',
        userSelect: 'none', touchAction: 'none',
      }}
    >
      <div style={{
        position: 'absolute', left: 0, top: 0, height: '100%',
        width: `${buffered}%`, background: 'rgba(255,255,255,0.16)', transition: 'width 0.25s',
      }} />
      <div style={{
        position: 'absolute', left: 0, top: 0, height: '100%',
        width: `${progress}%`, background: 'var(--accent-lime)',
      }} />
      <div style={{
        position: 'absolute', top: '50%', left: `${progress}%`,
        transform: 'translate(-50%, -50%)',
        width: dragging ? 16 : 12, height: dragging ? 16 : 12,
        borderRadius: '50%',
        background: 'var(--accent-lime)',
        boxShadow: dragging ? '0 0 10px rgba(255,214,10,0.8)' : '0 0 6px rgba(255,214,10,0.6)',
        transition: 'width 0.1s, height 0.1s, box-shadow 0.1s',
      }} />
    </div>
  )

  const renderControls = (isFloating = false) => (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: isFloating ? 0 : '10px 16px',
      background: isFloating ? 'transparent' : '#12121e',
    }}>
      {/* Play/Pause */}
      <button
        type="button"
        onClick={togglePlay}
        style={{
          width: 40, height: 40, borderRadius: '50%',
          background: 'var(--accent-lime)', border: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flexShrink: 0,
          transition: 'transform 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        {playing
          ? <svg width="14" height="14" viewBox="0 0 24 24" fill="#000"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          : <svg width="14" height="14" viewBox="0 0 24 24" fill="#000"><polygon points="5,3 19,12 5,21"/></svg>
        }
      </button>

      {/* Время */}
      <span style={{
        color: '#a8a8b8', fontSize: 13,
        fontVariantNumeric: 'tabular-nums', flexShrink: 0,
      }}>
        {fmt(dragging && duration ? (dragProgress / 100) * duration : currentTime)} / {fmt(duration)}
      </span>

      <div style={{ flex: 1 }} />

      {/* Громкость */}
      <button type="button" onClick={toggleMute} style={iconBtnStyle}>
        {muted || volume === 0
          ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
          : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
        }
      </button>
      <input
        type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume}
        onChange={handleVolumeChange}
        style={{ width: 70, accentColor: 'var(--accent-lime)', cursor: 'pointer' }}
      />

      {/* Скорость */}
      <div style={{ position: 'relative' }} data-speed-menu>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setShowSpeedMenu(v => !v) }}
          style={{
            ...iconBtnStyle,
            padding: '4px 10px', borderRadius: 12,
            background: showSpeedMenu ? '#1c1c2a' : 'transparent',
            fontSize: 13, fontWeight: 600, color: 'var(--accent-lime)',
            minWidth: 44, border: '1px solid #2a2a3a',
          }}
        >
          {speed}×
        </button>
        {showSpeedMenu && (
          <div style={{
            position: 'absolute', bottom: '110%', right: 0,
            background: '#1c1c2a',
            border: '1px solid #2a2a3a',
            borderRadius: 12, overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            zIndex: 10,
          }}>
            {SPEEDS.map(s => (
              <button
                key={s}
                type="button"
                onClick={(e) => { e.stopPropagation(); setPlaybackSpeed(s) }}
                style={{
                  display: 'block', width: '100%', padding: '8px 20px',
                  background: s === speed ? 'rgba(255,214,10,0.1)' : 'transparent',
                  color: s === speed ? 'var(--accent-lime)' : '#f5f5fa',
                  border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  textAlign: 'center', transition: 'background 0.15s',
                }}
                onMouseEnter={e => { if (s !== speed) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
                onMouseLeave={e => { if (s !== speed) e.currentTarget.style.background = 'transparent' }}
              >
                {s}×
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen */}
      <button type="button" onClick={toggleFullscreen} style={iconBtnStyle} title={isFullscreen ? 'Свернуть' : 'На весь экран'}>
        {isFullscreen
          ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>
          : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
        }
      </button>
    </div>
  )

  return (
    <div ref={containerRef} style={{
      maxWidth: 800,
      margin: '0 auto 32px',
      background: '#0d0d18',
      borderRadius: 12,
      overflow: 'hidden',
      border: '1px solid var(--border-color)',
      ...(isFullscreen && {
        display: 'flex', flexDirection: 'column',
        width: '100vw', height: '100vh',
        maxWidth: 'none', margin: 0,
      }),
    }}>
      {/* Видео */}
      <div
        style={{
          position: 'relative', background: '#000', cursor: 'pointer',
          ...(isFullscreen && { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }),
        }}
        onClick={togglePlay}
        onMouseMove={scheduleControlsHide}
      >
        <video
          ref={videoRef}
          src={src}
          playsInline
          preload="metadata"
          style={{
            width: '100%', display: 'block',
            ...(isFullscreen
              ? { width: '100%', height: '100%', objectFit: 'contain' }
              : { aspectRatio: '16 / 9', maxHeight: '480px', objectFit: 'contain' }),
          }}
        />
        {buffering && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
            background: 'rgba(0,0,0,0.28)',
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%',
              border: '3px solid rgba(255,255,255,0.2)',
              borderTopColor: 'var(--accent-lime)',
              animation: 'spin 0.8s linear infinite',
            }} />
          </div>
        )}
        {!playing && !buffering && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'rgba(255,214,10,0.15)',
              backdropFilter: 'blur(8px)',
              border: '2px solid var(--accent-lime)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--accent-lime)">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            </div>
          </div>
        )}

        {/* Плавающие контролы (полноэкран) */}
        {isFullscreen && (
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            zIndex: 100,
            opacity: showControls ? 1 : 0,
            transition: 'opacity 0.3s',
            pointerEvents: showControls ? 'auto' : 'none',
            background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
            padding: '60px 16px 16px 16px',
          }}>
            {renderProgressBar()}
            <div style={{ marginTop: 8 }}>
              {renderControls(true)}
            </div>
          </div>
        )}
      </div>

      {/* Контролы (обычный режим) */}
      {!isFullscreen && (
        <>
          {renderProgressBar()}
          {renderControls(false)}
        </>
      )}
    </div>
  )
}

const iconBtnStyle = {
  background: 'transparent', border: 'none',
  color: '#a8a8b8', cursor: 'pointer',
  padding: '4px', borderRadius: 4, display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  transition: 'color 0.15s',
}
