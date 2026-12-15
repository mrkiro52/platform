'use strict'
// Python Arena в админке: все пользователи, начавшие прохождение, их ранг, XP, прогресс по 10 главам и решения уровней.

const ARENA_CHAPTERS_META = [
  { id: 1, title: 'Базовый синтаксис', levels: [
    { id: 'c1_l1', title: 'Переменные и присваивание', xp: 100 },
    { id: 'c1_l2', title: 'Основные типы данных', xp: 100 },
    { id: 'c1_l3', title: 'Правила именования переменных', xp: 100 },
    { id: 'c1_l4', title: 'Функция type()', xp: 100 },
    { id: 'c1_l5', title: 'Преобразование типов: int(), str(), float()', xp: 110 },
    { id: 'c1_l6', title: 'Ввод с клавиатуры: input()', xp: 120 },
    { id: 'c1_l7', title: 'Форматирование вывода: f-строки', xp: 120 },
    { id: 'c1_l8', title: 'None и его смысл', xp: 120 },
  ] },
  { id: 2, title: 'Операторы и выражения', levels: [
    { id: 'c2_l1', title: 'Арифметические операторы: + - * / // % **', xp: 110 },
    { id: 'c2_l2', title: 'Операторы сравнения: == != < > <= >=', xp: 110 },
    { id: 'c2_l3', title: 'Логические операторы: and, or, not', xp: 120 },
    { id: 'c2_l4', title: 'Приоритет операторов', xp: 110 },
    { id: 'c2_l5', title: 'Составные операторы: +=, -=, *=, //=', xp: 110 },
  ] },
  { id: 3, title: 'Условные конструкции', levels: [
    { id: 'c3_l1', title: 'Конструкция if, elif, else', xp: 120 },
    { id: 'c3_l2', title: 'Вложенные условия', xp: 130 },
    { id: 'c3_l3', title: 'Тернарный условный оператор', xp: 130 },
  ] },
  { id: 4, title: 'Строки', levels: [
    { id: 'c4_l1', title: 'Создание строк и кавычки', xp: 110 },
    { id: 'c4_l2', title: 'Индексация и срезы [start:stop:step]', xp: 130 },
    { id: 'c4_l3', title: 'Методы: .strip(), .lower(), .upper(), .replace()', xp: 120 },
    { id: 'c4_l4', title: 'Разбиение и сборка: .split() и .join()', xp: 130 },
    { id: 'c4_l5', title: 'Длина строки len() и оператор in', xp: 110 },
    { id: 'c4_l6', title: 'Форматирование (.format, %, f) и многострочные строки', xp: 130 },
  ] },
  { id: 5, title: 'Списки, кортежи, множества, словари', levels: [
    { id: 'c5_l1', title: 'Списки: создание, индексация и срезы', xp: 120 },
    { id: 'c5_l2', title: 'Методы списков: append, extend, insert, remove, pop, sort', xp: 140 },
    { id: 'c5_l3', title: 'Кортежи (tuple) и их отличие от списков', xp: 120 },
    { id: 'c5_l4', title: 'Множества (set): уникальность и операции', xp: 130 },
    { id: 'c5_l5', title: 'Словари (dict): ключи, .get(), .keys(), .values(), .items()', xp: 140 },
    { id: 'c5_l6', title: 'Вложенные структуры данных', xp: 130 },
    { id: 'c5_l7', title: 'Comprehensions: генераторы списков, словарей и множеств', xp: 150 },
  ] },
  { id: 6, title: 'Циклы', levels: [
    { id: 'c6_l1', title: 'Цикл for и range()', xp: 120 },
    { id: 'c6_l2', title: 'Цикл while', xp: 120 },
    { id: 'c6_l3', title: 'break, continue и else в циклах', xp: 140 },
    { id: 'c6_l4', title: 'Итерация по спискам, строкам и словарям', xp: 130 },
    { id: 'c6_l5', title: 'Функции enumerate() и zip()', xp: 140 },
    { id: 'c6_l6', title: 'Вложенные циклы', xp: 140 },
  ] },
  { id: 7, title: 'Функции', levels: [
    { id: 'c7_l1', title: 'Определение функции (def)', xp: 120 },
    { id: 'c7_l2', title: 'Аргументы и параметры', xp: 120 },
    { id: 'c7_l3', title: 'Возврат значения (return)', xp: 130 },
    { id: 'c7_l4', title: 'Аргументы по умолчанию', xp: 130 },
    { id: 'c7_l5', title: 'Позиционные и именованные аргументы', xp: 130 },
    { id: 'c7_l6', title: 'Произвольные аргументы: *args и **kwargs', xp: 150 },
    { id: 'c7_l7', title: 'Область видимости переменных (local vs global)', xp: 140 },
    { id: 'c7_l8', title: 'Лямбда-функции (lambda)', xp: 140 },
    { id: 'c7_l9', title: 'Рекурсия (базово)', xp: 160 },
  ] },
  { id: 8, title: 'Обработка ошибок', levels: [
    { id: 'c8_l1', title: 'Что такое исключения: try и except', xp: 130 },
    { id: 'c8_l2', title: 'Полная конструкция: try, except, else, finally', xp: 150 },
    { id: 'c8_l3', title: 'Типы исключений: ValueError, TypeError, KeyError, IndexError', xp: 150 },
    { id: 'c8_l4', title: 'Выброс ошибок (raise) и собственные исключения', xp: 160 },
  ] },
  { id: 9, title: 'Основы ООП', levels: [
    { id: 'c9_l1', title: 'Классы и объекты', xp: 130 },
    { id: 'c9_l2', title: 'Конструктор __init__ и self', xp: 140 },
    { id: 'c9_l3', title: 'Атрибуты и методы объекта', xp: 140 },
    { id: 'c9_l4', title: 'Инкапсуляция в Python (_protected и __private)', xp: 150 },
    { id: 'c9_l5', title: 'Наследование и super()', xp: 150 },
    { id: 'c9_l6', title: 'Полиморфизм (единый интерфейс)', xp: 150 },
    { id: 'c9_l7', title: 'Магические методы: __str__, __repr__, __len__', xp: 160 },
    { id: 'c9_l8', title: 'Свойства (@property)', xp: 160 },
  ] },
  { id: 10, title: 'Продвинутые темы Python', levels: [
    { id: 'c10_l1', title: 'Итераторы и генераторы (yield)', xp: 170 },
    { id: 'c10_l2', title: 'Замыкания (Closures и nonlocal)', xp: 170 },
    { id: 'c10_l3', title: 'Декораторы (базово: @decorator)', xp: 180 },
    { id: 'c10_l4', title: 'Контекстные менеджеры (with)', xp: 170 },
    { id: 'c10_l5', title: 'Распаковка коллекций (* и **)', xp: 160 },
    { id: 'c10_l6', title: 'Аннотации типов (Type Hints)', xp: 160 },
    { id: 'c10_l7', title: 'Модуль collections: Counter, defaultdict, namedtuple, deque', xp: 180 },
    { id: 'c10_l8', title: 'Финальный босс: Регулярные выражения (re)', xp: 220 },
  ] },
]

const ARENA_ALL_LEVELS = ARENA_CHAPTERS_META.flatMap((ch, chIdx) =>
  ch.levels.map((lvl, lvlIdx) => ({
    ...lvl,
    chapterId: ch.id,
    chapterTitle: ch.title,
    chapterIndex: chIdx,
    levelIndex: lvlIdx,
  }))
).map((lvl, i) => ({ ...lvl, globalNumber: i + 1 }))

const ARENA_TOTAL_LEVELS = ARENA_ALL_LEVELS.length
const ARENA_TOTAL_XP = ARENA_ALL_LEVELS.reduce((s, l) => s + l.xp, 0)

function arenaRankByPct(pct) {
  if (pct >= 100) return { tier: 'S', title: 'Грандмастер Python', badge: 'badge-lime' }
  if (pct >= 75)  return { tier: 'A', title: 'Архитектор Кода', badge: 'badge-green' }
  if (pct >= 50)  return { tier: 'B', title: 'Инженер Арены', badge: 'badge-blue' }
  if (pct >= 25)  return { tier: 'C', title: 'Адепт Алгоритмов', badge: 'badge-violet' }
  return { tier: 'D', title: 'Новобранец Арены', badge: 'badge-gray' }
}

function enrichArenaPlayer(raw) {
  const doneSet = new Set((raw.levels || []).map(l => l.levelId))
  const doneCount = ARENA_ALL_LEVELS.filter(l => doneSet.has(l.id)).length
  const xp = ARENA_ALL_LEVELS.reduce((s, l) => (doneSet.has(l.id) ? s + l.xp : s), 0)
  const pct = ARENA_TOTAL_LEVELS ? Math.round((doneCount / ARENA_TOTAL_LEVELS) * 100) : 0
  const rank = arenaRankByPct((doneCount / ARENA_TOTAL_LEVELS) * 100)

  const chapters = ARENA_CHAPTERS_META.map(ch => {
    const solved = ch.levels.filter(l => doneSet.has(l.id)).length
    const total = ch.levels.length
    const state = solved >= total ? 'done' : solved > 0 ? 'partial' : 'empty'
    return { id: ch.id, title: ch.title, solved, total, state }
  })
  const chaptersDone = chapters.filter(c => c.state === 'done').length
  const nextLevel = ARENA_ALL_LEVELS.find(l => !doneSet.has(l.id)) || null

  return {
    ...raw,
    doneCount,
    xp,
    pct,
    rank,
    chapters,
    chaptersDone,
    nextLevel,
  }
}

const PythonArenaAdminPage = {
  list: [],
  q: '',
  filter: 'all',
  sort: 'progress',
  limit: 50,

  async render(view, ctx) {
    PythonArenaAdminPage.q = ctx.query.get('q') || ''
    PythonArenaAdminPage.filter = ['all', 'S', 'AB', 'C', 'D'].includes(ctx.query.get('filter')) ? ctx.query.get('filter') : 'all'
    PythonArenaAdminPage.sort = ['progress', 'recent', 'started'].includes(ctx.query.get('sort')) ? ctx.query.get('sort') : 'progress'
    PythonArenaAdminPage.limit = 50

    view.innerHTML = PythonArenaAdminPage.head() + skeleton({ rows: 8, kpis: 4 })
    await PythonArenaAdminPage.loadArenaPlayers(ctx)
    if (ctx.stale()) return

    view.innerHTML = PythonArenaAdminPage.head() + PythonArenaAdminPage.kpisHtml() + `
      <div class="toolbar">
        ${searchBox('arena-q', PythonArenaAdminPage.q, 'Поиск по нику или имени', 'PythonArenaAdminPage.search')}
        <span id="arena-filter"></span>
        <span class="spacer"></span>
      </div>
      <div id="arena-table"></div>`
    PythonArenaAdminPage.paint()
    if (PythonArenaAdminPage.q) $('#arena-q').focus()
  },

  async loadArenaPlayers(ctx) {
    const data = await api('/api/python-arena/admin/players')
    if (ctx && ctx.stale()) return
    PythonArenaAdminPage.list = (data.players || []).map(enrichArenaPlayer)
  },

  head() {
    const total = PythonArenaAdminPage.list.length
    return pageHead({
      title: 'Python Arena',
      sub: total
        ? `${fmt(total)} ${plural(total, 'игрок начал', 'игрока начали', 'игроков начали')} прохождение · ${ARENA_CHAPTERS_META.length} глав · ${ARENA_TOTAL_LEVELS} уровней (${fmt(ARENA_TOTAL_XP)} XP)`
        : 'Все пользователи платформы, начавшие прохождение Python Arena, и их прогресс',
      actions: `<button class="btn btn-secondary btn-sm" onclick="Router.reload()">${icon('refresh-cw')}Обновить</button>`,
    })
  },

  kpisHtml() {
    const list = PythonArenaAdminPage.list
    const totalPlayers = list.length
    const winterPlayers = list.filter(p => p.winterCamp).length
    const autumnPlayers = list.filter(p => p.autumnCamp).length
    const totalSolved = list.reduce((s, p) => s + p.doneCount, 0)
    const avgSolved = totalPlayers ? (totalSolved / totalPlayers).toFixed(1) : '0'
    const finishedCount = list.filter(p => p.doneCount >= ARENA_TOTAL_LEVELS).length

    const weekAgoMs = Date.now() - 7 * 86400000
    const activeWeek = list.filter(p => {
      const t = p.lastCompletedAt ? Date.parse(p.lastCompletedAt) : NaN
      return !Number.isNaN(t) && t >= weekAgoMs
    }).length

    return `
      <div class="kpi-grid" style="margin-bottom:18px">
        <div class="kpi">
          <div class="kpi-top"><span class="kpi-label">Начали прохождение</span><span class="kpi-icon is-lime">${icon('users', 16)}</span></div>
          <div class="kpi-value">${fmt(totalPlayers)}</div>
          <div class="kpi-foot"><span>Зима: <b>${fmt(winterPlayers)}</b> · Осень: <b>${fmt(autumnPlayers)}</b></span></div>
        </div>
        <div class="kpi">
          <div class="kpi-top"><span class="kpi-label">Пройдено уровней</span><span class="kpi-icon">${icon('terminal', 16)}</span></div>
          <div class="kpi-value">${fmt(totalSolved)}</div>
          <div class="kpi-foot"><span>В среднем <b>${avgSolved}</b> из ${ARENA_TOTAL_LEVELS} на игрока</span></div>
        </div>
        <div class="kpi">
          <div class="kpi-top"><span class="kpi-label">Прошли всю Арену (Ранг S)</span><span class="kpi-icon">${icon('crown', 16)}</span></div>
          <div class="kpi-value">${fmt(finishedCount)}</div>
          <div class="kpi-foot"><span>Все ${ARENA_TOTAL_LEVELS} уровней и ${fmt(ARENA_TOTAL_XP)} XP</span></div>
        </div>
        <div class="kpi">
          <div class="kpi-top"><span class="kpi-label">Активны за 7 дней</span><span class="kpi-icon">${icon('activity', 16)}</span></div>
          <div class="kpi-value">${fmt(activeWeek)}</div>
          <div class="kpi-foot"><span>Решали задачи на этой неделе</span></div>
        </div>
      </div>`
  },

  search: debounce((value) => {
    PythonArenaAdminPage.q = value.trim()
    PythonArenaAdminPage.limit = 50
    Router.setQuery({ q: PythonArenaAdminPage.q })
    PythonArenaAdminPage.paint()
  }, 150),

  setFilter(filter) {
    PythonArenaAdminPage.filter = filter
    PythonArenaAdminPage.limit = 50
    Router.setQuery({ filter: filter === 'all' ? null : filter })
    PythonArenaAdminPage.paint()
  },

  setSort(sort) {
    PythonArenaAdminPage.sort = sort
    Router.setQuery({ sort: sort === 'progress' ? null : sort })
    PythonArenaAdminPage.paint()
  },

  more() {
    PythonArenaAdminPage.limit += 100
    PythonArenaAdminPage.paint()
  },

  visible() {
    const q = PythonArenaAdminPage.q.toLowerCase()
    const rows = PythonArenaAdminPage.list.filter(p => {
      if (PythonArenaAdminPage.filter === 'S' && p.rank.tier !== 'S') return false
      if (PythonArenaAdminPage.filter === 'AB' && !['A', 'B'].includes(p.rank.tier)) return false
      if (PythonArenaAdminPage.filter === 'C' && p.rank.tier !== 'C') return false
      if (PythonArenaAdminPage.filter === 'D' && p.rank.tier !== 'D') return false
      return !q || String(p.nickname || '').toLowerCase().includes(q) || String(p.name || '').toLowerCase().includes(q)
    })

    const by = {
      progress: (a, b) => (b.doneCount - a.doneCount) || (b.xp - a.xp) || String(b.lastCompletedAt || '').localeCompare(String(a.lastCompletedAt || '')),
      recent:   (a, b) => String(b.lastCompletedAt || '').localeCompare(String(a.lastCompletedAt || '')) || (b.doneCount - a.doneCount),
      started:  (a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || '')) || (b.doneCount - a.doneCount),
    }
    return rows.sort(by[PythonArenaAdminPage.sort])
  },

  paintFilter() {
    const all = PythonArenaAdminPage.list
    const cntS = all.filter(p => p.rank.tier === 'S').length
    const cntAB = all.filter(p => ['A', 'B'].includes(p.rank.tier)).length
    const cntC = all.filter(p => p.rank.tier === 'C').length
    const cntD = all.filter(p => p.rank.tier === 'D').length
    $('#arena-filter').innerHTML = seg([
      ['all', `Все <span class="count">${fmt(all.length)}</span>`],
      ['S',   `Ранг S <span class="count">${fmt(cntS)}</span>`],
      ['AB',  `Ранг A–B <span class="count">${fmt(cntAB)}</span>`],
      ['C',   `Ранг C <span class="count">${fmt(cntC)}</span>`],
      ['D',   `Ранг D <span class="count">${fmt(cntD)}</span>`],
    ], PythonArenaAdminPage.filter, 'PythonArenaAdminPage.setFilter')
  },

  avatarHtml(p) {
    const fallback = esc(initials(p.nickname || p.name))
    if (p.avatarUrl) {
      return `<span class="avatar arena-adm-avatar"><img src="${esc(p.avatarUrl)}" alt="" loading="lazy" onerror="this.parentNode.textContent='${fallback}'"/></span>`
    }
    return `<span class="avatar${p.winterCamp ? ' is-winter' : ''}">${fallback}</span>`
  },

  paint() {
    PythonArenaAdminPage.paintFilter()
    const rows = PythonArenaAdminPage.visible()
    const el = $('#arena-table')

    if (!rows.length) {
      el.innerHTML = `<div class="card">${emptyState(
        PythonArenaAdminPage.list.length ? 'search' : 'terminal',
        PythonArenaAdminPage.list.length ? 'Никого не нашли' : 'Пока никто не начал прохождение',
        PythonArenaAdminPage.q ? `По запросу «${esc(PythonArenaAdminPage.q)}» совпадений нет` : 'Как только пользователь решит хотя бы один уровень в Python Arena, он появится здесь.'
      )}</div>`
      return
    }

    const sortHead = (key, label, cls = '') => `
      <th class="sortable${cls ? ' ' + cls : ''}${PythonArenaAdminPage.sort === key ? ' active' : ''}" onclick="PythonArenaAdminPage.setSort('${key}')" title="Сортировать">
        ${label}${icon('arrow-down', 12)}
      </th>`

    const shown = rows.slice(0, PythonArenaAdminPage.limit)
    el.innerHTML = `
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr>
            <th>Пользователь</th>
            <th>Ранг</th>
            ${sortHead('progress', 'Прогресс уровней и XP')}
            <th>Главы (10) и текущий этап</th>
            ${sortHead('started', 'Старт')}
            ${sortHead('recent', 'Последний уровень')}
            <th></th>
          </tr></thead>
          <tbody>${shown.map(PythonArenaAdminPage.row).join('')}</tbody>
        </table>
        ${rows.length > shown.length ? `
          <div class="tbl-foot">
            <span>Показано ${fmt(shown.length)} из ${fmt(rows.length)}</span>
            <button class="btn btn-secondary btn-sm" onclick="PythonArenaAdminPage.more()">Показать ещё</button>
          </div>` : `<div class="tbl-foot"><span>${fmt(rows.length)} ${plural(rows.length, 'игрок', 'игрока', 'игроков')}</span></div>`}
      </div>`
  },

  row(p) {
    const campTags = []
    if (p.winterCamp) {
      const dirLabel = { ml: 'ML', backend: 'Backend', security: 'ИБ' }[p.winterDirection] || ''
      campTags.push(`<span class="badge is-winter-dir">Зима${dirLabel ? ' · ' + dirLabel : ''}</span>`)
    }
    if (p.autumnCamp) campTags.push('<span class="badge badge-orange">Осень</span>')

    const dots = p.chapters.map(c =>
      `<span class="arena-adm-dot is-${c.state}" title="Глава ${c.id}. ${esc(c.title)}: ${c.solved}/${c.total}"></span>`
    ).join('')

    const stageSub = p.nextLevel
      ? `Сейчас: Гл. ${p.nextLevel.chapterId} · Ур. ${p.nextLevel.globalNumber} «${esc(p.nextLevel.title)}»`
      : 'Все 10 глав полностью пройдены!'

    const startedText = p.startedAt ? stampLabel(p.startedAt) : '—'
    const lastText = p.lastCompletedAt ? stampLabel(p.lastCompletedAt) : '—'
    const lastDayRel = p.lastCompletedAt ? relDay(mskDay(Date.parse(p.lastCompletedAt))) : null

    return `
      <tr class="is-link" onclick="PythonArenaAdminPage.openPlayerModal(${p.userId})">
        <td>
          <div style="display:flex;align-items:center;gap:11px">
            ${PythonArenaAdminPage.avatarHtml(p)}
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span class="cell-main">${esc(p.nickname)}</span>
                ${campTags.join('')}
              </div>
              <div class="cell-sub">${p.name && p.name !== p.nickname ? esc(p.name) : `#${p.userId}`}</div>
            </div>
          </div>
        </td>
        <td class="nowrap">
          <span class="badge ${p.rank.badge}">Ранг ${p.rank.tier} · ${esc(p.rank.title)}</span>
        </td>
        <td>
          <div class="arena-adm-prog">
            <div class="arena-adm-prog-head">
              <b>${p.doneCount} / ${ARENA_TOTAL_LEVELS}</b>
              <span class="arena-adm-pct">${p.pct}%</span>
              <span class="arena-adm-xp">${fmt(p.xp)} XP</span>
            </div>
            <div class="arena-adm-bar"><span style="width:${p.pct}%"></span></div>
          </div>
        </td>
        <td>
          <div class="arena-adm-chapters">
            <div class="arena-adm-dots">${dots}</div>
            <span class="arena-adm-ch-count">${p.chaptersDone}/10 глав</span>
          </div>
          <div class="cell-sub arena-adm-stage">${stageSub}</div>
        </td>
        <td class="nowrap">${esc(startedText)}</td>
        <td class="nowrap">
          <div>${esc(lastText)}</div>
          ${lastDayRel ? `<div class="cell-sub">${lastDayRel === 'сегодня' ? '<span style="color:var(--green);font-weight:700">сегодня</span>' : esc(lastDayRel)}</div>` : ''}
        </td>
        <td class="actions" onclick="event.stopPropagation()">
          <div>
            <button class="btn btn-secondary btn-sm" onclick="PythonArenaAdminPage.openPlayerModal(${p.userId})">
              ${icon('eye', 14)}Прогресс
            </button>
          </div>
        </td>
      </tr>`
  },

  async openPlayerModal(userId) {
    const summary = PythonArenaAdminPage.list.find(p => p.userId === userId)
    const titleNick = summary ? summary.nickname : `Игрок #${userId}`
    Modal.open(`
      ${modalHead(esc(titleNick), 'Загружаем детальный прогресс Python Arena…')}
      ${skeleton({ rows: 6 })}`, { size: 'lg' })

    try {
      const data = await api(`/api/python-arena/admin/players/${userId}`)
      const completed = data.completed || {}
      const enriched = enrichArenaPlayer({
        ...data.user,
        levels: Object.entries(completed).map(([levelId, v]) => ({ levelId, completedAt: v.completedAt })),
      })

      const chaptersHtml = ARENA_CHAPTERS_META.map(ch => {
        const solvedInCh = ch.levels.filter(l => Boolean(completed[l.id])).length
        const allDone = solvedInCh === ch.levels.length
        const badgeCls = allDone ? 'badge-green' : solvedInCh > 0 ? 'badge-lime' : 'badge-gray'

        const levelsHtml = ch.levels.map(lvl => {
          const rec = completed[lvl.id]
          const globalNum = ARENA_ALL_LEVELS.find(x => x.id === lvl.id)?.globalNumber || ''
          if (!rec) {
            return `
              <div class="arena-adm-lvl is-pending">
                <span class="arena-adm-lvl-num">#${globalNum}</span>
                <span class="arena-adm-lvl-title">${esc(lvl.title)}</span>
                <span class="muted" style="font-size:11.5px">не пройден</span>
              </div>`
          }
          return `
            <details class="arena-adm-lvl is-done">
              <summary>
                <span class="arena-adm-lvl-num is-done">${icon('check', 12)} #${globalNum}</span>
                <span class="arena-adm-lvl-title">${esc(lvl.title)}</span>
                <span class="arena-adm-lvl-meta">+${lvl.xp} XP · ${esc(stampLabel(rec.completedAt))}</span>
              </summary>
              ${rec.code ? `<pre class="arena-adm-code">${esc(rec.code)}</pre>` : '<div class="muted" style="padding:8px 12px;font-size:12px">Код не сохранён</div>'}
            </details>`
        }).join('')

        return `
          <div class="arena-adm-ch-block">
            <div class="arena-adm-ch-head">
              <b>Глава ${ch.id}. ${esc(ch.title)}</b>
              <span class="badge ${badgeCls}">${solvedInCh} / ${ch.levels.length}</span>
            </div>
            <div class="arena-adm-lvls">${levelsHtml}</div>
          </div>`
      }).join('')

      const subInfo = `Ранг ${enriched.rank.tier} (${enriched.rank.title}) · ${enriched.doneCount} из ${ARENA_TOTAL_LEVELS} уровней (${enriched.pct}%) · ${fmt(enriched.xp)} XP · закрыто ${enriched.chaptersDone} из 10 глав`

      Modal.open(`
        ${modalHead(esc(enriched.nickname), esc(subInfo))}
        <div class="arena-adm-modal-body">${chaptersHtml}</div>
        <div class="modal-actions">
          <button class="btn btn-secondary" onclick="Modal.close()">Закрыть</button>
        </div>`, { size: 'lg' })
    } catch (e) {
      Modal.open(`
        ${modalHead(esc(titleNick))}
        ${errorBox(e.message || 'Не удалось загрузить данные игрока')}
        <div class="modal-actions"><button class="btn btn-secondary" onclick="Modal.close()">Закрыть</button></div>`)
    }
  },
}

PAGES.pythonArena = PythonArenaAdminPage
