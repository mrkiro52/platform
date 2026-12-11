import { Fragment, useEffect, useState } from 'react'
import { ARENA_CHAPTERS, TOTAL_ARENA_LEVELS } from './chapters'
import { ArenaCodeBlock } from './ArenaCodeEditor'

// Форматирование **жирного** текста и `кода` в теории и заданиях
export function ArenaInlineText({ text }) {
  if (!text) return null
  const lines = String(text).split('\n')
  return lines.map((line, li) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    return (
      <Fragment key={li}>
        {li > 0 && <br />}
        {parts.map((part, pi) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={pi}>{part.slice(2, -2)}</strong>
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return <code key={pi} className="pa-inline-code">{part.slice(1, -1)}</code>
          }
          return part
        })}
      </Fragment>
    )
  })
}

// HTML/CSS-иллюстрации, визуализирующие суть каждого уровня («с помощью вёрстки»)
export function LevelVisual({ visual }) {
  if (!visual) return null
  const { kind, caption } = visual

  return (
    <div className="pa-vis-card" aria-label="Визуальная схема уровня">
      <div className="pa-vis-kicker">
        <span className="pa-vis-dot" />
        Визуальная схема
      </div>

      {kind === 'boxes' && (
        <div className="pa-vis-boxes">
          {(visual.items || []).map((it, i) => (
            <div key={i} className="pa-vis-box">
              <div className="pa-vis-box-head">
                <span className="pa-vis-box-name">{it.name}</span>
                {it.type && <span className="pa-vis-box-type">{it.type}</span>}
              </div>
              <div className="pa-vis-box-val">{it.value}</div>
            </div>
          ))}
        </div>
      )}

      {kind === 'types' && (
        <div className="pa-vis-types">
          {(visual.items || []).map((it, i) => (
            <div key={i} className="pa-vis-type">
              <div className="pa-vis-type-top">
                <code className="pa-vis-type-tag">{it.tag}</code>
                <span className="pa-vis-type-sample">{it.sample}</span>
              </div>
              <div className="pa-vis-type-desc">{it.desc}</div>
            </div>
          ))}
        </div>
      )}

      {kind === 'compare' && (
        <div className="pa-vis-compare">
          <div className="pa-vis-col is-left">
            <div className="pa-vis-col-title">{visual.leftTitle}</div>
            {(visual.leftItems || []).map((line, i) => (
              <code key={i} className="pa-vis-code-line">{line}</code>
            ))}
          </div>
          <div className="pa-vis-col is-right">
            <div className="pa-vis-col-title">{visual.rightTitle}</div>
            {(visual.rightItems || []).map((line, i) => (
              <code key={i} className="pa-vis-code-line">{line}</code>
            ))}
          </div>
        </div>
      )}

      {kind === 'machine' && (
        <div className="pa-vis-machine">
          <div className="pa-vis-node is-in">
            <span className="pa-vis-node-label">Вход</span>
            <code>{visual.input}</code>
          </div>
          <div className="pa-vis-arrow" aria-hidden="true">/</div>
          <div className="pa-vis-node is-fn">
            <span className="pa-vis-node-label">Python</span>
            <code>{visual.fn}</code>
          </div>
          <div className="pa-vis-arrow" aria-hidden="true">/</div>
          <div className="pa-vis-node is-out">
            <span className="pa-vis-node-label">Результат</span>
            <code>{visual.output}</code>
          </div>
        </div>
      )}

      {kind === 'pipeline' && (
        <div className="pa-vis-pipeline">
          {(visual.steps || []).map((step, i, arr) => (
            <Fragment key={i}>
              <div className={`pa-vis-step${i === arr.length - 1 ? ' is-final' : ''}`}>
                <code>{step}</code>
              </div>
              {i < arr.length - 1 && <span className="pa-vis-pipe-arrow" aria-hidden="true">/</span>}
            </Fragment>
          ))}
        </div>
      )}

      {kind === 'flow' && (
        <div className="pa-vis-flow">
          {(visual.branches || []).map((b, i) => (
            <div key={i} className="pa-vis-branch">
              <code className="pa-vis-branch-cond">{b.cond}</code>
              <span className="pa-vis-branch-arrow" aria-hidden="true">:</span>
              <code className="pa-vis-branch-res">{b.res}</code>
            </div>
          ))}
        </div>
      )}

      {kind === 'tape' && (
        <div className="pa-vis-tape-wrap">
          <div className="pa-vis-tape">
            {(visual.cells || []).map((cell, i) => (
              <div key={i} className="pa-vis-cell">
                <span className="pa-vis-cell-idx">{visual.indices?.[i]}</span>
                <code className="pa-vis-cell-val">{cell}</code>
                {visual.negIndices && <span className="pa-vis-cell-neg">{visual.negIndices[i]}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {caption && <div className="pa-vis-caption">{caption}</div>}
    </div>
  )
}

// Экран перед главой: пошаговый переход + теоретическая сводка перед практикой + карта 10 глав
export function ChapterJourneyScene({
  targetChapter,
  prevChapter,
  completedMap,
  onEnterChapter,
  onBackToMenu,
}) {
  const totalDone = Object.keys(completedMap || {}).length
  const totalPct = TOTAL_ARENA_LEVELS ? Math.round((totalDone / TOTAL_ARENA_LEVELS) * 100) : 0
  const summary = targetChapter.summary
  // Пошаговый показ на экране входа в главу: шаг 1 (брифинг + сводка) или шаг 2 (карта глав)
  const [mapOpen, setMapOpen] = useState(false)

  useEffect(() => {
    setMapOpen(false)
  }, [targetChapter.id])

  return (
    <div className="pa-journey pa-anim-enter">
      <div className="pa-journey-top">
        <button type="button" className="pa-ghost-btn" onClick={onBackToMenu}>
          В меню Арены
        </button>
        <div className="pa-journey-overall">
          <span>Общий прогресс Арены: <b>{totalDone} / {TOTAL_ARENA_LEVELS}</b> ({totalPct}%)</span>
          <div className="pa-bar"><span style={{ width: `${totalPct}%` }} /></div>
        </div>
      </div>

      {/* Шаг 1: Иллюстрация перехода героя к новой главе */}
      <div className="pa-travel-banner pa-stagger-1">
        <div className="pa-travel-glow" />
        <div className="pa-travel-scene">
          {prevChapter ? (
            <>
              <div className="pa-travel-waypoint is-done">
                <span className="pa-travel-code">ГЛ. {String(prevChapter.id).padStart(2, '0')}</span>
                <small>Глава {prevChapter.id} пройдена</small>
                <b>{prevChapter.title}</b>
              </div>
              <div className="pa-travel-path" aria-hidden="true">
                <span className="pa-travel-line" />
                <span className="pa-travel-runner" />
              </div>
            </>
          ) : null}
          <div className="pa-travel-waypoint is-current">
            <span className="pa-travel-badge">{targetChapter.zone}</span>
            <span className="pa-travel-code is-big">ГЛАВА {String(targetChapter.id).padStart(2, '0')}</span>
            <small>Текущий рубеж · Глава {targetChapter.id} из {ARENA_CHAPTERS.length}</small>
            <h2>{targetChapter.title}</h2>
            <p>{targetChapter.story}</p>
            <div className="pa-travel-meta">
              <span className="pa-chip">{targetChapter.levels.length} уровней в главе</span>
              <span className="pa-chip">+{targetChapter.levels.reduce((s, l) => s + l.xp, 0)} XP за главу</span>
            </div>
            <div className="pa-travel-actions">
              <button type="button" className="pa-primary-btn pa-enter-btn" onClick={onEnterChapter}>
                Начать практику Главы {targetChapter.id}
              </button>
              <button
                type="button"
                className="pa-secondary-btn"
                onClick={() => setMapOpen(v => !v)}
              >
                {mapOpen ? 'Скрыть карту глав' : 'Карта всех 10 глав'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Шаг 2: Плавное раскрытие карты 10 глав ПЕРЕД теоретической сводкой */}
      <div className={`pa-collapse pa-journey-map-collapse${mapOpen ? ' is-open' : ''}`} aria-hidden={!mapOpen}>
        <div className="pa-collapse-inner">
          <div className="pa-map-section">
            <div className="pa-map-head">
              <h3>Карта всех 10 глав Python Arena</h3>
              <div className="pa-map-legend">
                <span><i className="is-done" /> Пройдена</span>
                <span><i className="is-current" /> Сейчас здесь</span>
                <span><i className="is-locked" /> Предстоит</span>
              </div>
            </div>

            <div className="pa-map-grid">
              {ARENA_CHAPTERS.map((ch) => {
                const doneInCh = ch.levels.filter(l => completedMap[l.id]).length
                const isDone = doneInCh === ch.levels.length
                const isCurrent = ch.id === targetChapter.id
                const statusCls = isCurrent ? 'is-current' : isDone ? 'is-done' : doneInCh > 0 ? 'is-started' : 'is-upcoming'
                return (
                  <div key={ch.id} className={`pa-map-node ${statusCls}`}>
                    <div className="pa-map-node-top">
                      <span className="pa-map-num">Глава {String(ch.id).padStart(2, '0')}</span>
                      <span className="pa-map-status">
                        {isDone ? 'Пройдена' : isCurrent ? 'Текущая' : 'Впереди'}
                      </span>
                    </div>
                    <div className="pa-map-title">
                      <b>{ch.title}</b>
                    </div>
                    <div className="pa-map-sub">{ch.subtitle}</div>
                    <div className="pa-map-prog">
                      <div className="pa-bar is-sm">
                        <span style={{ width: `${(doneInCh / ch.levels.length) * 100}%` }} />
                      </div>
                      <small>{doneInCh} / {ch.levels.length}</small>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Шаг 3: Теоретическая сводка перед началом главы */}
      {summary && (
        <div className="pa-summary-card pa-stagger-2">
          <div className="pa-summary-head">
            <span className="pa-tag">Теория перед стартом</span>
            <h3>{summary.heading}</h3>
            <p className="pa-summary-lead">
              <ArenaInlineText text={summary.lead} />
            </p>
          </div>

          <div className="pa-summary-grid">
            {summary.points.map((pt, i) => (
              <div
                key={i}
                className="pa-summary-point"
                style={{ '--stagger-delay': `${140 + i * 70}ms` }}
              >
                <div className="pa-summary-num">0{i + 1}</div>
                <h4>{pt.title}</h4>
                <p><ArenaInlineText text={pt.text} /></p>
              </div>
            ))}
          </div>

          <ArenaCodeBlock code={summary.exampleCode} label={summary.exampleTitle} />

          <div className="pa-summary-foot">
            <span>Изучи сводку и переходи к первому уровню — синтаксис уже под рукой.</span>
            <button type="button" className="pa-primary-btn" onClick={onEnterChapter}>
              Перейти к уровням Главы {targetChapter.id}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Дофаминовая плашка победы на уровне с конфетти-вспышкой на чистом CSS
export function LevelVictoryBanner({ xp, isLastInChapter, isFinalLevel, onNext }) {
  return (
    <div className="pa-win-banner" role="status">
      <div className="pa-confetti" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => <span key={i} className={`pa-spark s${(i % 7) + 1}`} />)}
      </div>
      <div className="pa-win-top">
        <span className="pa-win-badge">WIN</span>
        <div className="pa-win-copy">
          <div className="pa-win-kicker">Победа зафиксирована · +{xp} XP</div>
          <h4>
            {isFinalLevel
              ? 'Финальный босс повержен! Вся Python Arena пройдена!'
              : isLastInChapter
                ? 'Глава полностью зачищена! Открыт переход в следующую зону.'
                : 'Уровень взят! Следующий рубеж разблокирован.'}
          </h4>
        </div>
      </div>
      <button type="button" className="pa-primary-btn pa-win-next" onClick={onNext}>
        {isFinalLevel
          ? 'Открыть победный финал'
          : isLastInChapter
            ? 'Перейти к следующей главе'
            : 'Следующий уровень'}
      </button>
    </div>
  )
}
