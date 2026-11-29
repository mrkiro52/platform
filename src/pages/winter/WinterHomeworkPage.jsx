import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { WINTER_CONTACT, winterDirectionOf, winterTasks } from '../../data/winter'
import { HW_LABEL, summarize, useWinterHomework } from '../../components/winter/useWinterHomework'
import { plural } from '../../components/winter/winterLocal'
import '../../winter.css'

const FILTERS = [
  { key: 'all', label: 'Все' },
  { key: 'todo', label: 'Не сдано' },
  { key: 'rework', label: 'Нужны правки' },
  { key: 'submitted', label: 'На проверке' },
  { key: 'approved', label: 'Принято' },
]

function taskStatusOf(task, byKey) {
  const row = byKey[task.key]
  if (!row) return 'todo'
  if (row.status === 'failed') return 'rework'
  return row.status
}

function taskCta(status, ch) {
  if (status === 'approved') return 'Посмотреть'
  if (status === 'submitted') return 'Открыть'
  if (status === 'rework') return 'Внести правки'
  return ch.task?.kind === 'auto' ? 'Пройти тест' : 'Выполнить'
}

export default function WinterHomeworkPage({ user }) {
  const isWinter = !!user?.isWinterCamp2027
  const direction = winterDirectionOf(user)
  const homework = useWinterHomework(isWinter)
  const [params, setParams] = useSearchParams()
  const raw = params.get('status') || 'all'
  const filter = FILTERS.some(f => f.key === raw) ? raw : 'all'

  const tasks = useMemo(() => winterTasks(direction?.key), [direction?.key])
  const required = useMemo(() => tasks.filter(t => t.required), [tasks])
  const sum = useMemo(() => summarize(required, homework.byKey), [required, homework.byKey])

  const counts = useMemo(() => {
    const c = { all: tasks.length, approved: 0, submitted: 0, rework: 0, todo: 0 }
    for (const t of tasks) c[taskStatusOf(t, homework.byKey)] += 1
    return c
  }, [tasks, homework.byKey])

  const visible = useMemo(() => {
    if (filter === 'all') return tasks
    return tasks.filter(t => taskStatusOf(t, homework.byKey) === filter)
  }, [tasks, homework.byKey, filter])

  if (!isWinter) {
    return (
      <section className="page active prg-page is-winter">
        <Link className="prg-back" to="/winter-camp">← Вернуться на главную</Link>
        <div className="prg-hero">
          <span className="prg-tag">Winter Camp</span>
          <h1 className="prg-title">Домашние задания</h1>
          <p className="prg-lead">Раздел доступен участникам зимнего лагеря.</p>
          <p className="prg-contact">
            Вопросы по доступу — в Telegram{' '}
            <a href={WINTER_CONTACT.url} target="_blank" rel="noopener noreferrer">{WINTER_CONTACT.text}</a>
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="page active prg-page is-winter wc-hw-page">
      <Link className="prg-back" to="/winter-camp">← Вернуться на главную</Link>

      <div className="prg-hero">
        <span className="prg-tag">{direction ? `Winter Camp · ${direction.name}` : 'Winter Camp'}</span>
        <h1 className="prg-title">Домашние задания</h1>
        <p className="prg-lead">
          {homework.loading
            ? 'Загружаем список заданий…'
            : `Принято ${sum.approved} из ${sum.total} обязательных ${plural(sum.total, 'задания', 'заданий', 'заданий')}. Нажми на статус ниже, чтобы отфильтровать задачи.`}
        </p>
      </div>

      {homework.error && <div className="pq-alert" role="alert">{homework.error}</div>}

      <div className="wc-hw-filters" role="group" aria-label="Фильтр по статусу">
        {FILTERS.map(f => (
          <button
            key={f.key}
            type="button"
            className={`wc-hw-filter is-${f.key}${filter === f.key ? ' is-active' : ''}`}
            onClick={() => setParams(f.key === 'all' ? {} : { status: f.key }, { replace: true })}
          >
            <span>{f.label}</span>
            <b>{counts[f.key]}</b>
          </button>
        ))}
      </div>

      {!homework.loading && visible.length === 0 ? (
        <div className="prg-empty">
          {filter === 'all'
            ? 'Заданий пока нет.'
            : 'В этом статусе пока нет заданий — выбери другой фильтр.'}
        </div>
      ) : (
        <div className="wc-hw-list">
          {visible.map(t => {
            const row = homework.byKey[t.key]
            const status = taskStatusOf(t, homework.byKey)
            const url = `/winter-camp/m/${t.module.key}/${t.chapter.ref}/task`
            return (
              <Link key={t.key} to={url} className={`wc-hw-item is-${status}`}>
                <div className="wc-hw-item-main">
                  <div className="wc-hw-item-meta">
                    <span className="wc-hw-item-mod">{t.module.short || t.module.name}</span>
                    {!t.required && <span className="wc-hw-item-opt">по желанию</span>}
                  </div>
                  <div className="wc-hw-item-title">{t.chapter.title}</div>
                  {status === 'rework' && row?.comment && (
                    <div className="wc-hw-item-comment">Правки: {row.comment}</div>
                  )}
                </div>
                <div className="wc-hw-item-side">
                  <span className={`wc-hw-badge is-${status}`}>
                    {status === 'todo' ? 'Не сдано' : (HW_LABEL[row?.status] || 'Нужны правки')}
                  </span>
                  <span className="wc-hw-go">{taskCta(status, t.chapter)}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
