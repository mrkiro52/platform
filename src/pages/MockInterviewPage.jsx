import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api'
import '../mockInterview.css'

const MAX_ANSWER_SECONDS = 300 // жёсткий лимит 5 минут на один ответ
const QUESTION_COUNTS = [5, 10, 15, 20]

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function diffClass(d) {
  if (d === 'Базовый') return 'is-diff-base'
  if (d === 'Средний') return 'is-diff-mid'
  return 'is-diff-hard'
}

function TrendChart({ trend }) {
  if (!trend || trend.length < 2) return null
  const w = 640
  const h = 150
  const padX = 28
  const padY = 18
  const innerW = w - padX * 2
  const innerH = h - padY * 2

  const pts = trend.map((p, idx) => {
    const x = padX + (trend.length === 1 ? innerW / 2 : (idx / (trend.length - 1)) * innerW)
    const y = padY + innerH - (Math.max(0, Math.min(100, p.pct)) / 100) * innerH
    return { ...p, x, y }
  })

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`

  return (
    <svg className="mi-trend-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Динамика результатов мок-собеседований">
      {[0, 50, 100].map(val => {
        const y = padY + innerH - (val / 100) * innerH
        return (
          <g key={val}>
            <line x1={padX} y1={y} x2={w - padX} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <text x={4} y={y + 4} fill="#8b8b96" fontSize="10" fontFamily="monospace">{val}%</text>
          </g>
        )
      })}
      <path d={areaPath} fill="rgba(255, 214, 10, 0.10)" />
      <path d={linePath} fill="none" stroke="#FFD60A" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(p => (
        <g key={p.id}>
          <circle cx={p.x} cy={p.y} r="4.5" fill="#FFD60A" stroke="#111114" strokeWidth="2" />
          <title>{`Попытка #${p.n}: ${p.pct}% (${p.totalScore}/${p.maxScore})`}</title>
        </g>
      ))}
    </svg>
  )
}

export default function MockInterviewPage() {
  // Экран: setup | session | evaluating | result
  const [phase, setPhase] = useState('setup')
  const [tab, setTab] = useState('config') // config | history

  // Каталог и история
  const [catalog, setCatalog] = useState(null)
  const [history, setHistory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Фильтры (по умолчанию ВСЕ темы и ВСЕ сложности)
  const [selectedDiffs, setSelectedDiffs] = useState([])
  const [selectedSections, setSelectedSections] = useState([])
  const [questionCount, setQuestionCount] = useState(10)

  // Активная сессия собеседования
  const [session, setSession] = useState(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState({}) // { [questionId]: { text, skipped } }
  const [sessionStartedAt, setSessionStartedAt] = useState(0)

  // Голосовая запись и 5-минутный таймер
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [voiceError, setVoiceError] = useState('')
  const [remainingSec, setRemainingSec] = useState(MAX_ANSWER_SECONDS)

  const recordingRef = useRef(false)
  const recognitionRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const mediaStreamRef = useRef(null)
  const audioChunksRef = useRef([])
  const timerRef = useRef(null)
  const currentQIdRef = useRef(null)

  // Статус асинхронной оценки в воркере
  const [evalJob, setEvalJob] = useState(null)
  const [result, setResult] = useState(null)

  const hasWebSpeech = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)

  const loadInitial = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [cat, hist] = await Promise.all([
        api.mockInterviewCatalog(),
        api.mockInterviewHistory(),
      ])
      setCatalog(cat)
      setHistory(hist)
      const py = cat?.tracks?.[0]
      if (py) {
        setSelectedDiffs(py.difficulties.map(d => d.id))
        setSelectedSections(py.sections.map(s => s.name))
      }
    } catch (e) {
      setError(e.message || 'Не удалось загрузить данные раздела Мок Собеседования')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadInitial() }, [loadInitial])

  const pythonTrack = catalog?.tracks?.[0] || null
  const allDiffIds = useMemo(() => (pythonTrack ? pythonTrack.difficulties.map(d => d.id) : []), [pythonTrack])
  const allSectionNames = useMemo(() => (pythonTrack ? pythonTrack.sections.map(s => s.name) : []), [pythonTrack])

  // Сколько вопросов подходит под выбранные темы и сложности
  const matchingCount = useMemo(() => {
    if (!pythonTrack) return 0
    const diffSet = new Set(selectedDiffs)
    const secSet = new Set(selectedSections)
    let total = 0
    for (const s of pythonTrack.sections) {
      if (!secSet.has(s.name)) continue
      for (const d of diffSet) {
        total += s.byDifficulty?.[d] || 0
      }
    }
    return total
  }, [pythonTrack, selectedDiffs, selectedSections])

  // Подсчёт вопросов внутри конкретной темы с учётом выбранных сложностей
  const sectionCountForSelectedDiffs = useCallback((sectionObj) => {
    if (!selectedDiffs.length) return 0
    return selectedDiffs.reduce((sum, d) => sum + (sectionObj.byDifficulty?.[d] || 0), 0)
  }, [selectedDiffs])

  // Пресеты выбора
  const selectAllEverything = () => {
    setSelectedDiffs(allDiffIds)
    setSelectedSections(allSectionNames)
  }
  const resetEverything = () => {
    setSelectedDiffs([])
    setSelectedSections([])
  }
  const selectAllSections = () => setSelectedSections(allSectionNames)
  const resetAllSections = () => setSelectedSections([])

  const setDiffPreset = (list) => setSelectedDiffs(list)
  const toggleDiff = (id) => {
    setSelectedDiffs(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }
  const toggleSection = (name) => {
    setSelectedSections(prev => (prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]))
  }

  const isPresetEqual = (list) => selectedDiffs.length === list.length && list.every(d => selectedDiffs.includes(d))

  // ── Управление записью голоса (без сохранения аудио!) ──────────────────────
  const stopVoiceRecording = useCallback(() => {
    recordingRef.current = false
    setIsRecording(false)
    setInterimText('')
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.onend = null; recognitionRef.current.stop() } catch { /* ignore */ }
      recognitionRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop() } catch { /* ignore */ }
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop())
      mediaStreamRef.current = null
    }
  }, [])

  useEffect(() => () => stopVoiceRecording(), [stopVoiceRecording])

  const appendTextToQuestion = useCallback((qId, chunk) => {
    const clean = String(chunk || '').trim()
    if (!clean) return
    setAnswers(prev => {
      const cur = prev[qId] || { text: '', skipped: false }
      const joined = cur.text ? `${cur.text.trimEnd()} ${clean}` : clean
      return { ...prev, [qId]: { text: joined, skipped: false } }
    })
  }, [])

  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setRemainingSec(prev => {
        if (prev <= 1) {
          stopVoiceRecording()
          setVoiceError('Достигнут лимит 5 минут на ответ — запись автоматически остановлена.')
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }, [stopVoiceRecording])

  const startVoiceRecording = async () => {
    if (!session) return
    const q = session.questions[currentIdx]
    if (!q) return
    if (remainingSec <= 0) {
      setVoiceError('Лимит 5 минут на этот вопрос исчерпан. Вы можете отредактировать текст или перейти дальше.')
      return
    }

    currentQIdRef.current = q.id
    setVoiceError('')
    setInterimText('')

    // Способ 1: встроенный Web Speech API (Chrome / Edge / Safari) — аудио не покидает браузер
    if (hasWebSpeech) {
      try {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition
        const rec = new SpeechRec()
        rec.lang = 'ru-RU'
        rec.continuous = true
        rec.interimResults = true

        rec.onresult = (event) => {
          let finalChunk = ''
          let interimChunk = ''
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i]
            if (res.isFinal) finalChunk += `${res[0].transcript} `
            else interimChunk += res[0].transcript
          }
          if (finalChunk.trim()) {
            appendTextToQuestion(currentQIdRef.current, finalChunk)
          }
          setInterimText(interimChunk)
        }

        rec.onerror = (e) => {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
            setVoiceError('Доступ к микрофону запрещён. Разрешите микрофон в настройках браузера.')
            stopVoiceRecording()
          } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
            setVoiceError(`Ошибка распознавания речи: ${e.error}`)
          }
        }

        rec.onend = () => {
          // Автоперезапуск при длинных паузах, пока пользователь не нажал «Стоп» и таймер > 0
          if (recordingRef.current) {
            try { rec.start() } catch { stopVoiceRecording() }
          }
        }

        recognitionRef.current = rec
        recordingRef.current = true
        setIsRecording(true)
        rec.start()
        startCountdown()
        return
      } catch {
        setVoiceError('Не удалось запустить голосовой ввод браузера.')
        stopVoiceRecording()
        return
      }
    }

    // Способ 2: резервный MediaRecorder + серверный Whisper (аудио в RAM, не сохраняется)
    if (catalog?.sttServerAvailable && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        mediaStreamRef.current = stream
        audioChunksRef.current = []
        const mr = new MediaRecorder(stream)
        mr.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data)
        }
        mr.onstop = async () => {
          const blob = new Blob(audioChunksRef.current, { type: mr.mimeType || 'audio/webm' })
          audioChunksRef.current = [] // сразу очищаем аудио из памяти
          if (blob.size < 200) return
          setIsTranscribing(true)
          try {
            const resp = await api.mockInterviewTranscribe(blob)
            if (resp?.text) appendTextToQuestion(currentQIdRef.current, resp.text)
          } catch (e) {
            setVoiceError(e.message || 'Не удалось расшифровать аудио')
          } finally {
            setIsTranscribing(false)
          }
        }
        mediaRecorderRef.current = mr
        recordingRef.current = true
        setIsRecording(true)
        mr.start()
        startCountdown()
        return
      } catch {
        setVoiceError('Не удалось получить доступ к микрофону.')
        stopVoiceRecording()
        return
      }
    }

    setVoiceError('Ваш браузер не поддерживает Web Speech API. Откройте страницу в Chrome, Edge или Safari (или введите текст ответа ниже).')
  }

  // ── Старт собеседования ────────────────────────────────────────────────────
  const handleStart = async () => {
    setError('')
    try {
      const data = await api.mockInterviewStart({
        track: 'python',
        sections: selectedSections,
        difficulties: selectedDiffs,
        count: Math.min(questionCount, matchingCount),
      })
      const initAnswers = {}
      for (const q of data.questions) {
        initAnswers[q.id] = { text: '', skipped: false }
      }
      setSession(data)
      setAnswers(initAnswers)
      setCurrentIdx(0)
      setRemainingSec(MAX_ANSWER_SECONDS)
      setSessionStartedAt(Date.now())
      setVoiceError('')
      setResult(null)
      setEvalJob(null)
      setPhase('session')
    } catch (e) {
      setError(e.message || 'Не удалось начать собеседование')
    }
  }

  const goToQuestion = (nextIndex) => {
    stopVoiceRecording()
    setVoiceError('')
    setRemainingSec(MAX_ANSWER_SECONDS)
    setCurrentIdx(nextIndex)
  }

  const handleSkipCurrent = () => {
    if (!session) return
    stopVoiceRecording()
    const q = session.questions[currentIdx]
    setAnswers(prev => ({ ...prev, [q.id]: { text: '', skipped: true } }))
    if (currentIdx + 1 < session.questions.length) {
      goToQuestion(currentIdx + 1)
    } else {
      handleSubmitAll({ ...answers, [q.id]: { text: '', skipped: true } })
    }
  }

  // ── Отправка текстовых ответов на проверку локальной LLM ───────────────────
  const handleSubmitAll = async (answersOverride = null) => {
    if (!session) return
    stopVoiceRecording()
    setError('')
    const map = answersOverride || answers
    const durationSec = Math.max(1, Math.round((Date.now() - sessionStartedAt) / 1000))

    const payload = {
      track: session.track,
      selectedSections: session.selectedSections,
      selectedDifficulties: session.selectedDifficulties,
      durationSec,
      answers: session.questions.map(q => {
        const entry = map[q.id] || { text: '', skipped: true }
        const trimmed = String(entry.text || '').trim()
        return {
          questionId: q.id,
          answerText: entry.skipped ? '' : trimmed,
          skipped: Boolean(entry.skipped) || !trimmed,
        }
      }),
    }

    try {
      setPhase('evaluating')
      const job = await api.mockInterviewSubmit(payload)
      setEvalJob({ ...job, completed: 0 })
    } catch (e) {
      setError(e.message || 'Не удалось отправить ответы на проверку')
      setPhase('session')
    }
  }

  // Поллинг статуса задачи в изолированном воркере
  useEffect(() => {
    if (phase !== 'evaluating' || !evalJob?.jobId) return
    let alive = true
    const poll = async () => {
      try {
        const st = await api.mockInterviewJob(evalJob.jobId)
        if (!alive) return
        setEvalJob(st)
        if (st.status === 'done' && st.result) {
          setResult(st.result)
          setPhase('result')
          // Обновляем историю динамики (сами ответы в БД не сохранялись!)
          api.mockInterviewHistory().then(h => { if (alive) setHistory(h) }).catch(() => {})
        } else if (st.status === 'failed') {
          setError(st.error || 'Модель не смогла оценить ответы. Попробуйте отправить снова.')
          setPhase('session')
        }
      } catch (e) {
        if (!alive) return
        setError(e.message || 'Потеряна связь с сервисом оценки')
        setPhase('session')
      }
    }
    const id = setInterval(poll, 1800)
    poll()
    return () => { alive = false; clearInterval(id) }
  }, [phase, evalJob?.jobId])

  const currentQuestion = session?.questions?.[currentIdx] || null
  const currentAnswer = currentQuestion ? (answers[currentQuestion.id] || { text: '', skipped: false }) : null

  return (
    <section className="mi-page">
      {/* Шапка раздела */}
      <header className="mi-hero">
        <div>
          <div className="mi-hero-kicker">Мок Собеседования · Голос → Текст → Qwen2.5-7B</div>
          <h1 className="mi-hero-title">Мок Собеседования</h1>
          <p className="mi-hero-sub">
            Выбирай темы и сложность, отвечай голосом (до 5 минут на вопрос), а изолированная локальная модель
            оценит каждый ответ от 0 до 3 баллов. Аудио и тексты ответов не сохраняются — в истории остаётся только твоя динамика.
          </p>
        </div>
        {catalog && (
          <div className="mi-worker-pill" title="Изолированный воркер оценки LLM">
            <span className={`mi-worker-dot ${catalog.workerStatus?.online ? 'is-online' : 'is-offline'}`} />
            <span>
              {catalog.workerStatus?.online
                ? `Оценщик онлайн · ${catalog.workerStatus.model}`
                : 'Оценщик (mock-worker) не запущен'}
            </span>
          </div>
        )}
      </header>

      {error && <div className="mi-error">{error}</div>}

      {loading && (
        <div className="mi-card mi-eval-box">
          <div className="mi-spinner" />
          <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Загружаем банк вопросов и историю…</div>
        </div>
      )}

      {/* ═══ ЭКРАН 1: НАСТРОЙКА И ИСТОРИЯ ═══ */}
      {!loading && phase === 'setup' && pythonTrack && (
        <>
          <div className="mi-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={tab === 'config'}
              className={`mi-tab${tab === 'config' ? ' is-active' : ''}`}
              onClick={() => setTab('config')}
            >
              Настройка собеседования
            </button>
            <button
              role="tab"
              aria-selected={tab === 'history'}
              className={`mi-tab${tab === 'history' ? ' is-active' : ''}`}
              onClick={() => setTab('history')}
            >
              История и динамика {history?.summary?.totalSessions ? `(${history.summary.totalSessions})` : ''}
            </button>
          </div>

          {tab === 'config' && (
            <>
              {/* Выбор направления */}
              <div className="mi-card">
                <div className="mi-card-head">
                  <div>
                    <h2 className="mi-card-title">1. Направление собеседования</h2>
                    <p className="mi-card-sub">Сейчас доступно направление Python — 795 структурированных вопросов с эталонными ответами</p>
                  </div>
                  <div className="mi-btn-row">
                    <button type="button" className="mi-preset-btn" onClick={selectAllEverything}>Выбрать всё</button>
                    <button type="button" className="mi-preset-btn" onClick={resetEverything}>Сбросить всё</button>
                  </div>
                </div>
                <div className="mi-track-grid">
                  <div className="mi-track-card">
                    <div className="mi-track-top">
                      <span className="mi-track-name">{pythonTrack.title}</span>
                      <span className="mi-track-badge">{pythonTrack.totalQuestions} вопросов</span>
                    </div>
                    <div className="mi-track-desc">{pythonTrack.subtitle}</div>
                  </div>
                </div>
              </div>

              {/* Выбор сложности + быстрые пресеты */}
              <div className="mi-card">
                <div className="mi-card-head">
                  <div>
                    <h2 className="mi-card-title">2. Уровни сложности</h2>
                    <p className="mi-card-sub">По умолчанию выбраны все уровни — можно переключить пресетом в один клик</p>
                  </div>
                  <div className="mi-btn-row">
                    <button
                      type="button"
                      className={`mi-preset-btn${isPresetEqual(['Базовый']) ? ' is-active' : ''}`}
                      onClick={() => setDiffPreset(['Базовый'])}
                    >
                      Все лёгкие
                    </button>
                    <button
                      type="button"
                      className={`mi-preset-btn${isPresetEqual(['Базовый', 'Средний']) ? ' is-active' : ''}`}
                      onClick={() => setDiffPreset(['Базовый', 'Средний'])}
                    >
                      Лёгкие и средние
                    </button>
                    <button
                      type="button"
                      className={`mi-preset-btn${isPresetEqual(allDiffIds) ? ' is-active' : ''}`}
                      onClick={() => setDiffPreset(allDiffIds)}
                    >
                      Все сложности
                    </button>
                  </div>
                </div>
                <div className="mi-diff-grid">
                  {pythonTrack.difficulties.map(d => {
                    const selected = selectedDiffs.includes(d.id)
                    return (
                      <button
                        key={d.id}
                        type="button"
                        className={`mi-diff-btn${selected ? ' is-selected' : ''}`}
                        onClick={() => toggleDiff(d.id)}
                      >
                        <span>{d.label}</span>
                        <span className="mi-diff-count">{d.count} вопр.</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Выбор тем Python */}
              <div className="mi-card">
                <div className="mi-card-head">
                  <div>
                    <h2 className="mi-card-title">3. Темы Python ({selectedSections.length} из {pythonTrack.sections.length})</h2>
                    <p className="mi-card-sub">Отметь нужные разделы или оставь все для полноценного собеседования</p>
                  </div>
                  <div className="mi-btn-row">
                    <button type="button" className="mi-preset-btn" onClick={selectAllSections}>Выбрать все темы</button>
                    <button type="button" className="mi-preset-btn" onClick={resetAllSections}>Сбросить все темы</button>
                  </div>
                </div>
                <div className="mi-sections-grid">
                  {pythonTrack.sections.map(s => {
                    const selected = selectedSections.includes(s.name)
                    const cnt = sectionCountForSelectedDiffs(s)
                    return (
                      <button
                        key={s.name}
                        type="button"
                        className={`mi-section-chip${selected ? ' is-selected' : ''}`}
                        onClick={() => toggleSection(s.name)}
                      >
                        <span>{s.name}</span>
                        <span className="mi-section-cnt">{cnt}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Количество вопросов и кнопка старта */}
              <div className="mi-card">
                <div className="mi-launch-bar">
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                      Сколько вопросов в собеседовании?
                    </div>
                    <div className="mi-count-pills">
                      {QUESTION_COUNTS.map(n => (
                        <button
                          key={n}
                          type="button"
                          className={`mi-count-pill${questionCount === n ? ' is-active' : ''}`}
                          onClick={() => setQuestionCount(n)}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      В пуле по фильтрам: <strong style={{ color: 'var(--accent-lime)' }}>{matchingCount}</strong> вопр.
                    </div>
                    <button
                      type="button"
                      className="mi-primary-btn"
                      disabled={matchingCount === 0}
                      onClick={handleStart}
                    >
                      Начать мок-собеседование
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'history' && (
            <>
              <div className="mi-result-kpis">
                <div className="mi-kpi">
                  <div className="mi-kpi-label">Пройдено собеседований</div>
                  <div className="mi-kpi-val">{history?.summary?.totalSessions || 0}</div>
                </div>
                <div className="mi-kpi">
                  <div className="mi-kpi-label">Последний результат</div>
                  <div className="mi-kpi-val">
                    {history?.summary?.lastPct !== null && history?.summary?.lastPct !== undefined
                      ? `${history.summary.lastPct}%`
                      : '—'}
                    {history?.summary?.deltaPct !== null && history?.summary?.deltaPct !== undefined && (
                      <span style={{
                        fontSize: 13, marginLeft: 8,
                        color: history.summary.deltaPct >= 0 ? '#4ade80' : '#f87171',
                      }}>
                        {history.summary.deltaPct >= 0 ? `+${history.summary.deltaPct}%` : `${history.summary.deltaPct}%`}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mi-kpi">
                  <div className="mi-kpi-label">Средний результат</div>
                  <div className="mi-kpi-val">{history?.summary?.totalSessions ? `${history.summary.avgPct}%` : '—'}</div>
                </div>
                <div className="mi-kpi">
                  <div className="mi-kpi-label">Лучший результат</div>
                  <div className="mi-kpi-val" style={{ color: 'var(--accent-lime)' }}>
                    {history?.summary?.totalSessions ? `${history.summary.bestPct}%` : '—'}
                  </div>
                </div>
              </div>

              {history?.trend?.length >= 2 && (
                <div className="mi-card">
                  <div className="mi-card-head">
                    <div>
                      <h2 className="mi-card-title">Динамика результатов</h2>
                      <p className="mi-card-sub">Процент набранных баллов по последним попыткам</p>
                    </div>
                  </div>
                  <TrendChart trend={history.trend} />
                </div>
              )}

              {history?.sectionStats?.length > 0 && (
                <div className="mi-card">
                  <h2 className="mi-card-title" style={{ marginBottom: 12 }}>Уверенность по темам (от слабых к сильным)</h2>
                  <div className="mi-sections-grid">
                    {history.sectionStats.map(s => (
                      <div key={s.section} className="mi-section-chip" style={{ cursor: 'default' }}>
                        <span>{s.section}</span>
                        <span className="mi-section-cnt" style={{ color: s.pct >= 70 ? '#4ade80' : s.pct >= 40 ? '#facc15' : '#f87171' }}>
                          {s.pct}% ({s.score}/{s.maxScore})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mi-card">
                <h2 className="mi-card-title" style={{ marginBottom: 12 }}>Журнал попыток</h2>
                {!history?.items?.length ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, margin: 0 }}>
                    История пока пуста. Пройдите первое мок-собеседование — здесь появятся баллы и динамика по темам.
                  </p>
                ) : (
                  history.items.map(it => (
                    <div key={it.id} className="mi-history-row">
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14, marginBottom: 4 }}>
                          Python · {it.questionCount} вопр. ({it.selectedDifficulties.join(', ')})
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>
                          {formatDate(it.createdAt)} · тем: {it.selectedSections.length} · пропущено: {it.skippedCount}
                          {it.durationSec ? ` · ${formatTimer(it.durationSec)}` : ''}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontFamily: 'var(--font-syne)', fontSize: 18, fontWeight: 800, color: 'var(--accent-lime)' }}>
                          {it.totalScore} / {it.maxScore} ({it.scorePct}%)
                        </div>
                        {it.modelName && (
                          <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{it.modelName}</div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* ═══ ЭКРАН 2: ПРОХОЖДЕНИЕ СОБЕСЕДОВАНИЯ ═══ */}
      {phase === 'session' && session && currentQuestion && (
        <div className="mi-card">
          <div className="mi-session-top">
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
              Вопрос {currentIdx + 1} из {session.questions.length}
            </div>
            <button
              type="button"
              className="mi-preset-btn"
              onClick={() => {
                stopVoiceRecording()
                setPhase('setup')
              }}
            >
              Выйти в настройки
            </button>
          </div>

          <div className="mi-progress-track">
            <div
              className="mi-progress-fill"
              style={{ width: `${((currentIdx + 1) / session.questions.length) * 100}%` }}
            />
          </div>

          <div className="mi-q-meta">
            <span className="mi-tag">{currentQuestion.section}</span>
            {currentQuestion.topic && <span className="mi-tag">{currentQuestion.topic}</span>}
            <span className={`mi-tag ${diffClass(currentQuestion.difficulty)}`}>{currentQuestion.difficulty}</span>
          </div>

          <h2 className="mi-question-text">{currentQuestion.question}</h2>

          {/* Панель голосовой записи с таймером 5:00 */}
          <div className="mi-voice-panel">
            <div className="mi-voice-controls">
              <button
                type="button"
                className={`mi-rec-btn${isRecording ? ' is-recording' : ''}`}
                disabled={isTranscribing}
                onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
              >
                {isRecording && <span className="mi-rec-pulse" />}
                {isTranscribing
                  ? 'Расшифровываем голос…'
                  : isRecording
                    ? 'Остановить запись'
                    : 'Ответить голосом'}
              </button>
              <button
                type="button"
                className="mi-preset-btn"
                disabled={isRecording || !currentAnswer?.text}
                onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion.id]: { text: '', skipped: false } }))}
              >
                Очистить ответ
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Лимит ответа:</span>
              <span className={`mi-timer${remainingSec <= 30 ? ' is-warn' : ''}`}>
                {formatTimer(remainingSec)}
              </span>
            </div>
          </div>

          {voiceError && <div className="mi-error">{voiceError}</div>}
          <div className="mi-interim">{interimText ? `Распознаём: ${interimText}` : ''}</div>

          <textarea
            className="mi-textarea"
            value={currentAnswer?.text || ''}
            onChange={(e) => {
              const val = e.target.value
              setAnswers(prev => ({ ...prev, [currentQuestion.id]: { text: val, skipped: false } }))
            }}
            placeholder="Нажмите «Ответить голосом» и проговорите ответ — речь автоматически превратится в текст (аудио не сохраняется). При необходимости текст можно подправить вручную."
          />

          <div className="mi-session-actions">
            <div className="mi-btn-row">
              <button
                type="button"
                className="mi-secondary-btn"
                disabled={currentIdx === 0}
                onClick={() => goToQuestion(currentIdx - 1)}
              >
                Назад
              </button>
              <button
                type="button"
                className="mi-secondary-btn"
                onClick={handleSkipCurrent}
              >
                Пропустить вопрос
              </button>
            </div>

            {currentIdx + 1 < session.questions.length ? (
              <button
                type="button"
                className="mi-primary-btn"
                onClick={() => goToQuestion(currentIdx + 1)}
              >
                Следующий вопрос
              </button>
            ) : (
              <button
                type="button"
                className="mi-primary-btn"
                onClick={() => handleSubmitAll()}
              >
                Завершить и отправить на проверку
              </button>
            )}
          </div>
        </div>
      )}

      {/* ═══ ЭКРАН 3: АСИНХРОННАЯ ОЦЕНКА В ИЗОЛИРОВАННОМ ВОРКЕРЕ ═══ */}
      {phase === 'evaluating' && (
        <div className="mi-card mi-eval-box">
          <div className="mi-spinner" />
          <h2 style={{ color: 'var(--text-primary)', fontSize: 18, margin: '0 0 8px' }}>
            {evalJob?.status === 'queued'
              ? `В очереди на проверку (позиция: ${evalJob.position || 1})`
              : `Локальная модель проверяет ответы: ${evalJob?.completed || 0} из ${evalJob?.total || session?.questions?.length || 0}`}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, maxWidth: 520, margin: '0 auto 16px', lineHeight: 1.6 }}>
            Проверка идёт в изолированном воркере на модели Qwen2.5-7B-Instruct. После выставления оценок
            тексты ваших ответов сразу удаляются из оперативной памяти.
          </p>
          <div className="mi-progress-track" style={{ maxWidth: 420, margin: '0 auto' }}>
            <div
              className="mi-progress-fill"
              style={{
                width: evalJob?.total ? `${Math.round(((evalJob.completed || 0) / evalJob.total) * 100)}%` : '10%',
              }}
            />
          </div>
        </div>
      )}

      {/* ═══ ЭКРАН 4: ВЕРДИКТ И РАЗБОР ═══ */}
      {phase === 'result' && result && (
        <>
          <div className="mi-result-kpis">
            <div className="mi-kpi">
              <div className="mi-kpi-label">Итоговый балл</div>
              <div className="mi-kpi-val" style={{ color: 'var(--accent-lime)' }}>
                {result.totalScore} / {result.maxScore}
              </div>
            </div>
            <div className="mi-kpi">
              <div className="mi-kpi-label">Результат</div>
              <div className="mi-kpi-val">{result.scorePct}%</div>
            </div>
            <div className="mi-kpi">
              <div className="mi-kpi-label">Отвечено / Пропущено</div>
              <div className="mi-kpi-val">{result.answeredCount} / {result.skippedCount}</div>
            </div>
            <div className="mi-kpi">
              <div className="mi-kpi-label">Модель-оценщик</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                {result.modelName}
              </div>
            </div>
          </div>

          <div className="mi-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Итоговый результат сохранён в историю динамики. Тексты ответов не сохранялись.
            </div>
            <div className="mi-btn-row">
              <button type="button" className="mi-secondary-btn" onClick={() => { setTab('history'); setPhase('setup') }}>
                Смотреть историю
              </button>
              <button type="button" className="mi-primary-btn" onClick={() => { setTab('config'); setPhase('setup') }}>
                Новое собеседование
              </button>
            </div>
          </div>

          {result.items.map((item, idx) => (
            <div key={item.questionId} className="mi-verdict-item">
              <div className="mi-verdict-head">
                <div>
                  <div className="mi-q-meta" style={{ marginBottom: 6 }}>
                    <span className="mi-tag">#{idx + 1}</span>
                    <span className="mi-tag">{item.section}</span>
                    <span className={`mi-tag ${diffClass(item.difficulty)}`}>{item.difficulty}</span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {item.question}
                  </div>
                </div>
                <span className={`mi-score-pill s${item.score}`}>
                  {item.skipped ? 'Пропущен · 0 / 3' : `${item.score} / 3`}
                </span>
              </div>

              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--text-primary)' }}>Вердикт:</strong> {item.verdict}
              </div>
              {item.missing && (
                <div style={{ fontSize: 13, color: '#fbbf24', marginTop: 6, lineHeight: 1.55 }}>
                  <strong>Что доработать:</strong> {item.missing}
                </div>
              )}

              <details className="mi-ref-details">
                <summary>Показать эталонный ответ</summary>
                <div className="mi-ref-body">
                  <div>{item.referenceAnswer}</div>
                  {item.referenceExample && (
                    <div style={{ marginTop: 8, color: 'var(--text-tertiary)' }}>
                      <strong>Пример:</strong> {item.referenceExample}
                    </div>
                  )}
                </div>
              </details>
            </div>
          ))}
        </>
      )}
    </section>
  )
}
