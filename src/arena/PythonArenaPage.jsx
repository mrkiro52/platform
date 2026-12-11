import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import {
  ARENA_CHAPTERS,
  ALL_ARENA_LEVELS,
  TOTAL_ARENA_LEVELS,
  TOTAL_ARENA_XP,
  arenaRankForCount,
  earnedXp,
  firstUnlockedPendingIndex,
  isCampParticipant,
  isLevelUnlocked,
} from './chapters'
import ArenaIde from './ArenaIde'
import { ArenaCodeBlock } from './ArenaCodeEditor'
import { ArenaInlineText, ChapterJourneyScene, LevelVictoryBanner, LevelVisual } from './ArenaVisuals'
import './arena.css'

const DRAFT_PREFIX = 'kiro_arena_draft_'

function draftKey(userId, levelId) {
  return `${DRAFT_PREFIX}${userId || 'guest'}_${levelId}`
}

function readDraft(userId, levelId) {
  try {
    return localStorage.getItem(draftKey(userId, levelId))
  } catch {
    return null
  }
}

function writeDraft(userId, levelId, text) {
  try {
    localStorage.setItem(draftKey(userId, levelId), text)
  } catch { /* ignore */ }
}

function clearUserDrafts(userId) {
  try {
    const prefix = `${DRAFT_PREFIX}${userId || 'guest'}_`
    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(prefix)) keys.push(k)
    }
    keys.forEach(k => localStorage.removeItem(k))
  } catch { /* ignore */ }
}

export default function PythonArenaPage({ user }) {
  const navigate = useNavigate()
  const campAllowed = isCampParticipant(user)

  // Экраны: 'welcome' | 'transition' | 'play' | 'victory'
  const [screen, setScreen] = useState('welcome')
  const [completed, setCompleted] = useState({})
  const [loading, setLoading] = useState(campAllowed)
  const [loadError, setLoadError] = useState('')

  // Текущий глобальный индекс уровня (0 .. TOTAL_ARENA_LEVELS - 1)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [code, setCode] = useState('')
  const [hintOpen, setHintOpen] = useState(false)
  const [answerOpen, setAnswerOpen] = useState(false)
  const [justWonId, setJustWonId] = useState(null)

  // Переход между главами
  const [transitionInfo, setTransitionInfo] = useState({ prevChapter: null, targetChapter: ARENA_CHAPTERS[0], nextIdx: 0 })

  // Модалка сброса прогресса («Я согласен»)
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [confirmInput, setConfirmInput] = useState('')
  const [resetting, setResetting] = useState(false)
  const [resetError, setResetError] = useState('')

  useEffect(() => {
    document.documentElement.classList.add('pa-no-y-scrollbar')
    document.body.classList.add('pa-no-y-scrollbar')
    return () => {
      document.documentElement.classList.remove('pa-no-y-scrollbar')
      document.body.classList.remove('pa-no-y-scrollbar')
    }
  }, [])

  useEffect(() => {
    if (!campAllowed) {
      setLoading(false)
      return
    }
    let alive = true
    setLoading(true)
    setLoadError('')
    api.arenaProgress()
      .then(data => {
        if (!alive) return
        setCompleted(data?.completed || {})
      })
      .catch(err => {
        if (!alive) return
        setLoadError(err.message || 'Не удалось загрузить прогресс Арены')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => { alive = false }
  }, [campAllowed, user?.id])

  const doneCount = useMemo(
    () => ALL_ARENA_LEVELS.filter(l => Boolean(completed[l.id])).length,
    [completed]
  )
  const chapterCompletion = useMemo(
    () => ARENA_CHAPTERS.map(ch => ({
      id: ch.id,
      title: ch.title,
      done: ch.levels.every(l => Boolean(completed[l.id])),
    })),
    [completed]
  )
  const doneChaptersCount = useMemo(
    () => chapterCompletion.filter(c => c.done).length,
    [chapterCompletion]
  )
  const allCompleted = doneCount >= TOTAL_ARENA_LEVELS
  const xp = useMemo(() => earnedXp(completed), [completed])
  const rank = useMemo(() => arenaRankForCount(doneCount), [doneCount])
  const overallPct = TOTAL_ARENA_LEVELS ? Math.round((doneCount / TOTAL_ARENA_LEVELS) * 100) : 0

  const openLevelAt = useCallback((idx, completedMap = completed) => {
    const safeIdx = Math.max(0, Math.min(TOTAL_ARENA_LEVELS - 1, idx))
    if (!isLevelUnlocked(safeIdx, completedMap)) return
    const lvl = ALL_ARENA_LEVELS[safeIdx]
    const savedDraft = readDraft(user?.id, lvl.id)
    const savedServer = completedMap[lvl.id]?.code
    setCurrentIdx(safeIdx)
    setCode(savedDraft ?? savedServer ?? lvl.starter ?? '')
    setHintOpen(false)
    setAnswerOpen(false)
    setJustWonId(null)
    setScreen('play')
    window.scrollTo(0, 0)
  }, [completed, user?.id])

  const openChapterTransition = useCallback((targetChapter, prevChapter, nextIdx) => {
    setTransitionInfo({ targetChapter, prevChapter, nextIdx })
    setScreen('transition')
    window.scrollTo(0, 0)
  }, [])

  // Начать с первого не пройденного уровня («Продолжить»)
  const handleContinue = () => {
    if (!campAllowed) return
    if (allCompleted) {
      setScreen('victory')
      return
    }
    const frontier = firstUnlockedPendingIndex(completed)
    const targetLvl = ALL_ARENA_LEVELS[frontier] || ALL_ARENA_LEVELS[0]
    const targetCh = ARENA_CHAPTERS[targetLvl.chapterIndex]
    if (targetLvl.levelIndex === 0) {
      const prevCh = targetLvl.chapterIndex > 0 ? ARENA_CHAPTERS[targetLvl.chapterIndex - 1] : null
      openChapterTransition(targetCh, prevCh, frontier)
    } else {
      openLevelAt(frontier)
    }
  }

  // Начать новую игру (если прогресса нет — сразу в 1 главу, иначе модалка «Я согласен»)
  const handleStartNewClick = () => {
    if (!campAllowed) return
    if (doneCount === 0) {
      clearUserDrafts(user?.id)
      openChapterTransition(ARENA_CHAPTERS[0], null, 0)
      return
    }
    setConfirmInput('')
    setResetError('')
    setResetModalOpen(true)
  }

  const handleConfirmReset = async (e) => {
    e.preventDefault()
    if (!campAllowed || confirmInput.trim() !== 'Я согласен' || resetting) return
    setResetting(true)
    setResetError('')
    try {
      await api.arenaReset('Я согласен')
      clearUserDrafts(user?.id)
      const empty = {}
      setCompleted(empty)
      setResetModalOpen(false)
      setConfirmInput('')
      openChapterTransition(ARENA_CHAPTERS[0], null, 0)
    } catch (err) {
      setResetError(err.message || 'Не удалось сбросить прогресс')
    } finally {
      setResetting(false)
    }
  }

  const handleCodeChange = (val) => {
    setCode(val)
    const lvl = ALL_ARENA_LEVELS[currentIdx]
    if (lvl) writeDraft(user?.id, lvl.id, val)
  }

  const handleResetLevelCode = () => {
    const lvl = ALL_ARENA_LEVELS[currentIdx]
    if (!lvl) return
    const starter = lvl.starter || ''
    setCode(starter)
    writeDraft(user?.id, lvl.id, starter)
  }

  const handleLevelPassed = async (winningCode) => {
    const lvl = ALL_ARENA_LEVELS[currentIdx]
    if (!lvl) return
    const nextCompleted = {
      ...completed,
      [lvl.id]: { code: winningCode, completedAt: new Date().toISOString() },
    }
    setCompleted(nextCompleted)
    setJustWonId(lvl.id)
    try {
      await api.arenaCompleteLevel(lvl.id, winningCode)
    } catch { /* локально уже отмечено, синхронизируется */ }
  }

  const handleAdvanceAfterWin = () => {
    const lvl = ALL_ARENA_LEVELS[currentIdx]
    if (!lvl) return
    const nextIdx = currentIdx + 1
    if (nextIdx >= TOTAL_ARENA_LEVELS) {
      setScreen('victory')
      window.scrollTo(0, 0)
      return
    }
    const nextLvl = ALL_ARENA_LEVELS[nextIdx]
    if (nextLvl.chapterId !== lvl.chapterId) {
      const prevCh = ARENA_CHAPTERS[lvl.chapterIndex]
      const targetCh = ARENA_CHAPTERS[nextLvl.chapterIndex]
      openChapterTransition(targetCh, prevCh, nextIdx)
    } else {
      openLevelAt(nextIdx)
    }
  }

  const currentLevel = ALL_ARENA_LEVELS[currentIdx] || ALL_ARENA_LEVELS[0]
  const currentChapter = ARENA_CHAPTERS[currentLevel.chapterIndex] || ARENA_CHAPTERS[0]
  const isCurrentSolved = Boolean(completed[currentLevel.id])
  const isLastInChapter = currentLevel.levelIndex === currentChapter.levels.length - 1
  const isFinalLevel = currentIdx === TOTAL_ARENA_LEVELS - 1

  return (
    <section className="page active pa-page">
      {/* ═══ ЭКРАН 1: ПОЛНОЭКРАННЫЙ ПРИВЕТСТВЕННЫЙ ЭКРАН (WELCOME) ═══ */}
      {screen === 'welcome' && (
        <div className="pa-welcome pa-anim-enter">
          <div className="pa-hero pa-hero--fullscreen">
            <div className="pa-hero-glow" />

            <div className="pa-hero-layout">
              <div className="pa-hero-main">
                <div className="pa-hero-top pa-stagger-1">
                  <div className="pa-hero-badges">
                    <span className="pa-tag">PYTHON ARENA · ОТ НУЛЯ ДО ПРОФИ</span>
                    <span className="pa-tag pa-tag--beta">BETA VERSION</span>
                  </div>
                </div>

                <div className="pa-hero-center pa-stagger-2">
                  <h1 className="pa-hero-title">Python Arena</h1>
                  <p className="pa-hero-lead">
                    Игровое прохождение Python с абсолютного нуля до продвинутых тем: 10 глав, {TOTAL_ARENA_LEVELS} боевых уровней,
                    встроенная Online IDE слева и живые визуальные схемы справа. Каждый уровень открывается только после победы на предыдущем.
                  </p>

                  <div className="pa-game-hud">
                    <div className="pa-hud-card is-levels">
                      <div className="pa-hud-card-head">
                        <span>Прогресс уровней</span>
                        <b>{doneCount} / {TOTAL_ARENA_LEVELS}</b>
                      </div>
                      <div className="pa-bar is-hud" aria-label={`Пройдено уровней ${doneCount} из ${TOTAL_ARENA_LEVELS}`}>
                        <span style={{ width: `${overallPct}%` }} />
                      </div>
                    </div>

                    <div className="pa-hud-card is-chapters">
                      <div className="pa-hud-card-head">
                        <span>Пройдено глав</span>
                        <b>{doneChaptersCount} / {ARENA_CHAPTERS.length}</b>
                      </div>
                      <div className="pa-chapter-orbs" aria-label={`Пройдено глав ${doneChaptersCount} из ${ARENA_CHAPTERS.length}`}>
                        {chapterCompletion.map(ch => (
                          <span
                            key={ch.id}
                            className={`pa-orb${ch.done ? ' is-done' : ''}`}
                            title={`Глава ${ch.id}: ${ch.title}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="pa-hud-card is-xp">
                      <span className="pa-hud-card-label">Накоплено опыта</span>
                      <b className="pa-hud-xp-val">{xp} XP</b>
                      <small className="pa-hud-card-sub">Боевой опыт Арены</small>
                    </div>

                    <div className="pa-hud-card is-pct">
                      <div
                        className="pa-pct-ring"
                        style={{ '--pct': `${overallPct}%` }}
                        aria-label={`Завершено ${overallPct}% из 100%`}
                      >
                        <div className="pa-pct-ring-inner">
                          <b>{overallPct}%</b>
                        </div>
                      </div>
                      <div className="pa-pct-meta">
                        <span className="pa-hud-card-label">Завершено</span>
                        <small className="pa-hud-card-sub">из 100% пути</small>
                      </div>
                    </div>
                  </div>
                </div>

                {loadError && <div className="pa-alert">{loadError}</div>}

                <div className="pa-hero-bottom pa-stagger-3">
                  {!campAllowed ? (
                    <div className="pa-lock-box" role="region" aria-label="Доступ ограничен">
                      <div className="pa-lock-body">
                        <b>Доступно только участникам и выпускникам KIRO Camp</b>
                        <p>
                          Начать или продолжить прохождение Python Arena могут только участники осеннего и зимнего потоков лагеря.
                        </p>
                      </div>
                      <div className="pa-welcome-actions">
                        <button type="button" className="pa-primary-btn" disabled>
                          Продолжить
                        </button>
                        <button type="button" className="pa-secondary-btn" disabled>
                          Начать новую игру
                        </button>
                      </div>
                    </div>
                  ) : loading ? (
                    <div className="pa-loading">Загружаем твой прогресс Арены…</div>
                  ) : (
                    <div className="pa-welcome-actions">
                      {doneCount > 0 && (
                        <button type="button" className="pa-primary-btn" onClick={handleContinue}>
                          {allCompleted ? 'Победный финал' : `Продолжить (Уровень ${Math.min(TOTAL_ARENA_LEVELS, firstUnlockedPendingIndex(completed) + 1)})`}
                        </button>
                      )}
                      <button
                        type="button"
                        className={doneCount > 0 ? 'pa-secondary-btn' : 'pa-primary-btn'}
                        onClick={handleStartNewClick}
                      >
                        {doneCount > 0 ? 'Начать новую игру (с нуля)' : 'Начать новую игру'}
                      </button>
                      {allCompleted && (
                        <button type="button" className="pa-secondary-btn" onClick={() => openLevelAt(0)}>
                          Пересмотреть уровни
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Значимый игровой блок ранга с рыцарем 1:1 */}
              <aside className="pa-rank-showcase pa-stagger-2" aria-label={`Ранг ${rank.tier} · ${rank.title}`}>
                <div className="pa-rank-frame">
                  <img src={rank.image} alt={`Рыцарь ранга ${rank.tier}: ${rank.title}`} className="pa-rank-img" />
                </div>
                <div className="pa-rank-info">
                  <span className="pa-rank-kicker">Текущий ранг</span>
                  <div className="pa-rank-title">Ранг {rank.tier} · {rank.title}</div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* ═══ ЭКРАН 2: ПЕРЕХОД МЕЖДУ ГЛАВАМИ И ТЕОРЕТИЧЕСКАЯ СВОДКА ═══ */}
      {screen === 'transition' && campAllowed && (
        <ChapterJourneyScene
          targetChapter={transitionInfo.targetChapter}
          prevChapter={transitionInfo.prevChapter}
          completedMap={completed}
          onEnterChapter={() => openLevelAt(transitionInfo.nextIdx)}
          onBackToMenu={() => setScreen('welcome')}
        />
      )}

      {/* ═══ ЭКРАН 3: ИГРОВАЯ АРЕНА (СЛЕВА IDE + ВЫВОД, СПРАВА ИЛЛЮСТРАЦИЯ + ЗАДАЧА) ═══ */}
      {screen === 'play' && campAllowed && (
        <div className="pa-arena pa-anim-enter">
          {/* Верхний игровой HUD */}
          <header className="pa-hud pa-stagger-1">
            <div className="pa-hud-left">
              <button type="button" className="pa-ghost-btn" onClick={() => setScreen('welcome')}>
                Меню
              </button>
              <button
                type="button"
                className="pa-ghost-btn"
                onClick={() => openChapterTransition(
                  currentChapter,
                  currentLevel.chapterIndex > 0 ? ARENA_CHAPTERS[currentLevel.chapterIndex - 1] : null,
                  currentIdx
                )}
              >
                Сводка и карта глав
              </button>
              <div className="pa-hud-title">
                <span className="pa-hud-kicker">
                  Глава {currentChapter.id} из {ARENA_CHAPTERS.length} · {currentChapter.title}
                </span>
                <b>Уровень {currentLevel.levelIndex + 1} из {currentChapter.levels.length}: {currentLevel.title}</b>
              </div>
            </div>

            <div className="pa-hud-right">
              <span className="pa-xp-badge">{xp} XP</span>
              <span className="pa-prog-pill">{doneCount} / {TOTAL_ARENA_LEVELS} уровней</span>
            </div>
          </header>

          {/* Ряды уровней текущей главы без горизонтального скроллбара */}
          <nav className="pa-level-track pa-stagger-2" aria-label="Уровни текущей главы">
            {currentChapter.levels.map((lvl, idx) => {
              const gIdx = ALL_ARENA_LEVELS.findIndex(x => x.id === lvl.id)
              const solved = Boolean(completed[lvl.id])
              const unlocked = isLevelUnlocked(gIdx, completed)
              const active = lvl.id === currentLevel.id
              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && openLevelAt(gIdx)}
                  className={`pa-lvl-step${active ? ' is-active' : ''}${solved ? ' is-solved' : ''}${!unlocked ? ' is-locked' : ''}`}
                  title={unlocked ? `${idx + 1}. ${lvl.title}` : 'Сначала пройди предыдущий уровень'}
                >
                  <span className="pa-lvl-num">
                    {idx + 1}
                  </span>
                  <span className="pa-lvl-name">{lvl.title}</span>
                  <span className="pa-lvl-state">
                    {solved ? 'OK' : unlocked ? 'Открыт' : 'Закрыт'}
                  </span>
                </button>
              )
            })}
          </nav>

          {/* Главная рабочая область: СЛЕВА IDE + Терминал, СПРАВА Визуал + Теория + Условие */}
          <div className="pa-split">
            <ArenaIde
              level={currentLevel}
              code={code}
              onChangeCode={handleCodeChange}
              onResetCode={handleResetLevelCode}
              onLevelPassed={handleLevelPassed}
            />

            <div className="pa-right-pane" key={currentLevel.id}>
              <div className={`pa-collapse${(justWonId === currentLevel.id || isCurrentSolved) ? ' is-open' : ''}`}>
                <div className="pa-collapse-inner">
                  {(justWonId === currentLevel.id || isCurrentSolved) && (
                    <LevelVictoryBanner
                      xp={currentLevel.xp}
                      isLastInChapter={isLastInChapter}
                      isFinalLevel={isFinalLevel}
                      onNext={handleAdvanceAfterWin}
                    />
                  )}
                </div>
              </div>

              <div className="pa-brief-card pa-anim-enter">
                <div className="pa-brief-top pa-stagger-1">
                  <span className="pa-tag">
                    Уровень {currentLevel.globalNumber} / {TOTAL_ARENA_LEVELS}
                  </span>
                  <span className="pa-xp-reward">Награда: +{currentLevel.xp} XP</span>
                </div>
                <h2 className="pa-brief-title pa-stagger-1">{currentLevel.title}</h2>

                {/* Шаг 1: Иллюстрация сути уровня */}
                <div className="pa-stagger-2">
                  <LevelVisual visual={currentLevel.visual} />
                </div>

                {/* Шаг 2: Объяснение с нуля + пример на других данных */}
                <div className="pa-theory-block pa-stagger-3">
                  <div className="pa-block-label">Как это устроено</div>
                  {(currentLevel.theory || []).map((p, i) => (
                    <p key={i} className="pa-theory-p">
                      <ArenaInlineText text={p} />
                    </p>
                  ))}
                  {currentLevel.example && (
                    <ArenaCodeBlock
                      code={currentLevel.example}
                      label="Пример работы (на других данных)"
                    />
                  )}
                </div>

                {/* Шаг 3: Боевая задача */}
                <div className="pa-mission-box pa-stagger-4">
                  <div className="pa-block-label is-accent">Твоя задача на этом уровне</div>
                  <p className="pa-mission-p">
                    <ArenaInlineText text={currentLevel.task} />
                  </p>
                </div>

                {/* Шаг 4: Ожидаемый результат */}
                <div className="pa-expected-box pa-stagger-5">
                  <div className="pa-expected-cols">
                    {currentLevel.defaultStdin && (
                      <div className="pa-expected-col">
                        <div className="pa-block-label">Пример входа (input)</div>
                        <pre className="pa-expected-pre">{currentLevel.defaultStdin}</pre>
                      </div>
                    )}
                    <div className="pa-expected-col">
                      <div className="pa-block-label">Как должен выглядеть результат</div>
                      <pre className="pa-expected-pre is-out">{currentLevel.expectedDisplay}</pre>
                    </div>
                  </div>
                </div>

                {/* Подсказка и ответ — два отдельных уровня помощи */}
                {(currentLevel.hint || currentLevel.answer) && (
                  <div className="pa-hint-wrap pa-stagger-5">
                    <div className="pa-hint-actions">
                      {currentLevel.hint && (
                        <button
                          type="button"
                          className={`pa-hint-toggle${hintOpen ? ' is-on' : ''}`}
                          onClick={() => setHintOpen(v => !v)}
                        >
                          {hintOpen ? 'Скрыть подсказку' : 'Подсказка'}
                        </button>
                      )}
                      {currentLevel.answer && (
                        <button
                          type="button"
                          className={`pa-hint-toggle${answerOpen ? ' is-on' : ''}`}
                          onClick={() => setAnswerOpen(v => !v)}
                        >
                          {answerOpen ? 'Скрыть ответ' : 'Показать ответ'}
                        </button>
                      )}
                    </div>

                    {currentLevel.hint && (
                      <div className={`pa-collapse${hintOpen ? ' is-open' : ''}`} aria-hidden={!hintOpen}>
                        <div className="pa-collapse-inner">
                          <div className="pa-hint-body">
                            <ArenaInlineText text={currentLevel.hint} />
                          </div>
                        </div>
                      </div>
                    )}

                    {currentLevel.answer && (
                      <div className={`pa-collapse${answerOpen ? ' is-open' : ''}`} aria-hidden={!answerOpen}>
                        <div className="pa-collapse-inner">
                          <div className="pa-answer-body">
                            <ArenaCodeBlock
                              code={currentLevel.answer}
                              label="Готовое решение"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ ЭКРАН 4: ФИНАЛЬНЫЙ ПОБЕДНЫЙ ЭКРАН ИГРЫ (VICTORY) ═══ */}
      {screen === 'victory' && campAllowed && (
        <div className="pa-final-victory pa-anim-enter">
          <div className="pa-final-card">
            <div className="pa-confetti is-big" aria-hidden="true">
              {Array.from({ length: 20 }, (_, i) => <span key={i} className={`pa-spark s${(i % 7) + 1}`} />)}
            </div>
            <div className="pa-final-knight">
              <img src="/arena/ranks/rankS.png" alt="Рыцарь ранга S: Грандмастер Python" />
            </div>
            <span className="pa-tag">PYTHON ARENA ПОЛНОСТЬЮ ПРОЙДЕНА</span>
            <h1>Поздравляем! Ты прошёл весь путь от нуля до профи</h1>
            <p>
              Все 10 глав и {TOTAL_ARENA_LEVELS} боевых уровней покорены: от первой переменной и циклов
              до ООП, генераторов, декораторов, коллекций и регулярных выражений!
            </p>

            <div className="pa-hero-stats">
              <div className="pa-stat">
                <span>Ранг игрока</span>
                <b>Грандмастер Python</b>
              </div>
              <div className="pa-stat">
                <span>Главы</span>
                <b>10 / 10</b>
              </div>
              <div className="pa-stat">
                <span>Уровни</span>
                <b>{TOTAL_ARENA_LEVELS} / {TOTAL_ARENA_LEVELS}</b>
              </div>
              <div className="pa-stat">
                <span>Всего опыта</span>
                <b>{TOTAL_ARENA_XP} XP</b>
              </div>
            </div>

            <div className="pa-final-actions">
              <button
                type="button"
                className="pa-primary-btn"
                onClick={() => navigate('/trainings/python')}
              >
                Перейти в Python-тренажёр
              </button>
              <button
                type="button"
                className="pa-secondary-btn"
                onClick={handleStartNewClick}
              >
                Начать с начала (пройти заново)
              </button>
              <button
                type="button"
                className="pa-ghost-btn"
                onClick={() => setScreen('welcome')}
              >
                На главный экран Арены
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ МОДАЛЬНОЕ ОКНО СБРОСА ПРОГРЕССА («Я согласен») ═══ */}
      {resetModalOpen && (
        <div className="pa-modal-backdrop" onClick={() => !resetting && setResetModalOpen(false)}>
          <div className="pa-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <div className="pa-modal-warn">Внимание: полный сброс прогресса</div>
            <h3>Начать новую игру с нуля?</h3>
            <p>
              Весь твой текущий прогресс ({doneCount} из {TOTAL_ARENA_LEVELS} уровней и {xp} XP) будет
              безвозвратно сброшен, и все главы кроме первой снова закроются.
            </p>
            <form onSubmit={handleConfirmReset}>
              <label className="pa-modal-label" htmlFor="pa-confirm-input">
                Чтобы подтвердить сброс, введи фразу <b>Я согласен</b>:
              </label>
              <input
                id="pa-confirm-input"
                type="text"
                className="pa-modal-input"
                value={confirmInput}
                onChange={e => setConfirmInput(e.target.value)}
                placeholder="Я согласен"
                autoComplete="off"
                autoFocus
              />
              {resetError && <div className="pa-alert">{resetError}</div>}
              <div className="pa-modal-actions">
                <button
                  type="button"
                  className="pa-ghost-btn"
                  disabled={resetting}
                  onClick={() => setResetModalOpen(false)}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="pa-danger-btn"
                  disabled={confirmInput.trim() !== 'Я согласен' || resetting}
                >
                  {resetting ? 'Сбрасываем…' : 'Сбросить и начать заново'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
