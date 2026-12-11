import { useEffect, useId, useRef, useState } from 'react'
import ArenaCodeEditor from './ArenaCodeEditor'
import { runPython, stopPython, warmUpPython, usePythonState } from '../lib/python/runner'
import { checkSolution } from '../lib/python/checker'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const RUN_HINT = isMac ? 'Cmd + Enter' : 'Ctrl + Enter'

// Левая половина арены: сверху Online IDE для Python, снизу консоль вывода и результатов проверки
export default function ArenaIde({
  level,
  code,
  onChangeCode,
  onResetCode,
  onLevelPassed,
}) {
  const owner = useId()
  const { running } = usePythonState()
  const [stdinOpen, setStdinOpen] = useState(true)
  const [stdin, setStdin] = useState(level.defaultStdin || '')
  const [consoleChunks, setConsoleChunks] = useState([])
  const [status, setStatus] = useState(null) // { kind: 'ok'|'error'|'running'|'win', text }
  const [checkReport, setCheckReport] = useState(null)
  const [checking, setChecking] = useState(false)
  const outRef = useRef(null)

  // При переходе на новый уровень сбрасываем консоль и подставляем дефолтный stdin уровня
  useEffect(() => {
    setConsoleChunks([])
    setStatus(null)
    setCheckReport(null)
    setStdin(level.defaultStdin || '')
    setStdinOpen(true)
  }, [level.id, level.defaultStdin])

  useEffect(() => {
    if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight
  }, [consoleChunks, status, checkReport])

  const handleRun = async () => {
    if (running || checking) return
    if (!code.trim()) {
      setConsoleChunks([])
      setCheckReport(null)
      setStatus({ kind: 'error', text: 'Напиши код в редакторе сверху, чтобы запустить его.' })
      return
    }
    setCheckReport(null)
    setConsoleChunks([])
    setStatus({ kind: 'running', text: 'Запускаем Python…' })

    const res = await runPython(code, {
      stdin,
      owner,
      onEvent: (ev) => {
        if (ev.type === 'stage' && ev.stage === 'loading') {
          setStatus({ kind: 'running', text: 'Инициализируем ядро Python (только при первом запуске)…' })
        } else if (ev.type === 'output') {
          setConsoleChunks(prev => {
            const next = [...prev]
            for (const ch of ev.chunks) {
              const last = next[next.length - 1]
              if (last && last.stream === ch.stream) {
                next[next.length - 1] = { ...last, text: last.text + ch.text }
              } else {
                next.push(ch)
              }
            }
            return next
          })
        }
      },
    })

    if (res.busy) {
      setStatus({ kind: 'error', text: 'Дождись завершения предыдущего запуска.' })
    } else if (res.ok) {
      const ms = Math.max(1, Math.round(res.ms || 1))
      setStatus({ kind: 'ok', text: `Код выполнен за ${ms} мс · нажми «Проверить решение», чтобы засчитать уровень` })
    } else if (res.stopped) {
      setStatus({ kind: 'error', text: res.error || 'Выполнение остановлено' })
    } else {
      setConsoleChunks(prev => [...prev, { stream: 'error', text: res.error || 'Ошибка выполнения' }])
      if (res.needsInput) setStdinOpen(true)
      setStatus({
        kind: 'error',
        text: res.needsInput
          ? 'Программе нужны входные данные для input() — заполни блок «Входные данные (stdin)».'
          : 'В коде есть ошибка — посмотри подсказку в выводе ниже.',
      })
    }
  }

  const handleCheck = async () => {
    if (running || checking) return
    if (!code.trim()) {
      setStatus({ kind: 'error', text: 'Сначала напиши решение в редакторе.' })
      return
    }
    setChecking(true)
    setCheckReport(null)
    setConsoleChunks([])
    setStatus({ kind: 'running', text: 'Проверяем решение на боевых тестах Арены…' })

    const firstTest = level.tests?.[0]
    let sampleOut = ''
    if (firstTest) {
      const preview = await runPython(code, {
        stdin: firstTest.input ?? stdin ?? '',
        owner,
        onEvent: (ev) => {
          if (ev.type === 'output') {
            sampleOut += ev.chunks.map(c => c.text).join('')
          }
        },
      })
      if (sampleOut) {
        setConsoleChunks([{ stream: 'stdout', text: sampleOut }])
      } else if (!preview.ok && preview.error) {
        setConsoleChunks([{ stream: 'error', text: preview.error }])
      }
    }

    const report = await checkSolution(code, level.tests || [])
    setChecking(false)
    setCheckReport(report)

    if (report.fatal) {
      setStatus({ kind: 'error', text: report.fatal })
      return
    }
    if (report.passed === report.total) {
      setStatus({ kind: 'win', text: `Победа! Пройдено тестов: ${report.passed} из ${report.total}` })
      onLevelPassed(code)
    } else {
      setStatus({ kind: 'error', text: `Пройдено тестов: ${report.passed} из ${report.total}. Поправь код и попробуй снова!` })
    }
  }

  const busy = running || checking

  return (
    <div className="pa-left-pane">
      {/* СВЕРХУ СЛЕВА: Online IDE */}
      <div className="pa-ide-box">
        <div className="pa-ide-head">
          <div className="pa-ide-file">
            <span className="pa-ide-dots" aria-hidden="true"><i /><i /><i /></span>
            <code>arena_solution.py</code>
          </div>
          <div className="pa-ide-head-actions">
            <button
              type="button"
              className={`pa-mini-btn${stdinOpen ? ' is-on' : ''}`}
              onClick={() => setStdinOpen(v => !v)}
            >
              stdin
            </button>
            <button
              type="button"
              className="pa-mini-btn"
              disabled={busy}
              onClick={onResetCode}
              title="Вернуть стартовый шаблон уровня"
            >
              Сбросить
            </button>
          </div>
        </div>

        <div className="pa-ide-editor">
          <ArenaCodeEditor
            value={code}
            onChange={onChangeCode}
            onRun={handleRun}
            onFocus={warmUpPython}
            minLines={11}
            placeholder="# Напиши свой код на Python здесь..."
            ariaLabel="Редактор Python Arena"
          />
        </div>

        <div className={`pa-collapse${stdinOpen ? ' is-open' : ''}`} aria-hidden={!stdinOpen}>
          <div className="pa-collapse-inner">
            <div className="pa-stdin-box">
              <label htmlFor="pa-stdin-area">
                Входные данные для <code>input()</code> при обычном запуске (каждое значение — с новой строки):
              </label>
              <textarea
                id="pa-stdin-area"
                value={stdin}
                onChange={e => setStdin(e.target.value)}
                rows={2}
                tabIndex={stdinOpen ? 0 : -1}
                placeholder="Введи тестовые строки для input()..."
              />
            </div>
          </div>
        </div>

        <div className="pa-ide-bar">
          <button
            type="button"
            className="pa-run-btn"
            disabled={busy}
            onClick={handleRun}
            title={`Запустить код (${RUN_HINT})`}
          >
            Запустить
          </button>

          {running && (
            <button
              type="button"
              className="pa-stop-btn"
              onClick={() => stopPython('stopped')}
            >
              Стоп
            </button>
          )}

          <button
            type="button"
            className="pa-check-btn"
            disabled={busy}
            onClick={handleCheck}
          >
            Проверить решение
          </button>

          <span className="pa-shortcut-hint">{RUN_HINT}</span>
        </div>
      </div>

      {/* СНИЗУ СЛЕВА: Консоль вывода после запуска программы */}
      <div className={`pa-console-box${status ? ` is-${status.kind}` : ''}`}>
        <div className="pa-console-head">
          <span className="pa-console-title">Вывод программы (Terminal)</span>
          {status && <span className={`pa-console-status is-${status.kind}`}>{status.text}</span>}
        </div>

        <div className="pa-console-body" ref={outRef}>
          {!consoleChunks.length && !checkReport && !status && (
            <div className="pa-console-placeholder">
              Нажми «Запустить», чтобы увидеть вывод print(), или «Проверить решение», чтобы пройти уровень.
            </div>
          )}

          {consoleChunks.length > 0 && (
            <pre className="pa-console-pre">
              {consoleChunks.map((ch, i) => (
                <span key={i} className={ch.stream === 'error' || ch.stream === 'stderr' ? 'is-err' : ''}>
                  {ch.text}
                </span>
              ))}
            </pre>
          )}

          {checkReport && !checkReport.fatal && checkReport.results?.some(r => !r.ok) && (
            <div className="pa-test-failures">
              {checkReport.results.filter(r => !r.ok).slice(0, 2).map((fail, i) => (
                <div key={i} className="pa-test-fail">
                  <div className="pa-test-fail-title">Не пройдено: {fail.label}</div>
                  {fail.input && (
                    <div className="pa-test-row">
                      <span>Ввод теста:</span>
                      <pre>{fail.input}</pre>
                    </div>
                  )}
                  {fail.expected !== undefined && (
                    <div className="pa-test-cols">
                      <div className="pa-test-row">
                        <span>Ожидалось:</span>
                        <pre>{fail.expected || '(пусто)'}</pre>
                      </div>
                      <div className="pa-test-row">
                        <span>Твой вывод:</span>
                        <pre>{fail.got || '(пусто)'}</pre>
                      </div>
                    </div>
                  )}
                  {fail.detail && fail.expected === undefined && (
                    <pre className="pa-test-detail">{fail.detail}</pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
