'use strict'
// Зимний лагерь: проверка домашних заданий и прогресс студентов.
// Работа — ответы студента на вопросы и задачи одной главы: её можно принять,
// вернуть с правками, скопировать и скачать одним .md-файлом. Тесты с автопроверкой
// сюда не попадают — они засчитываются сами.

const WINTER_DIRS = { ml: 'ML', backend: 'Backend', security: 'ИБ' }

function wLogin(h) { return h.user.nickname || h.user.name || `#${h.user.id}` }

function wMarkdown(h) {
  const lines = [
    `# Зимний лагерь · ${h.moduleName} — ${h.title}`,
    '',
    `Студент: ${wLogin(h)}${h.user.name && h.user.name !== h.user.nickname ? ` (${h.user.name})` : ''}`,
    `Направление: ${h.directionName}`,
  ]
  if (h.submittedAt) lines.push(`Отправлено: ${stampLabel(h.submittedAt)}`)
  lines.push(`Статус: ${(HW_STATUS[h.status] || HW_STATUS.submitted).label}`, '')
  h.answers.forEach((a, i) => {
    const code = a.kind === 'code' || a.kind === 'sql'
    lines.push('---', '', `## ${i + 1}`, '', `**Задание:** ${a.question}`, '',
      a.answer ? (code ? '```' + (a.kind === 'sql' ? 'sql' : 'python') + '\n' + a.answer + '\n```' : `**Ответ:** ${a.answer}`) : '**Ответ:** — (без ответа)', '')
  })
  return lines.join('\n')
}

const WinterHomeworkPage = {
  list: [],
  filter: 'pending',
  dir: 'all',
  mod: 'all',

  async render(view, ctx) {
    view.innerHTML = WinterHomeworkPage.head() + skeleton({ rows: 8 })
    const list = await api('/api/winter/admin/homework')
    if (ctx.stale()) return
    WinterHomeworkPage.list = list
    const pending = list.filter(h => h.status === 'submitted').length
    const qf = ctx.query.get('filter')
    WinterHomeworkPage.filter = qf === 'all' || qf === 'pending' ? qf : (pending ? 'pending' : 'all')
    WinterHomeworkPage.dir = ctx.query.get('dir') || 'all'
    WinterHomeworkPage.mod = ctx.query.get('mod') || 'all'
    Badges.winterHomework = pending
    Shell.paintBadges()
    view.innerHTML = WinterHomeworkPage.head() + `
      <div class="toolbar">
        <span id="whw-filter"></span>
        <span id="whw-dirs"></span>
        <span class="spacer"></span>
        <span id="whw-mods"></span>
      </div>
      <div id="whw-table"></div>`
    WinterHomeworkPage.paint()
  },

  head() {
    const pending = WinterHomeworkPage.list.filter(h => h.status === 'submitted').length
    return pageHead({
      title: 'Проверка ДЗ · зимний лагерь',
      sub: WinterHomeworkPage.list.length
        ? (pending ? `Ждут проверки: ${fmt(pending)} ${plural(pending, 'работа', 'работы', 'работ')}` : 'Все работы проверены')
        : 'Работы студентов зимнего лагеря: задачи и ответы на вопросы по главам. Работу можно принять или вернуть с правками',
      actions: `<button class="btn-icon is-bordered" onclick="Router.reload()" title="Обновить" aria-label="Обновить">${icon('refresh-cw', 16)}</button>`,
    })
  },

  setFilter(filter) {
    WinterHomeworkPage.filter = filter
    Router.setQuery({ filter })
    WinterHomeworkPage.paint()
  },

  setDir(dir) {
    WinterHomeworkPage.dir = dir
    Router.setQuery({ dir: dir === 'all' ? null : dir })
    WinterHomeworkPage.paint()
  },

  setMod(mod) {
    WinterHomeworkPage.mod = mod
    Router.setQuery({ mod: mod === 'all' ? null : mod })
    WinterHomeworkPage.paint()
  },

  paint() {
    const all = WinterHomeworkPage.list
    const pending = all.filter(h => h.status === 'submitted').length
    $('#whw-filter').innerHTML = seg([
      ['pending', `Ждут проверки <span class="count">${fmt(pending)}</span>`],
      ['all', `Все работы <span class="count">${fmt(all.length)}</span>`],
    ], WinterHomeworkPage.filter, 'WinterHomeworkPage.setFilter')
    const dirs = [...new Set(all.map(h => h.direction).filter(Boolean))]
    $('#whw-dirs').innerHTML = dirs.length > 1
      ? seg([['all', 'Все направления'], ...dirs.map(k => [k, esc(WINTER_DIRS[k] || k)])], WinterHomeworkPage.dir, 'WinterHomeworkPage.setDir')
      : ''
    const mods = [...new Map(all.map(h => [h.module, h.moduleName])).entries()]
    $('#whw-mods').innerHTML = mods.length > 1 ? `
      <select class="dir-select whw-mod" aria-label="Блок программы" onchange="WinterHomeworkPage.setMod(this.value)">
        <option value="all">Все блоки</option>
        ${mods.map(([k, n]) => `<option value="${esc(k)}" ${WinterHomeworkPage.mod === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}
      </select>` : ''

    const rows = all.filter(h =>
      (WinterHomeworkPage.filter === 'all' || h.status === 'submitted') &&
      (WinterHomeworkPage.dir === 'all' || h.direction === WinterHomeworkPage.dir) &&
      (WinterHomeworkPage.mod === 'all' || h.module === WinterHomeworkPage.mod))
    const el = $('#whw-table')
    if (!all.length) { el.innerHTML = `<div class="card">${emptyState('inbox', 'Работ пока нет', 'Здесь появятся задачи и ответы студентов зимнего лагеря')}</div>`; return }
    if (!rows.length) { el.innerHTML = `<div class="card">${emptyState('circle-check', 'Всё проверено', 'Новых работ нет')}</div>`; return }
    el.innerHTML = `
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>Студент</th><th>Задание</th><th class="r">Ответов</th><th>Отправлено</th><th>Статус</th><th></th></tr></thead>
          <tbody>${rows.map(h => {
            const st = HW_STATUS[h.status] || HW_STATUS.submitted
            const login = wLogin(h)
            return `
              <tr class="is-link" onclick="Router.go('/winter/homework/${h.id}')">
                <td><div style="display:flex;align-items:center;gap:11px">
                  <span class="avatar is-winter">${esc(initials(login))}</span>
                  <div><div class="cell-main">${esc(login)}</div><div class="cell-sub">${esc(WINTER_DIRS[h.direction] || 'без направления')}</div></div>
                </div></td>
                <td><div class="cell-main">${esc(h.title)}</div><div class="cell-sub">${esc(h.moduleName)}</div></td>
                <td class="r num">${h.answeredCount} из ${fmt(h.answersCount)}</td>
                <td class="nowrap">${h.submittedAt ? stampLabel(h.submittedAt) : '—'}</td>
                <td><span class="badge ${st.badge}">${st.label}</span></td>
                <td class="actions"><div><a class="btn btn-tint btn-sm" href="${BASE}/winter/homework/${h.id}" onclick="event.stopPropagation()">Открыть${icon('arrow-right', 14)}</a></div></td>
              </tr>`
          }).join('')}</tbody>
        </table>
      </div>`
  },
}

const WinterHomeworkItemPage = {
  current: null,
  pendingIds: [],

  async render(view, ctx) {
    view.innerHTML = pageHead({ title: 'Работа', crumb: WinterHomeworkItemPage.crumb() }) + skeleton({ rows: 8 })
    const id = Number(ctx.params.id)
    const [h, list] = await Promise.all([
      api(`/api/winter/admin/homework/${id}`),
      Session.scope === 'mentor' ? Promise.resolve([]) : api('/api/winter/admin/homework').catch(() => []),
    ])
    if (ctx.stale()) return
    WinterHomeworkItemPage.current = h
    WinterHomeworkItemPage.pendingIds = Array.isArray(list)
      ? list.filter(item => item.status === 'submitted').map(item => item.id)
      : []
    WinterHomeworkItemPage.paint(view)
  },

  neighbors() {
    const h = WinterHomeworkItemPage.current
    const ids = WinterHomeworkItemPage.pendingIds
    if (!h || !ids.length) return { prevId: null, nextId: null }
    const idx = ids.indexOf(h.id)
    if (idx === -1) return { prevId: null, nextId: ids[0] }
    return {
      prevId: idx > 0 ? ids[idx - 1] : null,
      nextId: idx + 1 < ids.length ? ids[idx + 1] : null,
    }
  },

  goPending(dir) {
    const { prevId, nextId } = WinterHomeworkItemPage.neighbors()
    const targetId = dir < 0 ? prevId : nextId
    if (targetId) Router.go(`/winter/homework/${targetId}`)
  },

  // Ментору раздел проверки не виден — возвращаем его к студенту
  crumb(h = null) {
    if (Session.scope === 'mentor') return h ? { path: `/winter/students/${h.user.id}`, label: wLogin(h) } : { path: '/winter/students', label: 'Студенты' }
    return { path: '/winter/homework', label: 'Проверка ДЗ · зимний лагерь' }
  },

  paint(view = $('#view')) {
    const h = WinterHomeworkItemPage.current
    const st = HW_STATUS[h.status] || HW_STATUS.submitted
    const login = wLogin(h)
    const { prevId, nextId } = WinterHomeworkItemPage.neighbors()
    const showNav = Session.scope !== 'mentor'
    view.innerHTML = `
      ${pageHead({
        title: esc(login),
        sub: `${esc(h.moduleName)} · ${esc(h.title)} · ${esc(h.directionName)} · ${fmt(h.answers.length)} ${plural(h.answers.length, 'ответ', 'ответа', 'ответов')}${h.submittedAt ? ` · отправлено ${stampLabel(h.submittedAt)}` : ''}`,
        crumb: WinterHomeworkItemPage.crumb(h),
        actions: `
          ${showNav ? `
            <button class="btn btn-secondary" onclick="WinterHomeworkItemPage.goPending(-1)" ${prevId ? '' : 'disabled'} title="Предыдущее ДЗ на проверке">${icon('chevron-left', 16)}Назад</button>
            <button class="btn btn-secondary" onclick="WinterHomeworkItemPage.goPending(1)" ${nextId ? '' : 'disabled'} title="Следующее ДЗ на проверке">Вперёд${icon('chevron-right', 16)}</button>
          ` : ''}
          <button class="btn btn-secondary" onclick="WinterHomeworkItemPage.copy()">${icon('copy')}Скопировать</button>
          <button class="btn btn-secondary" onclick="WinterHomeworkItemPage.download()">${icon('arrow-down')}Скачать .md</button>`,
      })}
      <div class="card phw-review">
        <div class="phw-review-status">
          <span class="badge ${st.badge}">${st.label}</span>
          ${h.reviewedAt ? `<span class="muted">проверено ${stampLabel(h.reviewedAt)}${h.reviewer ? ` · ${esc(h.reviewer)}` : ''}</span>` : ''}
        </div>
        ${h.comment ? `<div class="hw-sub-comment"><b>Правки:</b> ${esc(h.comment)}</div>` : ''}
        ${h.status === 'approved' ? '' : `
          <div class="hw-sub-actions">
            <button class="btn btn-danger btn-sm" onclick="WinterHomeworkItemPage.openRework()">${icon('undo-2', 14)}Дать правки</button>
            <button class="btn btn-success btn-sm" onclick="WinterHomeworkItemPage.approve()">${icon('check', 14)}Принять</button>
          </div>
          <div class="hw-sub-rework" id="whw-rework" hidden>
            <textarea id="whw-rework-text" placeholder="Что нужно исправить — студент увидит этот текст"></textarea>
            <div class="hw-sub-actions">
              <button class="btn btn-secondary btn-sm" onclick="$('#whw-rework').hidden = true">Отмена</button>
              <button class="btn btn-primary btn-sm" onclick="WinterHomeworkItemPage.sendRework()">${icon('send', 14)}Отправить правки</button>
            </div>
          </div>`}
      </div>
      <ol class="phw-answers is-winter">
        ${h.answers.map((a, i) => `
          <li class="phw-answer">
            <div class="phw-q"><span class="phw-num">${i + 1}</span><span>${esc(a.question)}</span></div>
            ${a.answer
              ? (a.kind === 'code' || a.kind === 'sql' ? `<pre class="hw-sub-code whw-code">${esc(a.answer)}</pre>` : `<div class="phw-a">${esc(a.answer)}</div>`)
              : '<div class="phw-a is-empty">Без ответа</div>'}
          </li>`).join('')}
      </ol>`
  },

  copy() { copyText(wMarkdown(WinterHomeworkItemPage.current)) },

  download() {
    const h = WinterHomeworkItemPage.current
    const blob = new Blob([wMarkdown(h)], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${wLogin(h).replace(/[^\w.-]+/g, '_')}_winter_${h.key.replace(/[^\w.-]+/g, '_')}.md`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  },

  openRework() {
    $('#whw-rework').hidden = false
    $('#whw-rework-text').focus()
  },

  async approve() {
    const h = WinterHomeworkItemPage.current
    const ok = await confirmDialog({
      title: 'Принять работу?',
      text: `${esc(h.moduleName)} · ${esc(h.title)}. Студент получит уведомление, что задание проверено и принято.`,
      confirm: 'Принять',
    })
    if (!ok) return
    await WinterHomeworkItemPage.review({ status: 'approved' }, 'Работа принята')
  },

  async sendRework() {
    const comment = $('#whw-rework-text').value.trim()
    if (!comment) return toast('Напиши, что исправить', 'err')
    await WinterHomeworkItemPage.review({ status: 'rework', comment }, 'Правки отправлены')
  },

  async review(body, message) {
    try {
      WinterHomeworkItemPage.current = await api(`/api/winter/admin/homework/${WinterHomeworkItemPage.current.id}`, { method: 'PATCH', body })
      toast(message)
      WinterHomeworkItemPage.paint()
      Shell.refreshBadges()
    } catch (e) { toast(`Не получилось: ${e.message}`, 'err') }
  },
}

// ═══ Студенты зимнего лагеря ═══════════════════════════════════════════
// Главному админу и проверяющему видны все студенты, ментору — только его направления
// (сервер сам сужает выборку). Здесь же календарь личных созвонов: ментор назначает созвон
// студенту, и тот видит его в календаре лагеря.

const WINTER_DIR_NAMES = { ml: 'Машинное обучение', backend: 'Backend-разработка', security: 'Информационная безопасность' }
const WCAL_WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const WCAL_MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']

const WINTER_CALL_TYPES = {
  personal: { label: 'Индивидуальный созвон', short: '1:1', color: 'personal' },
  general: { label: 'Общая лекция', short: 'Лекция', color: 'general' },
  group_ml: { label: 'Групповой · ML', short: 'ML', color: 'group' },
  group_backend: { label: 'Групповой · Backend', short: 'Backend', color: 'group' },
  group_security: { label: 'Групповой · Кибербезопасность', short: 'ИБ', color: 'group' },
  math: { label: 'Занятие · Математика', short: 'Матем.', color: 'math' },
  english: { label: 'Занятие · Английский', short: 'Англ.', color: 'english' },
}

// Базовое расписание лагеря (из schedule.js), чтобы менторы и админы сразу видели все лекции и занятия в календаре
const WINTER_BASE_SCHEDULE = [
  { date: '2026-12-05', type: 'general', topic: 'Python: изучаем основы (для новичков)' },
  { date: '2026-12-06', type: 'general', topic: 'Python: вопросы с собеседований (для опытных)' },
  { date: '2026-12-12', type: 'general', topic: 'Полный гайд по алгоритмам' },
  { date: '2026-12-19', type: 'general', topic: 'Полный гайд по структурам данных' },
  { date: '2026-12-26', type: 'general', topic: 'Полный гайд по базам данных и SQL' },
  { date: '2027-01-09', type: 'general', topic: 'Системный дизайн для всех' },
  { date: '2027-01-16', type: 'general', topic: 'Кибербезопасность: основы для всех' },
  { date: '2027-01-23', type: 'general', topic: 'Инженерия и процессы: тестирование, CI/CD, Docker и логи' },
  { date: '2027-01-30', type: 'general', topic: 'Работаем на пару с ИИ: как не превратиться в вайбкодера' },
  { date: '2027-02-06', type: 'general', topic: 'Как составить резюме и разбор резюме студентов' },
  { date: '2027-02-13', type: 'general', topic: 'Как рассказать о себе и отвечать на вопросы' },
  { date: '2027-02-20', type: 'general', topic: 'Как оформить свои соцсети и аккаунты' },
  { date: '2027-02-27', type: 'general', topic: 'Как оформить пет-проекты' },
  { date: '2026-12-07', type: 'math', time: '20:00', topic: 'Математика 1 · Арифметика, проценты и алгебраические уравнения' },
  { date: '2026-12-14', type: 'math', time: '20:00', topic: 'Математика 2 · Математическая логика, функции и производные' },
  { date: '2026-12-21', type: 'math', time: '20:00', topic: 'Математика 3 · Линейная алгебра: векторы, матрицы и определители' },
  { date: '2026-12-28', type: 'math', time: '20:00', topic: 'Математика 4 · Основы теории вероятностей и формула Байеса' },
  { date: '2027-01-11', type: 'math', time: '20:00', topic: 'Математика 5 · Распределения, матожидание и дисперсия' },
  { date: '2027-01-18', type: 'math', time: '20:00', topic: 'Математика 6 · Описательная статистика и доверительные интервалы' },
  { date: '2027-01-25', type: 'math', time: '20:00', topic: 'Математика 7 · Проверка гипотез' },
  { date: '2027-02-01', type: 'math', time: '20:00', topic: 'Математика 8 · Повторение пройденного материала' },
  { date: '2027-01-13', type: 'group', topic: 'Созвон с ментором направления 1' },
  { date: '2027-01-20', type: 'group', topic: 'Созвон с ментором направления 2' },
  { date: '2027-01-27', type: 'group', topic: 'Созвон с ментором направления 3' },
  { date: '2027-02-02', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 1' },
  { date: '2027-02-04', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 2' },
  { date: '2027-02-09', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 3' },
  { date: '2027-02-11', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 4' },
  { date: '2027-02-16', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 5' },
  { date: '2027-02-18', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 6' },
  { date: '2027-02-23', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 7' },
  { date: '2027-02-25', type: 'leetcode', topic: 'Нарешиваем LeetCode · встреча 8' },
].map((e, i) => ({ ...e, id: `base-${i}`, builtin: true }))

function wStudentLogin(s) { return s.nickname || s.name || `#${s.id}` }

function wKpi(label, value, iconName, foot = '', lime = false) {
  return `
    <div class="kpi">
      <div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-icon${lime ? ' is-lime' : ''}">${icon(iconName, 16)}</span></div>
      <div class="kpi-value">${value}</div>
      <div class="kpi-foot">${foot}</div>
    </div>`
}

function wMonthGrid(year, month) {
  const first = new Date(Date.UTC(year, month, 1))
  const shift = (first.getUTCDay() + 6) % 7
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(Date.UTC(year, month, 1 - shift + i))
    return { iso: d.toISOString().slice(0, 10), m: d.getUTCMonth(), day: d.getUTCDate() }
  })
}

// Месячный календарь созвонов: перелистывание месяцев, базовые лекции и назначенные созвоны
const WinterCalls = {
  calls: [],
  view: null, // { y, m }
  onChange: null,

  card(calls, onChange) {
    WinterCalls.calls = calls
    WinterCalls.onChange = onChange
    const today = mskDay()
    if (!WinterCalls.view) {
      const ref = today < '2026-12-01' ? '2026-12-01' : today
      const d = dayDate(ref)
      WinterCalls.view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }
    }
    return `<section class="card wcal" id="wcal">${WinterCalls.inner()}</section>`
  },

  allEvents() {
    return [...WINTER_BASE_SCHEDULE, ...WinterCalls.calls].sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''))
  },

  inner() {
    const { y, m } = WinterCalls.view
    const today = mskDay()
    const cells = wMonthGrid(y, m)
    const all = WinterCalls.allEvents()
    const upcoming = WinterCalls.calls.filter(c => c.date >= today).length
    const monthTitle = `${WCAL_MONTHS[m]} ${y}`
    return `
      <div class="wcal-head">
        <div>
          <div class="card-title">Календарь созвонов</div>
          <div class="muted wcal-sub">${upcoming ? `Назначено впереди: ${fmt(upcoming)} ${plural(upcoming, 'созвон', 'созвона', 'созвонов')}` : 'Расписание лекций и созвонов лагеря'}</div>
        </div>
        <div class="wcal-nav">
          <button class="btn-icon is-bordered" onclick="WinterCalls.shift(-1)" aria-label="Предыдущий месяц">${icon('chevron-left', 17)}</button>
          <button class="btn btn-secondary btn-sm" onclick="WinterCalls.shift(0)">Сегодня</button>
          <button class="btn-icon is-bordered" onclick="WinterCalls.shift(1)" aria-label="Следующий месяц">${icon('chevron-right', 17)}</button>
          <span class="wcal-range">${monthTitle}</span>
          <button class="btn btn-primary btn-sm" onclick="WinterCalls.open()">${icon('plus', 14)}Добавить созвон</button>
        </div>
      </div>
      <div class="wcal-grid is-month">
        ${WCAL_WD.map(w => `<div class="wcal-wd">${w}</div>`).join('')}
        ${cells.map(cell => {
          const day = cell.iso
          const list = all.filter(c => c.date === day)
          const out = cell.m !== m
          return `
            <div class="wcal-day${out ? ' is-out' : ''}${day === today ? ' is-today' : ''}${day < today ? ' is-past' : ''}">
              <div class="wcal-day-head"><b>${cell.day}</b></div>
              ${list.map(c => {
                const meta = WINTER_CALL_TYPES[c.type] || (c.type === 'leetcode' ? { short: 'LeetCode', color: 'leetcode' } : { short: 'Ментор', color: 'group' })
                const who = c.user ? wStudentLogin(c.user) : meta.short
                const clickArg = c.builtin ? `'${c.id}'` : c.id
                return `
                  <button class="wcal-call is-${meta.color}${c.builtin ? ' is-builtin' : ''}" onclick="WinterCalls.show(${clickArg})" title="${esc(c.topic || meta.label)}">
                    <span class="wcal-time">${c.time ? esc(c.time) : 'чат'}${c.duration ? ` · ${fmt(c.duration)}м` : ''}</span>
                    <span class="wcal-who">${esc(who)}</span>
                    ${c.topic ? `<span class="wcal-topic">${esc(c.topic)}</span>` : ''}
                  </button>`
              }).join('')}
            </div>`
        }).join('')}
      </div>`
  },

  shift(dir) {
    if (!dir) {
      const today = mskDay()
      const d = dayDate(today < '2026-12-01' ? '2026-12-01' : today)
      WinterCalls.view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }
    } else {
      const next = new Date(Date.UTC(WinterCalls.view.y, WinterCalls.view.m + dir, 1))
      WinterCalls.view = { y: next.getUTCFullYear(), m: next.getUTCMonth() }
    }
    const el = $('#wcal')
    if (el) el.innerHTML = WinterCalls.inner()
  },

  show(id) {
    const c = WinterCalls.allEvents().find(x => x.id === id)
    if (!c) return
    const meta = WINTER_CALL_TYPES[c.type] || { label: c.type === 'leetcode' ? 'Нарешиваем LeetCode' : 'Созвон с ментором направления' }
    const mine = !c.builtin && (Session.scope !== 'mentor' || c.mentor === Session.username)
    Modal.open(`
      ${modalHead(esc(meta.label), `${esc(dayLabel(c.date, { weekday: true }))} · ${c.time ? `${esc(c.time)} МСК` : 'время уточняется'}${c.duration ? ` · ${fmt(c.duration)} мин` : ''}`)}
      <div class="modal-text">
        ${c.user ? `<p><b>Студент:</b> <a href="${BASE}/winter/students/${c.user.id}" onclick="Modal.close()">${esc(wStudentLogin(c.user))}</a></p>` : ''}
        ${c.mentor ? `<p><b>Добавил:</b> ${esc(c.mentor)}</p>` : ''}
        ${c.topic ? `<p><b>Название / тема:</b> ${esc(c.topic)}</p>` : ''}
        ${c.link ? `<p><b>Ссылка:</b> <a href="${esc(c.link)}" target="_blank" rel="noopener noreferrer">${esc(c.link)}</a></p>` : ''}
        ${c.builtin ? '<p class="muted">Базовое событие из расписания зимнего лагеря.</p>' : ''}
      </div>
      <div class="modal-actions">
        ${mine ? `<button class="btn btn-danger" onclick="WinterCalls.cancel(${c.id})">${icon('x', 14)}Отменить созвон</button>` : ''}
        <button class="btn btn-secondary" onclick="Modal.close()">Закрыть</button>
      </div>`)
  },

  async cancel(id) {
    Modal.close()
    const ok = await confirmDialog({ title: 'Отменить созвон?', text: 'Созвон будет удалён из календаря.', confirm: 'Отменить созвон', cancel: 'Не отменять', danger: true })
    if (!ok) return
    try {
      await api(`/api/winter/admin/calls/${id}`, { method: 'DELETE' })
      toast('Созвон отменён')
      WinterCalls.onChange && WinterCalls.onChange()
    } catch (e) { toast(`Не получилось: ${e.message}`, 'err') }
  },

  onTypeChange() {
    const type = $('#wcall-type')?.value || 'personal'
    const isPersonal = type === 'personal'
    const userField = $('#wcall-user-field')
    const userSel = $('#wcall-user')
    const topicInput = $('#wcall-topic')
    const topicHint = $('#wcall-topic-hint')
    if (userField) userField.hidden = !isPersonal
    if (userSel) userSel.required = isPersonal
    if (topicInput) topicInput.required = !isPersonal
    if (topicHint) topicHint.textContent = isPersonal ? '— по желанию' : '— обязательно'
  },

  // students — кого можно выбрать; studentId — выбран заранее (со страницы студента)
  async open(studentId = null, students = null) {
    let list = students || WinterStudentsPage.list
    if (!list || !list.length) {
      try { list = await api('/api/winter/admin/students') } catch (e) { return toast(`Не получилось: ${e.message}`, 'err') }
    }
    const today = mskDay()
    const allowedTypes = Session.scope === 'mentor'
      ? Object.entries(WINTER_CALL_TYPES).filter(([k]) => !k.startsWith('group_') || k === `group_${Session.direction}`)
      : Object.entries(WINTER_CALL_TYPES)
    Modal.open(`
      ${modalHead('Добавить созвон', 'Созвон появится в календаре админки и у студентов в календаре лагеря')}
      <form id="wcall-form" autocomplete="off">
        <div class="field">
          <label for="wcall-type">Тип созвона</label>
          <select id="wcall-type" onchange="WinterCalls.onTypeChange()">
            ${allowedTypes.map(([k, v]) => `<option value="${k}" ${k === 'personal' ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field" id="wcall-user-field">
          <label for="wcall-user">Студент</label>
          <select id="wcall-user" required>
            ${studentId ? '' : '<option value="">Выбери студента</option>'}
            ${list.map(s => `<option value="${s.id}" ${s.id === studentId ? 'selected' : ''}>${esc(wStudentLogin(s))}${s.name && s.name !== s.nickname ? ` · ${esc(s.name)}` : ''}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="wcall-topic">Название <span class="muted" id="wcall-topic-hint">— по желанию</span></label>
          <input id="wcall-topic" maxlength="300" placeholder="Например: разбор домашки или лекция по Docker"/>
        </div>
        <div class="form-row">
          <div class="field"><label for="wcall-date">Дата</label><input id="wcall-date" type="date" min="${today}" value="${addDays(today, 1)}" required/></div>
          <div class="field"><label for="wcall-time">Время, МСК</label><input id="wcall-time" type="time" value="19:00" step="300" required/></div>
        </div>
        <div class="field">
          <label for="wcall-dur">Длительность</label>
          <select id="wcall-dur">${[15, 30, 45, 60, 90, 120].map(m => `<option value="${m}" ${m === 30 ? 'selected' : ''}>${m} минут</option>`).join('')}</select>
        </div>
        <div class="field"><label for="wcall-link">Ссылка на созвон <span class="muted">— по желанию</span></label><input id="wcall-link" type="url" maxlength="500" placeholder="https://telemost.yandex.ru/..."/></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Отмена</button>
          <button type="submit" class="btn btn-primary" id="wcall-save">${icon('check', 14)}Добавить</button>
        </div>
      </form>`)
    WinterCalls.onTypeChange()
    $('#wcall-form').addEventListener('submit', WinterCalls.save)
  },

  async save(e) {
    e.preventDefault()
    const type = $('#wcall-type').value
    const body = {
      type,
      userId: type === 'personal' ? Number($('#wcall-user').value) : null,
      date: $('#wcall-date').value,
      time: $('#wcall-time').value,
      duration: Number($('#wcall-dur').value),
      topic: $('#wcall-topic').value.trim(),
      link: $('#wcall-link').value.trim(),
    }
    if (type === 'personal' && !body.userId) return toast('Выбери студента', 'err')
    if (type !== 'personal' && !body.topic) return toast('Укажи название созвона', 'err')
    const btn = $('#wcall-save')
    btn.disabled = true
    try {
      const call = await api('/api/winter/admin/calls', { method: 'POST', body })
      Modal.close()
      toast('Созвон добавлен в календарь')
      const d = dayDate(call.date)
      WinterCalls.view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }
      WinterCalls.onChange && WinterCalls.onChange()
    } catch (err) {
      btn.disabled = false
      toast(`Не получилось: ${err.message}`, 'err')
    }
  },
}

const WinterStudentsPage = {
  list: [],
  q: '',

  head(sub) {
    const dir = Session.scope === 'mentor' ? WINTER_DIR_NAMES[Session.direction] : ''
    return pageHead({
      title: dir ? `Студенты · ${esc(dir)}` : 'Студенты · зимний лагерь',
      sub,
      actions: `
        <button class="btn-icon is-bordered" onclick="Router.reload()" title="Обновить" aria-label="Обновить">${icon('refresh-cw', 16)}</button>
        ${Session.isMain ? `<a class="btn btn-secondary" href="${BASE}/users?filter=winter">${icon('users')}Выдать доступ</a>` : ''}`,
    })
  },

  search: debounce((value) => {
    WinterStudentsPage.q = value.trim()
    WinterStudentsPage.paintTable()
  }, 120),

  async render(view, ctx) {
    view.innerHTML = WinterStudentsPage.head('') + skeleton({ rows: 8, kpis: 4 })
    const [list, calls] = await Promise.all([api('/api/winter/admin/students'), api('/api/winter/admin/calls')])
    if (ctx.stale()) return
    WinterStudentsPage.list = list
    const sum = k => list.reduce((n, s) => n + (s[k] || 0), 0)
    const today = mskDay()
    const upcoming = calls.filter(c => c.date >= today).length
    const noDir = list.filter(s => !s.direction).length
    const showDir = Session.scope !== 'mentor'
    const pending = sum('pending')
    Badges.winterHomework = pending
    Shell.paintBadges()

    view.innerHTML = WinterStudentsPage.head(list.length
      ? `${fmt(list.length)} ${plural(list.length, 'студент', 'студента', 'студентов')}${noDir && showDir ? ` · без направления: ${noDir}` : ''}`
      : 'Пока никого') + `
      <div class="kpi-grid wst-kpis">
        ${wKpi('Ждут проверки', fmt(pending), 'inbox', pending ? 'открой студента и проверь работы' : 'всё проверено', !!pending)}
        ${wKpi('Сдано работ', fmt(sum('sent')), 'send', 'всего отправлено студентами')}
        ${wKpi('Принято', fmt(sum('approved') + sum('bonus')), 'circle-check', sum('rework') ? `с правками: ${fmt(sum('rework'))}` : 'правок нет')}
        ${wKpi('Созвонов впереди', fmt(upcoming), 'calendar-days', `всего назначено: ${fmt(calls.length)}`)}
      </div>
      ${WinterCalls.card(calls, () => Router.reload())}
      ${list.length ? `
        <div class="toolbar">
          <div class="spacer"></div>
          ${searchBox('wst-q', WinterStudentsPage.q, 'Поиск по никнейму или имени', 'WinterStudentsPage.search')}
        </div>
        <div id="wst-table"></div>`
      : `<div class="card">${emptyState('users', 'Студентов пока нет', Session.scope === 'mentor' ? 'Здесь появятся студенты твоего направления' : 'Доступ к зимнему лагерю и направление выдаются в разделе «Пользователи»')}</div>`}`
    if (list.length) WinterStudentsPage.paintTable()
  },

  paintTable() {
    const el = $('#wst-table')
    if (!el) return
    const showDir = Session.scope !== 'mentor'
    const q = WinterStudentsPage.q.toLowerCase()
    const rows = q
      ? WinterStudentsPage.list.filter(s =>
          String(s.nickname || '').toLowerCase().includes(q) ||
          String(s.name || '').toLowerCase().includes(q))
      : WinterStudentsPage.list
    if (!rows.length) {
      el.innerHTML = `<div class="card">${emptyState('search', 'Никого не нашли', 'Попробуй другой никнейм или имя')}</div>`
      return
    }
    el.innerHTML = `
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr>
            <th>Студент</th>${showDir ? '<th>Направление</th>' : ''}<th>Прогресс</th>
            <th class="r">Сдано</th><th class="r">На проверке</th><th class="r">Принято</th><th class="r">Правки</th>
            <th>Последняя сдача</th><th></th>
          </tr></thead>
          <tbody>${rows.map(s => {
            const login = wStudentLogin(s)
            const pct = s.total ? Math.min(100, Math.round((s.approved / s.total) * 100)) : 0
            return `
              <tr class="is-link" onclick="Router.go('/winter/students/${s.id}')">
                <td><div style="display:flex;align-items:center;gap:11px">
                  <span class="avatar is-winter">${esc(initials(login))}</span>
                  <div><div class="cell-main">${esc(login)}</div>${s.name && s.name !== s.nickname ? `<div class="cell-sub">${esc(s.name)}</div>` : ''}</div>
                </div></td>
                ${showDir ? `<td>${s.directionName ? esc(s.directionName) : '<span class="badge badge-orange">не выбрано</span>'}</td>` : ''}
                <td>
                  <div class="wst-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${s.total}" aria-valuenow="${s.approved}"><span style="width:${pct}%"></span></div>
                  <div class="cell-sub">принято ${fmt(s.approved)}${s.total ? ` из ${fmt(s.total)}` : ''}${s.bonus ? ` · сверх программы ${fmt(s.bonus)}` : ''}</div>
                </td>
                <td class="r num">${s.sent ? fmt(s.sent) : '<span class="muted">—</span>'}</td>
                <td class="r num">${s.pending ? `<span class="badge badge-lime">${fmt(s.pending)}</span>` : '<span class="muted">—</span>'}</td>
                <td class="r num">${s.approved + s.bonus ? fmt(s.approved + s.bonus) : '<span class="muted">—</span>'}</td>
                <td class="r num">${s.rework ? fmt(s.rework) : '<span class="muted">—</span>'}</td>
                <td class="nowrap">${s.lastAt ? stampLabel(s.lastAt) : '<span class="muted">ещё не сдавал</span>'}</td>
                <td class="actions"><div>
                  <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); WinterCalls.open(${s.id})">${icon('calendar-plus', 14)}Созвон</button>
                </div></td>
              </tr>`
          }).join('')}</tbody>
        </table>
      </div>`
  },
}

// Студент: его работы (проверка — по клику) и личные созвоны
const WinterStudentPage = {
  async render(view, ctx) {
    const crumb = { path: '/winter/students', label: 'Студенты' }
    view.innerHTML = pageHead({ title: 'Студент', crumb }) + skeleton({ rows: 8, kpis: 4 })
    const s = await api(`/api/winter/admin/students/${Number(ctx.params.id)}`)
    if (ctx.stale()) return
    const login = wStudentLogin(s)
    const quiz = s.works.filter(w => w.kind === 'quiz')
    const auto = s.works.filter(w => w.kind === 'auto')
    const count = st => s.works.filter(w => w.status === st).length
    const approved = count('approved')
    const today = mskDay()
    const calls = s.calls.map(c => ({ ...c, user: { id: s.id, nickname: s.nickname, name: s.name } }))
    const upcoming = calls.filter(c => c.date >= today)

    view.innerHTML = `
      ${pageHead({
        title: esc(login),
        sub: `${s.name && s.name !== s.nickname ? `${esc(s.name)} · ` : ''}${esc(s.directionName || 'направление не выбрано')}`,
        crumb,
        actions: `<button class="btn btn-primary" onclick="WinterCalls.open(${s.id}, [WinterStudentPage.student])">${icon('calendar-plus')}Назначить созвон</button>`,
      })}
      <div class="kpi-grid wst-kpis">
        ${wKpi('Сдано', fmt(s.works.length), 'send', `заданий ${fmt(quiz.length)} · тестов ${fmt(auto.length)}`)}
        ${wKpi('Нужно проверить', fmt(count('submitted')), 'inbox', count('submitted') ? 'ждут твоего решения' : 'всё проверено', !!count('submitted'))}
        ${wKpi('Принято', fmt(approved), 'circle-check', s.total ? `в программе направления — ${fmt(s.total)}` : '')}
        ${wKpi('Правки', fmt(count('rework') + count('failed')), 'undo-2', count('failed') ? `тестов не пройдено: ${fmt(count('failed'))}` : 'вернули на доработку')}
      </div>
      <section class="card wst-calls">
        <div class="card-title">Созвоны с ментором</div>
        ${upcoming.length || calls.length ? `
          <div class="wst-call-list">
            ${(upcoming.length ? upcoming : calls.slice(-3)).map(c => `
              <button class="wcal-call is-row${c.date < today ? ' is-past' : ''}" onclick="WinterCalls.show(${c.id})">
                <span class="wcal-time">${esc(dayLabel(c.date, { weekday: true }))} · ${esc(c.time)} МСК · ${fmt(c.duration)} мин</span>
                <span class="wcal-topic">${c.topic ? esc(c.topic) : 'без темы'} · ментор ${esc(c.mentor)}</span>
              </button>`).join('')}
          </div>
          ${!upcoming.length ? '<div class="muted wcal-sub">Впереди созвонов нет — показаны прошедшие</div>' : ''}`
        : `<div class="muted wcal-sub">Созвонов пока не было</div>`}
      </section>
      ${s.works.length ? `
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>Задание</th><th class="r">Ответов</th><th>Отправлено</th><th>Статус</th><th></th></tr></thead>
          <tbody>${s.works.map(h => {
            const st = h.kind === 'auto'
              ? (h.status === 'approved' ? { badge: 'badge-green', label: 'тест пройден' } : { badge: 'badge-orange', label: 'тест не пройден' })
              : (HW_STATUS[h.status] || HW_STATUS.submitted)
            const open = h.kind === 'quiz'
            return `
              <tr class="${open ? 'is-link' : ''}" ${open ? `onclick="Router.go('/winter/homework/${h.id}')"` : ''}>
                <td><div class="cell-main">${esc(h.title)}</div><div class="cell-sub">${esc(h.moduleName)}</div></td>
                <td class="r num">${h.kind === 'auto' ? `${fmt(h.score)} из ${fmt(h.total)}` : `${h.answeredCount} из ${fmt(h.answersCount)}`}</td>
                <td class="nowrap">${h.submittedAt ? stampLabel(h.submittedAt) : '—'}</td>
                <td><span class="badge ${st.badge}">${st.label}</span></td>
                <td class="actions"><div>${open ? `<a class="btn btn-tint btn-sm" href="${BASE}/winter/homework/${h.id}" onclick="event.stopPropagation()">${h.status === 'submitted' ? 'Проверить' : 'Открыть'}${icon('arrow-right', 14)}</a>` : '<span class="muted">автопроверка</span>'}</div></td>
              </tr>`
          }).join('')}</tbody>
        </table>
      </div>` : `<div class="card">${emptyState('inbox', 'Работ пока нет', 'Здесь появятся задания, которые студент отправит на платформе')}</div>`}`
    WinterStudentPage.student = { id: s.id, nickname: s.nickname, name: s.name }
    WinterCalls.calls = calls
    WinterCalls.onChange = () => Router.reload()
  },
}

PAGES.winterHomework = WinterHomeworkPage
PAGES.winterHomeworkItem = WinterHomeworkItemPage
PAGES.winterStudents = WinterStudentsPage
PAGES.winterStudent = WinterStudentPage

// ═══ Входное тестирование ═══════════════════════════════════════════════

const ENTRANCE_TRACKS = {
  ml: { label: 'ML', badge: 'badge-violet' },
  backend: { label: 'Backend', badge: 'badge-blue' },
  security: { label: 'ИБ', badge: 'badge-orange' },
  general: { label: 'Общее', badge: 'badge-gray' },
}

function entranceTrack(track) {
  return ENTRANCE_TRACKS[track] || ENTRANCE_TRACKS.general
}

function entranceAnswered(row) {
  const list = row.responses || []
  const answered = list.filter(r => r.answer && r.answer !== 'Не ответил').length
  return { answered, total: list.length }
}

function entranceMarkdown(row) {
  const track = entranceTrack(row.track).label
  const header = row.track === 'general' ? 'Общее тестирование' : track
  return [
    `# Входное тестирование · ${row.nickname}`,
    header,
    ...(row.responses || []).map((r, i) => `## ${i + 1}. ${r.topic}\n\n${r.question}\n\n${r.answer}`),
  ].join('\n\n')
}

const EntrancePage = {
  list: [],
  track: 'all',
  q: '',
  hideEmpty: false,

  head(sub = '') {
    return pageHead({
      title: 'Входное тестирование',
      sub,
      actions: `<button class="btn-icon is-bordered" onclick="Router.reload()" title="Обновить" aria-label="Обновить">${icon('refresh-cw', 16)}</button>`,
    })
  },

  async render(view, ctx) {
    view.innerHTML = EntrancePage.head() + skeleton({ rows: 6, kpis: 4 })
    const rows = await api('/api/entrance/results')
    if (ctx.stale()) return
    EntrancePage.list = rows
    EntrancePage.track = ctx.query.get('track') || 'all'
    EntrancePage.q = ctx.query.get('q') || ''

    const count = t => rows.filter(r => r.track === t).length
    const ml = count('ml'), be = count('backend'), sec = count('security'), gen = count('general')
    const avgPct = rows.length
      ? Math.round(rows.reduce((sum, r) => {
          const { answered, total } = entranceAnswered(r)
          return sum + (total ? (answered / total) * 100 : 0)
        }, 0) / rows.length)
      : 0
    const latest = rows[0]?.submitted_at ? stampLabel(rows[0].submitted_at) : ''

    view.innerHTML = EntrancePage.head(rows.length
      ? `${fmt(rows.length)} ${plural(rows.length, 'анкета', 'анкеты', 'анкет')}${latest ? ` · последняя ${latest}` : ''}`
      : 'Ответов пока нет') + `
      <div class="kpi-grid wst-kpis">
        ${wKpi('Всего анкет', fmt(rows.length), 'clipboard-check', rows.length ? `в среднем заполнено ${avgPct}%` : 'пока никто не прошёл', true)}
        ${wKpi('ML', fmt(ml), 'activity', rows.length ? `${Math.round((ml / rows.length) * 100)}% от всех` : 'машинное обучение')}
        ${wKpi('Backend', fmt(be), 'code', rows.length ? `${Math.round((be / rows.length) * 100)}% от всех` : 'серверная разработка')}
        ${wKpi('ИБ и общее', fmt(sec + gen), 'shield-check', gen ? `ИБ: ${fmt(sec)} · общее: ${fmt(gen)}` : 'информационная безопасность')}
      </div>
      <div class="toolbar">
        <div id="ent-seg"></div>
        <div class="spacer"></div>
        ${searchBox('ent-q', EntrancePage.q, 'Никнейм или текст ответа', 'EntrancePage.search')}
      </div>
      <div id="ent-table"></div>`
    EntrancePage.paint()
  },

  setTrack(track) {
    EntrancePage.track = track
    Router.setQuery({ track: track === 'all' ? null : track })
    EntrancePage.paint()
  },

  search: debounce((value) => {
    EntrancePage.q = value.trim()
    Router.setQuery({ q: EntrancePage.q || null })
    EntrancePage.paint()
  }, 150),

  paint() {
    const all = EntrancePage.list
    const count = t => all.filter(r => r.track === t).length
    const segItems = [
      ['all', `Все <span class="count">${fmt(all.length)}</span>`],
      ['ml', `ML <span class="count">${fmt(count('ml'))}</span>`],
      ['backend', `Backend <span class="count">${fmt(count('backend'))}</span>`],
      ['security', `ИБ <span class="count">${fmt(count('security'))}</span>`],
    ]
    if (count('general')) segItems.push(['general', `Общее <span class="count">${fmt(count('general'))}</span>`])
    $('#ent-seg').innerHTML = seg(segItems, EntrancePage.track, 'EntrancePage.setTrack')

    const q = EntrancePage.q.toLowerCase()
    const rows = all.map((r, idx) => ({ r, idx })).filter(({ r }) => {
      if (EntrancePage.track !== 'all' && r.track !== EntrancePage.track) return false
      if (!q) return true
      if (String(r.nickname || '').toLowerCase().includes(q)) return true
      return (r.responses || []).some(item =>
        String(item.topic || '').toLowerCase().includes(q) ||
        String(item.answer || '').toLowerCase().includes(q))
    })

    const el = $('#ent-table')
    if (!all.length) {
      el.innerHTML = `<div class="card">${emptyState('inbox', 'Ответов пока нет', 'Когда студенты пройдут входное тестирование, их анкеты появятся здесь')}</div>`
      return
    }
    if (!rows.length) {
      el.innerHTML = `<div class="card">${emptyState('search', 'Ничего не найдено', 'Попробуй сбросить фильтр по треку или изменить поисковый запрос')}</div>`
      return
    }

    el.innerHTML = `
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>Студент</th><th>Направление</th><th>Заполнено</th><th>Отправлено</th><th></th></tr></thead>
          <tbody>${rows.map(({ r, idx }) => {
            const tr = entranceTrack(r.track)
            const { answered, total } = entranceAnswered(r)
            const pct = total ? Math.round((answered / total) * 100) : 0
            return `
              <tr class="is-link" onclick="EntrancePage.open(${idx})">
                <td><div style="display:flex;align-items:center;gap:11px">
                  <span class="avatar is-winter">${esc(initials(r.nickname))}</span>
                  <div><div class="cell-main">${esc(r.nickname)}</div><div class="cell-sub">${fmt(total)} ${plural(total, 'вопрос', 'вопроса', 'вопросов')}</div></div>
                </div></td>
                <td><span class="badge ${tr.badge}">${esc(tr.label)}</span></td>
                <td>
                  <div class="wst-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${answered}"><span style="width:${pct}%"></span></div>
                  <div class="cell-sub">${fmt(answered)} из ${fmt(total)} (${pct}%)</div>
                </td>
                <td class="nowrap">${r.submitted_at ? stampLabel(r.submitted_at) : '—'}</td>
                <td class="actions"><div>
                  <button class="btn-icon" type="button" title="Скопировать Markdown" aria-label="Скопировать Markdown" onclick="event.stopPropagation(); EntrancePage.copy(${idx})">${icon('copy', 15)}</button>
                  <button class="btn-icon" type="button" title="Скачать .md" aria-label="Скачать .md" onclick="event.stopPropagation(); EntrancePage.download(${idx})">${icon('download', 15)}</button>
                  <button class="btn btn-tint btn-sm" type="button" onclick="event.stopPropagation(); EntrancePage.open(${idx})">Открыть${icon('arrow-right', 14)}</button>
                </div></td>
              </tr>`
          }).join('')}</tbody>
        </table>
      </div>`
  },

  copy(idx) {
    const row = EntrancePage.list[idx]
    if (row) copyText(entranceMarkdown(row))
  },

  download(idx) {
    const row = EntrancePage.list[idx]
    if (!row) return
    const url = URL.createObjectURL(new Blob([entranceMarkdown(row)], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${row.nickname}_entrance.md`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  },

  open(idx) {
    EntrancePage.hideEmpty = false
    EntrancePage.renderModal(idx)
  },

  toggleEmpty(idx) {
    EntrancePage.hideEmpty = !EntrancePage.hideEmpty
    EntrancePage.renderModal(idx)
  },

  renderModal(idx) {
    const row = EntrancePage.list[idx]
    if (!row) return
    const tr = entranceTrack(row.track)
    const { answered, total } = entranceAnswered(row)
    const all = row.responses || []
    const items = all
      .map((item, n) => ({ item, n: n + 1 }))
      .filter(({ item }) => !EntrancePage.hideEmpty || (item.answer && item.answer !== 'Не ответил'))

    Modal.open(`
      ${modalHead(`Входное тестирование · ${esc(row.nickname)}`, `${esc(tr.label)} · отправлено ${row.submitted_at ? esc(stampLabel(row.submitted_at)) : '—'}`)}
      <div class="ent-meta">
        <div class="ent-meta-info">
          <span class="badge ${tr.badge}">${esc(tr.label)}</span>
          <span>Ответов: <b>${fmt(answered)}</b> из ${fmt(total)}</span>
        </div>
        <div class="ent-meta-actions">
          ${answered < total ? `<button class="btn btn-secondary btn-sm" type="button" onclick="EntrancePage.toggleEmpty(${idx})">${icon(EntrancePage.hideEmpty ? 'eye' : 'eye-off', 14)}${EntrancePage.hideEmpty ? 'Показать все' : 'Скрыть пустые'}</button>` : ''}
          <button class="btn btn-secondary btn-sm" type="button" onclick="EntrancePage.copy(${idx})">${icon('copy', 14)}Скопировать</button>
          <button class="btn btn-secondary btn-sm" type="button" onclick="EntrancePage.download(${idx})">${icon('download', 14)}Скачать .md</button>
        </div>
      </div>
      <div class="ent-modal-list">
        ${items.length ? `<ol class="phw-answers is-winter">${items.map(({ item, n }) => {
          const empty = !item.answer || item.answer === 'Не ответил'
          return `
            <li class="phw-answer">
              <div class="phw-q">
                <span class="phw-num">${n}</span>
                <div class="ent-q-body">
                  ${item.topic ? `<div class="ent-topic">${esc(item.topic)}</div>` : ''}
                  <div>${esc(item.question)}</div>
                </div>
              </div>
              <div class="phw-a${empty ? ' is-empty' : ''}">${esc(item.answer || 'Не ответил')}</div>
            </li>`
        }).join('')}</ol>` : `<div class="card">${emptyState('inbox', 'Нет заполненных ответов', 'Студент не заполнил ни одного поля')}</div>`}
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" onclick="Modal.close()">Закрыть</button>
      </div>`, { size: 'lg' })
  },
}

PAGES.entrance = EntrancePage

// ── Студенты зимы (карточки учеников с Telegram, описанием и историей) ─────

function rosterInitial(s) {
  return (String(s.nickname || s.name || '?').trim()[0] || '?').toUpperCase()
}

function rosterAvatarHtml(s, lg = false) {
  const letter = esc(rosterInitial(s))
  const cls = lg ? 'wr-ava is-lg' : 'wr-ava'
  if (s.avatarUrl) {
    return `<div class="${cls}"><img src="${esc(s.avatarUrl)}" alt="" onerror="this.remove();this.parentNode.textContent='${letter}'"/></div>`
  }
  return `<div class="${cls}">${letter}</div>`
}

function formatTgHandle(raw) {
  const clean = String(raw || '').trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@+/, '')
  return clean ? `@${clean}` : ''
}

function tgHref(raw) {
  const clean = String(raw || '').trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@+/, '')
  return clean ? `https://t.me/${encodeURIComponent(clean)}` : ''
}

const WinterRosterPage = {
  list: [],
  dir: 'all',
  q: '',

  async render(view, ctx) {
    view.innerHTML = WinterRosterPage.head() + skeleton({ rows: 6 })
    const list = await api('/api/winter/admin/roster')
    if (ctx.stale()) return
    WinterRosterPage.list = list
    WinterRosterPage.dir = ctx.query.get('dir') || 'all'
    WinterRosterPage.q = ctx.query.get('q') || ''
    view.innerHTML = WinterRosterPage.head() + `
      <div class="toolbar">
        <span id="wr-dirs"></span>
        <span class="spacer"></span>
        ${searchBox('wr-q', WinterRosterPage.q, 'Логин, Telegram, описание, заметки…', 'WinterRosterPage.setQ')}
      </div>
      <div id="wr-grid"></div>`
    WinterRosterPage.paint()
  },

  head() {
    const n = WinterRosterPage.list.length
    return pageHead({
      title: 'Студенты зимы',
      sub: n
        ? `${fmt(n)} ${plural(n, 'ученик', 'ученика', 'учеников')} зимнего лагеря · нажми на карточку, чтобы редактировать описание и историю взаимодействия`
        : 'Карточки учеников зимнего лагеря: логин, Telegram, короткое описание и заметки',
      actions: `<button class="btn-icon is-bordered" onclick="Router.reload()" title="Обновить" aria-label="Обновить">${icon('refresh-cw', 16)}</button>`,
    })
  },

  setDir(dir) {
    WinterRosterPage.dir = dir
    Router.setQuery({ dir: dir === 'all' ? null : dir })
    WinterRosterPage.paint()
  },

  setQ(q) {
    WinterRosterPage.q = q
    Router.setQuery({ q: q.trim() || null })
    WinterRosterPage.paint()
  },

  paint() {
    const all = WinterRosterPage.list
    const dirs = [...new Set(all.map(s => s.direction).filter(Boolean))]
    $('#wr-dirs').innerHTML = dirs.length > 1
      ? seg([['all', `Все <span class="count">${fmt(all.length)}</span>`], ...dirs.map(k => [k, `${esc(WINTER_DIRS[k] || k)} <span class="count">${fmt(all.filter(s => s.direction === k).length)}</span>`])], WinterRosterPage.dir, 'WinterRosterPage.setDir')
      : ''

    const q = WinterRosterPage.q.trim().toLowerCase()
    const rows = all.filter(s => {
      if (WinterRosterPage.dir !== 'all' && s.direction !== WinterRosterPage.dir) return false
      if (!q) return true
      return [s.nickname, s.name, s.telegram, s.summary, s.notes]
        .some(v => String(v || '').toLowerCase().includes(q))
    })

    const el = $('#wr-grid')
    if (!all.length) {
      el.innerHTML = `<div class="card">${emptyState('users', 'Студентов пока нет', 'Как только появятся участники зимнего лагеря, их карточки отобразятся здесь')}</div>`
      return
    }
    if (!rows.length) {
      el.innerHTML = `<div class="card">${emptyState('search', 'Никого не нашли', 'Попробуй изменить поиск или фильтр по направлению')}</div>`
      return
    }

    el.innerHTML = `<div class="wr-grid">${rows.map(s => {
      const tg = formatTgHandle(s.telegram)
      const href = tgHref(s.telegram)
      const dirLabel = s.direction ? (WINTER_DIRS[s.direction] || s.direction) : null
      return `
        <article class="wr-card${s.vip ? ' is-vip' : ''}" onclick="WinterRosterPage.openModal(${s.id})">
          <div class="wr-card-head">
            ${rosterAvatarHtml(s)}
            <div class="wr-card-id">
              <div class="wr-card-login-row">
                <span class="wr-login">${esc(s.nickname)}</span>
                ${s.vip ? '<span class="badge is-vip">VIP</span>' : ''}
                ${dirLabel ? `<span class="badge is-winter-dir">${esc(dirLabel)}</span>` : ''}
              </div>
              <div class="wr-card-sub">
                ${tg
                  ? `<a class="wr-tg" href="${href}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${esc(tg)}</a>`
                  : '<span class="wr-empty">Telegram не указан</span>'}
                ${s.name && s.name !== s.nickname ? `<span class="wr-realname">${esc(s.name)}</span>` : ''}
              </div>
            </div>
            <div class="wr-head-actions">
              <button
                type="button"
                class="btn-icon wr-vip-btn${s.vip ? ' is-active' : ''}"
                title="${s.vip ? 'VIP активен · нажми, чтобы снять' : 'Выдать статус VIP'}"
                aria-label="${s.vip ? 'Снять VIP' : 'Выдать VIP'}"
                onclick="event.stopPropagation(); WinterRosterPage.toggleVip(${s.id})"
              >
                ${icon('crown', 16)}
              </button>
              <button type="button" class="btn-icon wr-edit-btn" title="Редактировать" aria-label="Редактировать" onclick="event.stopPropagation(); WinterRosterPage.openModal(${s.id})">
                ${icon('pencil', 15)}
              </button>
            </div>
          </div>

          <div class="wr-block">
            <div class="wr-label">Кто он</div>
            ${s.summary
              ? `<div class="wr-summary">${esc(s.summary)}</div>`
              : '<div class="wr-empty">Короткое описание не заполнено</div>'}
          </div>

          <div class="wr-block wr-block-notes">
            <div class="wr-label">Заметка и история взаимодействия</div>
            ${s.notes
              ? `<div class="wr-notes">${esc(s.notes)}</div>`
              : '<div class="wr-empty">Заметок пока нет — нажми, чтобы добавить</div>'}
          </div>
        </article>`
    }).join('')}</div>`
  },

  openModal(id) {
    const s = WinterRosterPage.list.find(x => x.id === id)
    if (!s) return
    const dirLabel = s.direction ? (WINTER_DIRS[s.direction] || s.direction) : 'Без направления'
    Modal.open(`
      ${modalHead(`Студент · ${esc(s.nickname)}`, esc(dirLabel))}
      <div class="wr-modal-top">
        ${rosterAvatarHtml(s, true)}
        <div class="wr-modal-who">
          <div class="wr-login">${esc(s.nickname)}</div>
          ${s.name && s.name !== s.nickname ? `<div class="muted" style="font-size:12.5px">${esc(s.name)}</div>` : ''}
        </div>
        <button type="button" class="btn btn-secondary btn-sm" onclick="Modal.close(); Router.go('/winter/students/${s.id}')">
          Прогресс и ДЗ${icon('arrow-right', 14)}
        </button>
      </div>
      <form id="wr-form" onsubmit="WinterRosterPage.save(event, ${s.id})">
        <div class="field">
          <label for="wr-tg-in">Никнейм в Telegram</label>
          <input id="wr-tg-in" type="text" value="${esc(s.telegram)}" placeholder="@username" maxlength="100" autocomplete="off"/>
        </div>
        <div class="field">
          <label for="wr-sum-in">Короткое описание (кто он)</label>
          <textarea id="wr-sum-in" rows="2" placeholder="Возраст, город, бэкграунд, цель в лагере…" maxlength="500">${esc(s.summary)}</textarea>
        </div>
        <div class="field">
          <div class="wr-notes-head">
            <label for="wr-notes-in" style="margin:0">Заметка (история взаимодействия)</label>
            <button type="button" class="btn btn-secondary btn-sm" onclick="WinterRosterPage.appendDate()">+ Дата</button>
          </div>
          <textarea id="wr-notes-in" rows="11" placeholder="История общения, созвоны, договорённости, сильные стороны, риски…">${esc(s.notes)}</textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Отмена</button>
          <button type="submit" class="btn btn-primary" id="wr-save-btn">Сохранить</button>
        </div>
      </form>
    `, { size: 'lg' })
  },

  appendDate() {
    const ta = $('#wr-notes-in')
    if (!ta) return
    const d = new Date(Date.now() + 3 * 3600 * 1000)
    const stamp = `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}: `
    const prefix = ta.value && !ta.value.endsWith('\n') ? '\n\n' : (ta.value ? '\n' : '')
    ta.value = ta.value + prefix + stamp
    ta.focus()
    ta.setSelectionRange(ta.value.length, ta.value.length)
    ta.scrollTop = ta.scrollHeight
  },

  async save(e, id) {
    e.preventDefault()
    const btn = $('#wr-save-btn')
    btn.disabled = true
    btn.textContent = 'Сохраняем…'
    try {
      const updated = await api(`/api/winter/admin/roster/${id}`, {
        method: 'PATCH',
        body: {
          telegram: $('#wr-tg-in').value,
          summary: $('#wr-sum-in').value,
          notes: $('#wr-notes-in').value,
        },
      })
      const idx = WinterRosterPage.list.findIndex(x => x.id === id)
      if (idx !== -1) WinterRosterPage.list[idx] = updated
      Modal.close()
      WinterRosterPage.paint()
      toast('Карточка сохранена')
    } catch (err) {
      toast(err.message || 'Не удалось сохранить', 'err')
      btn.disabled = false
      btn.textContent = 'Сохранить'
    }
  },

  async toggleVip(id) {
    const s = WinterRosterPage.list.find(x => x.id === id)
    if (!s) return
    const nextVip = !s.vip
    const ok = await confirmDialog({
      title: nextVip ? 'Выдать статус VIP?' : 'Снять статус VIP?',
      text: nextVip
        ? `Студент <b>${esc(s.nickname)}</b> получит отметку VIP в списке студентов зимы.`
        : `У студента <b>${esc(s.nickname)}</b> будет снята отметка VIP.`,
      confirm: nextVip ? 'Выдать VIP' : 'Снять VIP',
      danger: !nextVip,
    })
    if (!ok) return
    try {
      const updated = await api(`/api/winter/admin/roster/${id}`, {
        method: 'PATCH',
        body: { vip: nextVip },
      })
      const idx = WinterRosterPage.list.findIndex(x => x.id === id)
      if (idx !== -1) WinterRosterPage.list[idx] = updated
      WinterRosterPage.list.sort((a, b) => Number(b.vip) - Number(a.vip) || a.nickname.localeCompare(b.nickname, 'ru', { sensitivity: 'base' }))
      WinterRosterPage.paint()
      toast(nextVip ? `VIP выдан: ${s.nickname}` : `VIP снят: ${s.nickname}`)
    } catch (err) {
      toast(err.message || 'Не удалось изменить статус VIP', 'err')
    }
  },
}

PAGES.winterRoster = WinterRosterPage

// ── Личный планировщик зимнего лагеря (3 в ряд на ПК, кружок → архив / вернуть) ──

const WinterPlannerPage = {
  list: [],
  tab: 'active',

  async render(view, ctx) {
    view.innerHTML = WinterPlannerPage.head() + skeleton({ rows: 6 })
    const list = await api('/api/winter/admin/planner')
    if (ctx.stale()) return
    WinterPlannerPage.list = list
    const qt = ctx.query.get('tab')
    WinterPlannerPage.tab = qt === 'archive' ? 'archive' : 'active'
    view.innerHTML = WinterPlannerPage.head() + `
      <div class="toolbar">
        <span id="wp-tabs"></span>
        <span class="spacer"></span>
      </div>
      <div id="wp-grid"></div>`
    WinterPlannerPage.paint()
  },

  head() {
    const active = WinterPlannerPage.list.filter(t => !t.done).length
    const archived = WinterPlannerPage.list.filter(t => t.done).length
    return pageHead({
      title: 'Планировщик',
      sub: WinterPlannerPage.list.length
        ? `Активных: ${fmt(active)} · В архиве: ${fmt(archived)}`
        : 'Личные задачи по зимнему лагерю: нажми на кружок, чтобы убрать в архив или вернуть обратно',
      actions: `
        <button class="btn btn-primary" type="button" onclick="WinterPlannerPage.openModal()">${icon('plus', 15)}Новая задача</button>
        <button class="btn-icon is-bordered" type="button" onclick="Router.reload()" title="Обновить" aria-label="Обновить">${icon('refresh-cw', 16)}</button>`,
    })
  },

  setTab(tab) {
    WinterPlannerPage.tab = tab
    Router.setQuery({ tab: tab === 'active' ? null : tab })
    WinterPlannerPage.paint()
  },

  paint() {
    const all = WinterPlannerPage.list
    const activeCount = all.filter(t => !t.done).length
    const archiveCount = all.filter(t => t.done).length
    const headSub = $('.page-sub')
    if (headSub) headSub.textContent = all.length ? `Активных: ${fmt(activeCount)} · В архиве: ${fmt(archiveCount)}` : 'Личные задачи по зимнему лагерю: нажми на кружок, чтобы убрать в архив или вернуть обратно'

    $('#wp-tabs').innerHTML = seg([
      ['active', `Активные <span class="count">${fmt(activeCount)}</span>`],
      ['archive', `Архив <span class="count">${fmt(archiveCount)}</span>`],
    ], WinterPlannerPage.tab, 'WinterPlannerPage.setTab')

    const isArchive = WinterPlannerPage.tab === 'archive'
    const items = all.filter(t => (isArchive ? t.done : !t.done))
    const el = $('#wp-grid')
    if (!items.length) {
      el.innerHTML = `<div class="card">${emptyState(
        isArchive ? 'archive' : 'circle-check',
        isArchive ? 'Архив пуст' : 'Задач пока нет',
        isArchive
          ? 'Выполненные задачи появятся здесь — их всегда можно вернуть кликом по кружку'
          : 'Нажми «Новая задача», чтобы добавить первую задачу в планировщик'
      )}</div>`
      return
    }

    el.innerHTML = `<div class="wp-grid">${items.map(t => `
      <article class="wp-card${t.done ? ' is-done' : ''}" onclick="WinterPlannerPage.openModal(${t.id})">
        <div class="wp-card-top">
          <button
            type="button"
            class="wp-check${t.done ? ' is-done' : ''}"
            title="${t.done ? 'Вернуть из архива' : 'Отметить выполненной и убрать в архив'}"
            aria-label="${t.done ? 'Вернуть из архива' : 'Сделано'}"
            onclick="event.stopPropagation(); WinterPlannerPage.toggle(${t.id})"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>
          <div class="wp-body">
            <div class="wp-title">${esc(t.title)}</div>
            ${t.description ? `<div class="wp-desc">${esc(t.description)}</div>` : ''}
          </div>
        </div>
        <div class="wp-foot">
          <span class="wp-date">${t.done && t.doneAt ? `Сделано ${esc(stampLabel(t.doneAt))}` : esc(stampLabel(t.createdAt))}</span>
          <button type="button" class="btn-icon wp-del-btn" title="Удалить задачу" aria-label="Удалить" onclick="event.stopPropagation(); WinterPlannerPage.remove(${t.id})">
            ${icon('trash-2', 14)}
          </button>
        </div>
      </article>`).join('')}</div>`
  },

  async toggle(id) {
    const item = WinterPlannerPage.list.find(t => t.id === id)
    if (!item) return
    const nextDone = !item.done
    try {
      const updated = await api(`/api/winter/admin/planner/${id}`, {
        method: 'PATCH',
        body: { done: nextDone },
      })
      const idx = WinterPlannerPage.list.findIndex(t => t.id === id)
      if (idx !== -1) WinterPlannerPage.list[idx] = updated
      WinterPlannerPage.paint()
      toast(nextDone ? 'Убрано в архив' : 'Возвращено из архива')
    } catch (err) {
      toast(err.message || 'Не удалось обновить задачу', 'err')
    }
  },

  openModal(id = null) {
    const item = id ? WinterPlannerPage.list.find(t => t.id === id) : null
    Modal.open(`
      ${modalHead(item ? 'Редактировать задачу' : 'Новая задача', 'Личный планировщик · зимний лагерь')}
      <form id="wp-form" onsubmit="WinterPlannerPage.save(event, ${item ? item.id : 'null'})">
        <div class="field">
          <label for="wp-title-in">Название</label>
          <input id="wp-title-in" type="text" value="${esc(item?.title || '')}" placeholder="Что нужно сделать?" maxlength="300" required autofocus autocomplete="off"/>
        </div>
        <div class="field">
          <label for="wp-desc-in">Описание</label>
          <textarea id="wp-desc-in" rows="5" placeholder="Подробности, ссылки, чек-лист…" maxlength="5000">${esc(item?.description || '')}</textarea>
        </div>
        <div class="modal-actions">
          ${item ? `<button type="button" class="btn btn-danger" style="margin-right:auto" onclick="WinterPlannerPage.remove(${item.id}, true)">Удалить</button>` : ''}
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Отмена</button>
          <button type="submit" class="btn btn-primary" id="wp-save-btn">${item ? 'Сохранить' : 'Добавить'}</button>
        </div>
      </form>
    `)
  },

  async save(e, id) {
    e.preventDefault()
    const title = $('#wp-title-in').value.trim()
    const description = $('#wp-desc-in').value.trim()
    if (!title) return
    const btn = $('#wp-save-btn')
    btn.disabled = true
    btn.textContent = 'Сохраняем…'
    try {
      if (id) {
        const updated = await api(`/api/winter/admin/planner/${id}`, {
          method: 'PATCH',
          body: { title, description },
        })
        const idx = WinterPlannerPage.list.findIndex(t => t.id === id)
        if (idx !== -1) WinterPlannerPage.list[idx] = updated
        toast('Задача обновлена')
      } else {
        const created = await api('/api/winter/admin/planner', {
          method: 'POST',
          body: { title, description },
        })
        WinterPlannerPage.list.unshift(created)
        WinterPlannerPage.tab = 'active'
        toast('Задача добавлена')
      }
      Modal.close()
      WinterPlannerPage.paint()
    } catch (err) {
      toast(err.message || 'Не удалось сохранить задачу', 'err')
      btn.disabled = false
      btn.textContent = id ? 'Сохранить' : 'Добавить'
    }
  },

  async remove(id, fromModal = false) {
    const item = WinterPlannerPage.list.find(t => t.id === id)
    if (!item) return
    const ok = await confirmDialog({
      title: 'Удалить задачу?',
      text: esc(item.title),
      confirm: 'Удалить',
      danger: true,
    })
    if (!ok) return
    try {
      await api(`/api/winter/admin/planner/${id}`, { method: 'DELETE' })
      WinterPlannerPage.list = WinterPlannerPage.list.filter(t => t.id !== id)
      if (fromModal) Modal.close()
      WinterPlannerPage.paint()
      toast('Задача удалена')
    } catch (err) {
      toast(err.message || 'Не удалось удалить задачу', 'err')
    }
  },
}

PAGES.winterPlanner = WinterPlannerPage

// ── Записи встреч зимнего лагеря (управление из админки) ───────────────────

function formatRecDate(dateStr) {
  if (!dateStr) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dayLabel(dateStr)
  return dateStr
}

const WinterRecordingsPage = {
  list: [],

  async render(view, ctx) {
    view.innerHTML = WinterRecordingsPage.head() + skeleton({ rows: 6 })
    const list = await api('/api/winter/admin/recordings')
    if (ctx.stale()) return
    WinterRecordingsPage.list = list
    view.innerHTML = WinterRecordingsPage.head() + '<div id="wrec-grid"></div>'
    WinterRecordingsPage.paint()
  },

  head() {
    const n = WinterRecordingsPage.list.length
    return pageHead({
      title: 'Записи встреч',
      sub: n
        ? `${fmt(n)} ${plural(n, 'запись', 'записи', 'записей')} · доступны студентам в разделе «Записи встреч»`
        : 'Добавляй записи созвонов и разборов — они сразу появятся у студентов зимнего лагеря',
      actions: `
        <button class="btn btn-primary" type="button" onclick="WinterRecordingsPage.openModal()">${icon('plus', 15)}Добавить встречу</button>
        <button class="btn-icon is-bordered" type="button" onclick="Router.reload()" title="Обновить" aria-label="Обновить">${icon('refresh-cw', 16)}</button>`,
    })
  },

  paint() {
    const all = WinterRecordingsPage.list
    const headSub = $('.page-sub')
    if (headSub) {
      headSub.textContent = all.length
        ? `${fmt(all.length)} ${plural(all.length, 'запись', 'записи', 'записей')} · доступны студентам в разделе «Записи встреч»`
        : 'Добавляй записи созвонов и разборов — они сразу появятся у студентов зимнего лагеря'
    }
    const el = $('#wrec-grid')
    if (!all.length) {
      el.innerHTML = `<div class="card">${emptyState('video', 'Записей пока нет', 'Нажми «Добавить встречу», чтобы выложить первую запись для студентов')}</div>`
      return
    }
    el.innerHTML = `<div class="wrec-admin-grid">${all.map(r => `
      <article class="wrec-admin-card">
        <div class="wrec-admin-top">
          <span class="wrec-admin-date">${esc(formatRecDate(r.date) || 'Без даты')}</span>
          <div class="wrec-admin-actions">
            <button type="button" class="btn-icon" title="Редактировать" aria-label="Редактировать" onclick="WinterRecordingsPage.openModal(${r.id})">
              ${icon('pencil', 15)}
            </button>
            <button type="button" class="btn-icon wrec-admin-del" title="Удалить" aria-label="Удалить" onclick="WinterRecordingsPage.remove(${r.id})">
              ${icon('trash-2', 15)}
            </button>
          </div>
        </div>
        <h3 class="wrec-admin-title">${esc(r.title)}</h3>
        ${r.description ? `<p class="wrec-admin-desc">${esc(r.description)}</p>` : '<p class="wr-empty">Без описания</p>'}
        <a class="wrec-admin-url" href="${esc((r.videoUrls && r.videoUrls[0]) || r.videoUrl)}" target="_blank" rel="noopener">
          ${icon('video', 14)}<span>${esc(r.videoUrls && r.videoUrls.length > 1 ? `${r.videoUrls.length} части · ${r.videoUrls[0]}` : r.videoUrl)}</span>
        </a>
      </article>`).join('')}</div>`
  },

  openModal(id = null) {
    const item = id ? WinterRecordingsPage.list.find(x => x.id === id) : null
    const today = mskDay()
    Modal.open(`
      ${modalHead(item ? 'Редактировать запись' : 'Новая запись встречи', 'Зимний лагерь · видео появится у студентов')}
      <form id="wrec-form" onsubmit="WinterRecordingsPage.save(event, ${item ? item.id : 'null'})">
        <div class="field">
          <label for="wrec-title-in">Название встречи</label>
          <input id="wrec-title-in" type="text" value="${esc(item?.title || '')}" placeholder="Например: Групповой созвон Python — разбор задач" maxlength="300" required autofocus autocomplete="off"/>
        </div>
        <div class="field">
          <label for="wrec-date-in">Дата встречи</label>
          <input id="wrec-date-in" type="date" value="${esc(item ? (item.date || '') : today)}"/>
        </div>
        <div class="field">
          <label for="wrec-url-in">Ссылки на видео (если частей несколько — по одной на строку)</label>
          <textarea id="wrec-url-in" rows="2" placeholder="https://s3.regru.cloud/kirocamp/part1.mp4&#10;https://s3.regru.cloud/kirocamp/part2.mp4" maxlength="2000" required>${esc(item?.videoUrl || '')}</textarea>
        </div>
        <div class="field">
          <label for="wrec-desc-in">Описание</label>
          <textarea id="wrec-desc-in" rows="4" placeholder="О чём была встреча, ключевые темы, таймкоды…" maxlength="5000">${esc(item?.description || '')}</textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Отмена</button>
          <button type="submit" class="btn btn-primary" id="wrec-save-btn">${item ? 'Сохранить' : 'Добавить'}</button>
        </div>
      </form>
    `)
  },

  async save(e, id) {
    e.preventDefault()
    const payload = {
      title: $('#wrec-title-in').value.trim(),
      date: $('#wrec-date-in').value.trim(),
      videoUrl: $('#wrec-url-in').value.trim(),
      description: $('#wrec-desc-in').value.trim(),
    }
    if (!payload.title || !payload.videoUrl) return

    if (id) {
      const ok = await confirmDialog({
        title: 'Сохранить изменения?',
        text: `Обновить запись «<b>${esc(payload.title)}</b>» для всех студентов зимнего лагеря?`,
        confirm: 'Сохранить',
      })
      if (!ok) {
        WinterRecordingsPage.openModal(id)
        $('#wrec-title-in').value = payload.title
        $('#wrec-date-in').value = payload.date
        $('#wrec-url-in').value = payload.videoUrl
        $('#wrec-desc-in').value = payload.description
        return
      }
    }

    try {
      if (id) {
        const updated = await api(`/api/winter/admin/recordings/${id}`, { method: 'PATCH', body: payload })
        const idx = WinterRecordingsPage.list.findIndex(x => x.id === id)
        if (idx !== -1) WinterRecordingsPage.list[idx] = updated
        toast('Запись обновлена')
      } else {
        const created = await api('/api/winter/admin/recordings', { method: 'POST', body: payload })
        WinterRecordingsPage.list.unshift(created)
        toast('Запись добавлена')
      }
      WinterRecordingsPage.list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || b.id - a.id)
      Modal.close()
      WinterRecordingsPage.paint()
    } catch (err) {
      toast(err.message || 'Не удалось сохранить запись', 'err')
    }
  },

  async remove(id) {
    const item = WinterRecordingsPage.list.find(x => x.id === id)
    if (!item) return
    const ok = await confirmDialog({
      title: 'Удалить запись встречи?',
      text: `Запись «<b>${esc(item.title)}</b>» пропадёт у всех студентов зимнего лагеря.`,
      confirm: 'Удалить',
      danger: true,
    })
    if (!ok) return
    try {
      await api(`/api/winter/admin/recordings/${id}`, { method: 'DELETE' })
      WinterRecordingsPage.list = WinterRecordingsPage.list.filter(x => x.id !== id)
      WinterRecordingsPage.paint()
      toast('Запись удалена')
    } catch (err) {
      toast(err.message || 'Не удалось удалить запись', 'err')
    }
  },
}

PAGES.winterRecordings = WinterRecordingsPage
