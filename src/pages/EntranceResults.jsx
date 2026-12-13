import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import EntranceFrame from '../components/EntranceFrame'
import { ENTRANCE_ANALYSIS_DATA } from '../data/winter/entranceResults'

const { sections, questions, blocks, chaptersMap, students } = ENTRANCE_ANALYSIS_DATA

function resolveStudentForUser(user) {
  const login = String(user?.nickname || user?.name || '').trim().toLowerCase()
  if (login && students[login]) return students[login]
  if (user?.role === 'admin') return students['wdowitschenko.mischa'] || null
  return null
}

function statusLabel(status) {
  if (status === 'must') return 'Пройти обязательно'
  if (status === 'review') return 'Повторить / точечно'
  if (status === 'skip') return 'Можно пропустить'
  return 'Отложить (продвинутый)'
}

export default function EntranceResults({ user }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  const st = resolveStudentForUser(user)

  if (!st) {
    return (
      <EntranceFrame>
        <section className="wc-card entrance-card">
          <span className="wc-kicker">Результаты входного тестирования</span>
          <h2 className="wc-detail-title">Твой персональный разбор пока готовится</h2>
          <p className="wc-muted">
            Ментор проверяет ответы и формирует индивидуальный план обучения. Как только разбор будет готов,
            он появится на этой странице.
          </p>
          <Link className="wc-more" to="/entrance">Вернуться к тестированию</Link>
        </section>
      </EntranceFrame>
    )
  }

  const p = st.profile

  return (
    <EntranceFrame>
      <div className="er-detail">
        {/* Шапка отчёта ученика */}
        <section className="wc-card is-highlight">
          <div className="wc-card-head" style={{ marginBottom: 8 }}>
            <div>
              <span className="wc-kicker">
                {p
                  ? `НАПРАВЛЕНИЕ: ${p.direction.toUpperCase()} · УРОВЕНЬ: ${st.level.toUpperCase()}`
                  : `Текущий уровень · ${st.level}`}
              </span>
              <h2 className="wc-section-title" style={{ fontSize: 22 }}>
                {p ? `${p.realName}, ${p.age} · ${st.name}` : st.name}
              </h2>
              {p?.role && (
                <p style={{ color: 'var(--w-soft)', fontSize: 13, marginTop: 4 }}>{p.role}</p>
              )}
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{st.summary}</p>
          <div className="er-kpis">
            <div className="er-kpi">
              <b>{st.totalAvg.toFixed(2)} / 7</b>
              <small>Итог ({st.totalPct}%)</small>
            </div>
            <div className="er-kpi">
              <b style={{ color: 'var(--hw-approved)' }}>{st.dist.strong} / 77</b>
              <small>Уверенно (5–7)</small>
            </div>
            <div className="er-kpi">
              <b style={{ color: 'var(--hw-submitted)' }}>{st.dist.mid} / 77</b>
              <small>Частично (3–4)</small>
            </div>
            <div className="er-kpi">
              <b style={{ color: '#FF8A8A' }}>{st.dist.zero} / 77</b>
              <small>Без ответа / 0</small>
            </div>
          </div>
        </section>

        {/* Точка А / Точка Б / Выводы / Стратегия */}
        {p ? (
          <>
            <div className="wc-grid-2">
              <section className="wc-card" style={{ borderColor: 'var(--w-line)' }}>
                <span className="wc-kicker">Зафиксировано по твоей анкете</span>
                <h3 className="wc-card-title" style={{ marginBottom: 10, color: 'var(--w-text)' }}>Твоя точка А · старт</h3>
                <ul className="er-bullets">
                  {p.pointA.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </section>
              <section className="wc-card" style={{ borderColor: 'rgba(63,185,80,0.38)' }}>
                <span className="wc-kicker" style={{ color: 'var(--hw-approved)' }}>Твой целевой ориентир</span>
                <h3 className="wc-card-title" style={{ marginBottom: 10, color: 'var(--hw-approved)' }}>Твоя точка Б · цель</h3>
                <ul className="er-bullets">
                  {p.pointB.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </section>
            </div>

            <section className="er-accent-box">
              <span className="wc-kicker" style={{ marginBottom: 8 }}>Выводы по твоим точкам А/Б и тестированию</span>
              <ul className="er-bullets" style={{ margin: 0 }}>
                {p.diagnosis.map((x, i) => <li key={i} style={{ color: '#EEF6FC' }}>{x}</li>)}
              </ul>
            </section>

            <section className="wc-card is-highlight">
              <div className="wc-card-head" style={{ marginBottom: 8 }}>
                <div>
                  <span className="wc-kicker">Твоя стратегия 1-го месяца</span>
                  <h3 className="wc-card-title">Твой план работы на декабрь (3–4 недели)</h3>
                </div>
                <span className="wc-badge is-ice">{p.direction}</span>
              </div>
              <p style={{ fontSize: 13.5, color: 'var(--w-soft)', marginBottom: 12 }}>{p.planPace}</p>
              <div className="er-roadmap-steps">
                {p.planItems.map((it, i) => (
                  <div key={i} className="er-roadmap-step">
                    <div className="er-roadmap-step-head">
                      <span className="er-roadmap-step-title" style={{ color: 'var(--w-text)' }}>{it.tag}</span>
                    </div>
                    <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{it.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section className="er-accent-box">
            <span className="wc-kicker" style={{ marginBottom: 4 }}>На чём сделать акцент</span>
            {st.accent}
          </section>
        )}

        {/* Уровень по 9 разделам + Ответы Q1–Q77 */}
        <div className="wc-grid-2">
          <section className="wc-card">
            <h3 className="wc-card-title" style={{ marginBottom: 12 }}>Твой уровень по 9 разделам теста</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {sections.map(sec => {
                const val = st.secAvgs[sec.key]
                const pct = Math.round((val / 7) * 100)
                const barColor = val >= 5
                  ? 'var(--hw-approved)'
                  : val >= 3
                    ? 'var(--w)'
                    : val >= 1
                      ? 'var(--hw-rework)'
                      : 'rgba(255,95,95,0.45)'
                return (
                  <div key={sec.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                        {sec.name}{' '}
                        <small style={{ color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                          Q{sec.range[0]}–{sec.range[1]}
                        </small>
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--w-text)', fontWeight: 700 }}>
                        {val.toFixed(1)}/7
                      </span>
                    </div>
                    <div className="wc-bar is-thin">
                      <span style={{ width: `${pct}%`, background: barColor }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="wc-card">
            <div className="wc-card-head" style={{ marginBottom: 10 }}>
              <h3 className="wc-card-title">Твои ответы на вопросы (Q1–Q77)</h3>
              <span className="wc-badge is-ice">{st.answered}/77 &gt; 0</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 10 }}>
              Наведи на ячейку, чтобы увидеть вопрос и оценку 0–7
            </p>
            <div className="er-q-groups">
              {sections.map(sec => {
                const cells = []
                for (let q = sec.range[0]; q <= sec.range[1]; q++) {
                  const v = st.scores[q - 1]
                  const qObj = questions[q - 1]
                  cells.push(
                    <span
                      key={q}
                      className={`er-q-cell s${v}`}
                      title={`Q${q} (${sec.name}): ${v}/7 — ${qObj.text}`}
                    >
                      {v}
                    </span>
                  )
                }
                return (
                  <div key={sec.key} className="er-q-group">
                    <span className="er-q-group-label">
                      <span>{sec.short}</span>
                      <em>{st.secAvgs[sec.key].toFixed(1)}</em>
                    </span>
                    <div className="er-q-cells">{cells}</div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Сильные стороны и пробелы */}
        <div className="wc-grid-2">
          <section className="wc-card">
            <h3 className="wc-card-title" style={{ marginBottom: 10, color: 'var(--hw-approved)' }}>
              Какие темы знаешь (сильные стороны)
            </h3>
            <ul className="er-bullets">
              {st.strengths.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </section>
          <section className="wc-card">
            <h3 className="wc-card-title" style={{ marginBottom: 10, color: 'var(--hw-rework)' }}>
              Над чем поработать (пробелы и ошибки)
            </h3>
            <ul className="er-bullets is-gaps">
              {st.gaps.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </section>
        </div>

        {/* Порядок прохождения уроков 1-го месяца */}
        <section className="wc-card">
          <div className="wc-card-head">
            <div>
              <span className="wc-kicker">Твой план на декабрь</span>
              <h3 className="wc-card-title">Что учить и в каком порядке (уроки 01–73)</h3>
            </div>
          </div>
          <div className="er-roadmap-steps">
            {st.steps.map((step, i) => {
              const mustTitles = step.must.slice(0, 8).map(n => `${String(n).padStart(2, '0')}. ${chaptersMap[n].title}`)
              const extraCount = Math.max(0, step.must.length - 8)
              return (
                <div key={i} className="er-roadmap-step">
                  <div className="er-roadmap-step-head">
                    <span className="er-roadmap-step-title">{step.title}</span>
                    <span className="er-roadmap-step-tag">{step.step}</span>
                  </div>
                  <div className="er-roadmap-nums">
                    {step.must.length > 0 && <span>Пройти обязательно ({step.must.length}): <code className="c-must">{step.mustStr}</code></span>}
                    {step.review.length > 0 && <span>Повторить ({step.review.length}): <code className="c-rev">{step.reviewStr}</code></span>}
                    {step.skip.length > 0 && <span>Можно пропустить ({step.skip.length}): <code className="c-skip">{step.skipStr}</code></span>}
                    {step.later.length > 0 && <span>Отложить ({step.later.length}): <code className="c-later">{step.laterStr}</code></span>}
                  </div>
                  {mustTitles.length > 0 && (
                    <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 4 }}>
                      Ключевые уроки по порядку: {mustTitles.join(' · ')}{extraCount ? ` · и ещё ${extraCount}` : ''}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Визуальная карта всех 73 уроков */}
        <section className="wc-card">
          <div className="wc-card-head" style={{ flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="wc-kicker">Карта глав 01–73</span>
              <h3 className="wc-card-title">Статус каждого урока</h3>
            </div>
            <div className="er-legend">
              <span className="er-legend-item"><span className="er-legend-dot" style={{ background: 'var(--danger)' }} />Учить</span>
              <span className="er-legend-item"><span className="er-legend-dot" style={{ background: 'var(--hw-rework)' }} />Повторить</span>
              <span className="er-legend-item"><span className="er-legend-dot" style={{ background: 'var(--hw-approved)' }} />Пропустить</span>
              <span className="er-legend-item"><span className="er-legend-dot" style={{ background: 'var(--c-mentor)' }} />Отложить (ур. 3)</span>
            </div>
          </div>
          <div className="wc-grid-2">
            {blocks.map(b => {
              const items = st.chapterPlan.filter(item => item.block === b.key)
              const mustN = items.filter(x => x.status === 'must').length
              const revN = items.filter(x => x.status === 'review').length
              const skipN = items.filter(x => x.status === 'skip').length
              return (
                <div key={b.key} className="er-cluster-card">
                  <div className="er-cluster-head">
                    <span className="er-cluster-title">
                      {b.short}{' '}
                      <small style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', fontWeight: 500 }}>
                        ({b.rangeLabel})
                      </small>
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--text-tertiary)' }}>
                      учить: <b style={{ color: '#FF8A8A' }}>{mustN}</b> · повт: <b style={{ color: 'var(--hw-rework)' }}>{revN}</b> · проп: <b style={{ color: 'var(--hw-approved)' }}>{skipN}</b>
                    </span>
                  </div>
                  <div className="er-dots">
                    {items.map(it => {
                      const chObj = b.chapters.find(c => c.n === it.n)
                      return (
                        <span
                          key={it.n}
                          className={`er-dot is-${it.status}`}
                          title={`${String(it.n).padStart(2, '0')}. ${chObj?.title || ''} — ${statusLabel(it.status)} (балл: ${it.score}/7)`}
                        >
                          {String(it.n).padStart(2, '0')}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </EntranceFrame>
  )
}
