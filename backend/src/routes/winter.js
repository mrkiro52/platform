const express = require('express')
const { verifyToken, requireAdmin, requireWinterReview } = require('../middleware/auth')
const { mentorDirection } = require('../admins')
const db = require('../db')
const { notify } = require('../notify')

// Зимний лагерь 2026/27. Тексты глав и задания живут во фронтенде (src/data/winter),
// бэкенд хранит сданные работы и отдаёт их админке. Список модулей и заданий —
// снимок из фронтенда: node backend/scripts/gen-winter-tasks.mjs
const router = express.Router()

let manifest = { modules: {}, tasks: {}, totals: {} }
try { manifest = require('../data/winter-tasks.json') } catch { /* снимка нет — принимаем только формат ключа */ }

const DIRECTION_NAMES = { ml: 'Машинное обучение', backend: 'Backend-разработка', security: 'Информационная безопасность' }
const KEY_RE = /^([a-z0-9-]{1,40}):([a-z0-9-]{1,60})$/
const MAX_ANSWERS = 200
const MAX_ANSWER_LENGTH = 20000
// Тест с автопроверкой засчитывается с 70% верных ответов
const AUTO_PASS = 0.7

function requireWinterStudent(req, res, next) {
  verifyToken(req, res, () => {
    const user = db.prepare('SELECT id, nickname, is_winter_camp_2027, winter_direction FROM users WHERE id = ?').get(req.user.id)
    if (!user) return res.status(401).json({ message: 'Пользователь не найден' })
    if (!user.is_winter_camp_2027) return res.status(403).json({ message: 'Раздел доступен участникам зимнего лагеря' })
    req.student = user
    next()
  })
}

function parseAnswers(raw) {
  try {
    const list = JSON.parse(raw || '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function splitKey(key) {
  const m = KEY_RE.exec(String(key))
  return m ? { module: m[1], chapter: m[2] } : null
}

function moduleName(module) {
  return manifest.modules[module]?.name || module
}

function taskTitle(row) {
  return row.title || manifest.tasks[row.task_key]?.title || row.task_key
}

function taskLink(key) {
  const parts = splitKey(key)
  return parts ? `/winter-camp/m/${parts.module}/${parts.chapter}/task` : '/winter-camp'
}

function mapRow(row) {
  const parts = splitKey(row.task_key) || { module: '', chapter: '' }
  return {
    id: row.id,
    key: row.task_key,
    module: parts.module,
    moduleName: moduleName(parts.module),
    chapter: parts.chapter,
    kind: row.kind,
    title: taskTitle(row),
    answers: parseAnswers(row.answers),
    score: row.score ?? null,
    total: row.total ?? null,
    status: row.status,
    comment: row.comment || null,
    reviewer: row.reviewer || null,
    submittedAt: row.submitted_at || null,
    reviewedAt: row.reviewed_at || null,
  }
}

// ── Студент ─────────────────────────────────────────────────────────────────

// GET /api/winter/homework/mine — свои работы
router.get('/homework/mine', requireWinterStudent, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM winter_homework WHERE user_id = ? ORDER BY task_key').all(req.student.id)
    res.json(rows.map(mapRow))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// PUT /api/winter/homework/:key — сдать работу или прислать новую версию.
// quiz — ответы на вопросы и задачи, уходят на проверку; повторная отправка возвращает
// работу на проверку и снимает прежние правки, принятую работу переотправить нельзя.
// auto — результат теста с автопроверкой: хранится лучший результат.
router.put('/homework/:key', requireWinterStudent, (req, res) => {
  try {
    const key = String(req.params.key)
    const parts = splitKey(key)
    if (!parts) return res.status(400).json({ message: 'Некорректный адрес задания' })
    const known = manifest.modules[parts.module]
    if (Object.keys(manifest.modules).length && (!known || !Object.hasOwn(manifest.tasks, key))) {
      return res.status(404).json({ message: 'Это задание не сдаётся на платформе' })
    }
    if (known?.directions && !known.directions.includes(req.student.winter_direction)) {
      return res.status(403).json({ message: 'Это задание другого направления' })
    }

    const title = String(req.body?.title || manifest.tasks[key]?.title || '').trim().slice(0, 300)
    const now = new Date().toISOString()
    const existing = db.prepare('SELECT * FROM winter_homework WHERE user_id = ? AND task_key = ?').get(req.student.id, key)

    if (req.body?.kind === 'auto') {
      const score = Number(req.body.score)
      const total = Number(req.body.total)
      if (!Number.isInteger(total) || total < 1 || total > 200 || !Number.isInteger(score) || score < 0 || score > total) {
        return res.status(400).json({ message: 'Некорректный результат теста' })
      }
      if (existing && existing.kind !== 'auto') return res.status(409).json({ message: 'Это задание сдаётся ответами, а не тестом' })
      // Худший результат лучший не затирает
      if (!existing || score > (existing.score ?? -1)) {
        const status = score / total >= AUTO_PASS ? 'approved' : 'failed'
        db.prepare(`
          INSERT INTO winter_homework (user_id, task_key, kind, title, answers, score, total, status, submitted_at, reviewed_at)
          VALUES (?, ?, 'auto', ?, '[]', ?, ?, ?, ?, ?)
          ON CONFLICT(user_id, task_key) DO UPDATE SET
            title = excluded.title, score = excluded.score, total = excluded.total,
            status = excluded.status, submitted_at = excluded.submitted_at, reviewed_at = excluded.reviewed_at
        `).run(req.student.id, key, title, score, total, status, now, now)
      }
      return res.json(mapRow(db.prepare('SELECT * FROM winter_homework WHERE user_id = ? AND task_key = ?').get(req.student.id, key)))
    }

    const { answers } = req.body || {}
    if (!Array.isArray(answers) || !answers.length || answers.length > MAX_ANSWERS) {
      return res.status(400).json({ message: 'Нет ответов' })
    }
    const clean = []
    for (const item of answers) {
      const id = String(item?.id || '').slice(0, 40)
      const question = String(item?.question || '').trim()
      // У кода значимы отступы — обрезаем только хвост
      const answer = String(item?.answer || '').replace(/\s+$/, '')
      const kind = ['code', 'sql'].includes(item?.kind) ? item.kind : 'text'
      if (!id || !question) return res.status(400).json({ message: 'Некорректный вопрос в работе' })
      if (answer.length > MAX_ANSWER_LENGTH) return res.status(400).json({ message: 'Один из ответов слишком длинный' })
      clean.push({ id, question: question.slice(0, 3000), answer, kind })
    }
    // Пустые ответы разрешены, но совсем пустую работу не принимаем
    if (!clean.some(a => a.answer.trim())) {
      return res.status(400).json({ message: 'Ответь хотя бы на один вопрос' })
    }
    if (existing?.kind === 'auto') return res.status(409).json({ message: 'Это задание — тест с автопроверкой' })
    if (existing?.status === 'approved') {
      return res.status(409).json({ message: 'Работа уже принята — менять её не нужно' })
    }

    db.prepare(`
      INSERT INTO winter_homework (user_id, task_key, kind, title, answers, status, comment, reviewer, submitted_at, reviewed_at)
      VALUES (?, ?, 'quiz', ?, ?, 'submitted', NULL, NULL, ?, NULL)
      ON CONFLICT(user_id, task_key) DO UPDATE SET
        title        = excluded.title,
        answers      = excluded.answers,
        status       = 'submitted',
        comment      = NULL,
        reviewer     = NULL,
        submitted_at = excluded.submitted_at,
        reviewed_at  = NULL
    `).run(req.student.id, key, title, JSON.stringify(clean), now)

    res.json(mapRow(db.prepare('SELECT * FROM winter_homework WHERE user_id = ? AND task_key = ?').get(req.student.id, key)))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// GET /api/winter/calls/mine — созвоны для календаря лагеря (личные, общие, групповые по направлению, математика, английский)
router.get('/calls/mine', requireWinterStudent, (req, res) => {
  try {
    const dir = req.student.winter_direction || null
    const rows = db.prepare(`
      SELECT * FROM winter_mentor_calls
       WHERE (type = 'personal' AND user_id = ?)
          OR type IN ('general', 'math', 'english')
          OR (type IN ('group_ml', 'group_backend', 'group_security') AND ? IS NOT NULL AND direction = ?)
       ORDER BY date, time
    `).all(req.student.id, dir, dir)
    res.json(rows.map(mapCall))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

function mapCall(row) {
  return {
    id: row.id, type: row.type || 'personal', mentor: row.mentor, direction: row.direction, date: row.date, time: row.time,
    duration: row.duration, topic: row.topic || '', link: row.link || '',
  }
}

// ── Админ ───────────────────────────────────────────────────────────────────
// Ментор видит только студентов своего направления. scopeDir(req): null — без ограничений
// (главный админ и проверяющий), иначе направление ментора. Ментор без направления в
// настройках не видит никого.

function scopeDir(req) {
  if (req.user.scope !== 'mentor') return null
  return mentorDirection(req.user) || '__none__'
}

function canSeeStudent(req, direction) {
  const dir = scopeDir(req)
  return !dir || dir === direction
}

const ADMIN_SELECT = `
  SELECT h.*, u.nickname, u.name, u.winter_direction
    FROM winter_homework h
    JOIN users u ON u.id = h.user_id`

function mapAdminRow(row) {
  return {
    ...mapRow(row),
    user: { id: row.user_id, nickname: row.nickname, name: row.name },
    direction: row.winter_direction || null,
    directionName: DIRECTION_NAMES[row.winter_direction] || 'Без направления',
  }
}

// GET /api/winter/admin/homework — работы на проверку (тесты с автопроверкой сюда не попадают)
router.get('/admin/homework', requireWinterReview, (req, res) => {
  try {
    const dir = scopeDir(req)
    const userId = Number(req.query.user) || null
    const rows = db.prepare(`${ADMIN_SELECT} WHERE h.kind = 'quiz'
      AND (? IS NULL OR u.winter_direction = ?) AND (? IS NULL OR h.user_id = ?)
      ORDER BY CASE h.status WHEN 'submitted' THEN 0 WHEN 'rework' THEN 1 ELSE 2 END, h.submitted_at DESC`).all(dir, dir, userId, userId)
    // В списке ответы не нужны — только их число
    res.json(rows.map(r => {
      const item = mapAdminRow(r)
      item.answersCount = item.answers.length
      item.answeredCount = item.answers.filter(a => a.answer).length
      delete item.answers
      return item
    }))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// GET /api/winter/admin/homework/:id — работа целиком
router.get('/admin/homework/:id', requireWinterReview, (req, res) => {
  try {
    const row = db.prepare(`${ADMIN_SELECT} WHERE h.id = ?`).get(req.params.id)
    if (!row || !canSeeStudent(req, row.winter_direction)) return res.status(404).json({ message: 'Работа не найдена' })
    res.json(mapAdminRow(row))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// PATCH /api/winter/admin/homework/:id — принять или вернуть с правками
router.patch('/admin/homework/:id', requireWinterReview, (req, res) => {
  try {
    const { status, comment } = req.body
    if (!['approved', 'rework'].includes(status)) return res.status(400).json({ message: 'Неизвестный статус' })
    if (status === 'rework' && !String(comment || '').trim()) {
      return res.status(400).json({ message: 'К правкам нужен комментарий — иначе непонятно, что исправлять' })
    }
    const row = db.prepare(`${ADMIN_SELECT} WHERE h.id = ?`).get(req.params.id)
    if (!row || !canSeeStudent(req, row.winter_direction)) return res.status(404).json({ message: 'Работа не найдена' })
    if (row.kind !== 'quiz') return res.status(400).json({ message: 'Тесты с автопроверкой не проверяются вручную' })

    db.prepare('UPDATE winter_homework SET status = ?, comment = ?, reviewer = ?, reviewed_at = ? WHERE id = ?')
      .run(status, status === 'rework' ? String(comment).trim() : null, req.user.username || null, new Date().toISOString(), row.id)

    const parts = splitKey(row.task_key) || { module: '' }
    const where = `Зимний лагерь · ${moduleName(parts.module)}: «${taskTitle(row)}»`
    notify({
      userId: row.user_id,
      type: status === 'approved' ? 'hw_approved' : 'hw_rework',
      preview: status === 'approved'
        ? `${where} — проверено и принято`
        : `${where} — есть правки, посмотри комментарий и отправь снова`,
      link: taskLink(row.task_key),
    })

    res.json(mapAdminRow(db.prepare(`${ADMIN_SELECT} WHERE h.id = ?`).get(row.id)))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// GET /api/winter/admin/students — студенты зимнего лагеря и их прогресс по домашним заданиям.
// total — сколько заданий в программе направления (по снимку заданий из фронтенда).
router.get('/admin/students', requireWinterReview, (req, res) => {
  try {
    // Обязательные задания программы направления — посчитаны при сборке снимка
    const totals = manifest.totals || {}
    const dir = scopeDir(req)
    const users = db.prepare(`
      SELECT id, nickname, name, winter_direction FROM users
       WHERE is_winter_camp_2027 = 1 AND (? IS NULL OR winter_direction = ?) ORDER BY nickname COLLATE NOCASE
    `).all(dir, dir)
    const works = db.prepare(`
      SELECT h.user_id, h.task_key, h.status, h.submitted_at
        FROM winter_homework h JOIN users u ON u.id = h.user_id
       WHERE u.is_winter_camp_2027 = 1
    `).all()
    const byUser = new Map(users.map(u => [u.id, { sent: 0, approved: 0, bonus: 0, pending: 0, rework: 0, lastAt: null }]))
    for (const w of works) {
      const s = byUser.get(w.user_id)
      if (!s || (Object.keys(manifest.tasks).length && !Object.hasOwn(manifest.tasks, w.task_key))) continue
      s.sent += 1
      // В счёт программы идут обязательные задания; принятые главы «по желанию» — отдельно
      const required = manifest.tasks[w.task_key]?.required !== false
      if (w.status === 'approved') s[required ? 'approved' : 'bonus'] += 1
      else if (w.status === 'submitted') s.pending += 1
      else if (w.status === 'rework' || w.status === 'failed') s.rework += 1
      if (w.submitted_at && (!s.lastAt || w.submitted_at > s.lastAt)) s.lastAt = w.submitted_at
    }
    const list = users.map(u => ({
      id: u.id,
      nickname: u.nickname,
      name: u.name,
      direction: u.winter_direction || null,
      directionName: DIRECTION_NAMES[u.winter_direction] || null,
      ...byUser.get(u.id),
      total: totals[u.winter_direction] || 0,
    }))
    // Сначала те, чьи работы ждут проверки
    list.sort((a, b) => b.pending - a.pending)
    res.json(list)
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// GET /api/winter/admin/students/:id — студент: его работы и личные созвоны
router.get('/admin/students/:id', requireWinterReview, (req, res) => {
  try {
    const u = db.prepare('SELECT id, nickname, name, winter_direction FROM users WHERE id = ? AND is_winter_camp_2027 = 1').get(req.params.id)
    if (!u || !canSeeStudent(req, u.winter_direction)) return res.status(404).json({ message: 'Студент не найден' })
    const works = db.prepare(`${ADMIN_SELECT} WHERE h.user_id = ?
      ORDER BY CASE h.status WHEN 'submitted' THEN 0 WHEN 'rework' THEN 1 WHEN 'failed' THEN 2 ELSE 3 END, h.submitted_at DESC`).all(u.id)
      .map(r => {
        const item = mapAdminRow(r)
        item.answersCount = item.answers.length
        item.answeredCount = item.answers.filter(a => a.answer).length
        delete item.answers
        return item
      })
    const calls = db.prepare('SELECT * FROM winter_mentor_calls WHERE user_id = ? ORDER BY date, time').all(u.id).map(mapCall)
    res.json({
      id: u.id, nickname: u.nickname, name: u.name,
      direction: u.winter_direction || null, directionName: DIRECTION_NAMES[u.winter_direction] || null,
      total: (manifest.totals || {})[u.winter_direction] || 0,
      works, calls,
    })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// ── Личные созвоны ментора со студентами ────────────────────────────────────

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const CALL_TYPES = new Set(['general', 'group_ml', 'group_backend', 'group_security', 'math', 'english', 'personal'])
const GROUP_CALL_DIR = { group_ml: 'ml', group_backend: 'backend', group_security: 'security' }
const CALL_TYPE_LABEL = {
  general: 'общая лекция',
  group_ml: 'групповой созвон · ML',
  group_backend: 'групповой созвон · Backend',
  group_security: 'групповой созвон · ИБ',
  math: 'занятие по математике',
  english: 'занятие по английскому',
  personal: 'личный созвон с ментором',
}

const CALL_SELECT = `
  SELECT c.*, u.nickname, u.name, u.winter_direction
    FROM winter_mentor_calls c
    LEFT JOIN users u ON u.id = c.user_id`

function mapAdminCall(row) {
  return {
    ...mapCall(row),
    user: row.user_id ? { id: row.user_id, nickname: row.nickname, name: row.name } : null,
    studentDirection: row.winter_direction || null,
  }
}

function callWhen(row) {
  const [y, m, d] = row.date.split('-')
  return `${d}.${m} в ${row.time} МСК`
}

// GET /api/winter/admin/calls — ментор видит свои личные созвоны, общие и созвоны своего направления;
// главный админ и проверяющий — все
router.get('/admin/calls', requireWinterReview, (req, res) => {
  try {
    if (req.user.scope === 'mentor') {
      const dir = mentorDirection(req.user)
      const rows = db.prepare(`
        ${CALL_SELECT}
         WHERE c.mentor = ?
            OR c.type IN ('general', 'math', 'english')
            OR (c.type IN ('group_ml', 'group_backend', 'group_security') AND ? IS NOT NULL AND c.direction = ?)
         ORDER BY c.date, c.time
      `).all(req.user.username, dir, dir)
      return res.json(rows.map(mapAdminCall))
    }
    const rows = db.prepare(`${CALL_SELECT} ORDER BY c.date, c.time`).all()
    res.json(rows.map(mapAdminCall))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// POST /api/winter/admin/calls — добавить созвон (общая лекция, групповой направления, математика, английский или личный)
router.post('/admin/calls', requireWinterReview, (req, res) => {
  try {
    const type = CALL_TYPES.has(req.body?.type) ? req.body.type : 'personal'
    const { userId, date, time } = req.body || {}
    const duration = Number(req.body?.duration) || 30
    const topic = String(req.body?.topic || '').trim().slice(0, 300)
    const link = String(req.body?.link || '').trim().slice(0, 500)
    if (!DATE_RE.test(String(date)) || Number.isNaN(Date.parse(date))) return res.status(400).json({ message: 'Укажи дату' })
    if (!TIME_RE.test(String(time))) return res.status(400).json({ message: 'Укажи время в формате ЧЧ:ММ' })
    if (!Number.isInteger(duration) || duration < 10 || duration > 240) return res.status(400).json({ message: 'Длительность — от 10 до 240 минут' })
    if (link && !/^https?:\/\//i.test(link)) return res.status(400).json({ message: 'Ссылка должна начинаться с http:// или https://' })
    if (type !== 'personal' && !topic) return res.status(400).json({ message: 'Укажи название созвона' })

    let targetUser = null
    let direction = GROUP_CALL_DIR[type] || null
    if (type === 'personal') {
      targetUser = db.prepare('SELECT id, winter_direction FROM users WHERE id = ? AND is_winter_camp_2027 = 1').get(Number(userId))
      if (!targetUser || !canSeeStudent(req, targetUser.winter_direction)) return res.status(404).json({ message: 'Студент не найден' })
      direction = mentorDirection(req.user) || targetUser.winter_direction || null
    } else if (req.user.scope === 'mentor') {
      const mDir = mentorDirection(req.user)
      if (direction && direction !== mDir) return res.status(403).json({ message: 'Нельзя создавать созвон для другого направления' })
    }

    const info = db.prepare(`
      INSERT INTO winter_mentor_calls (type, mentor, direction, user_id, date, time, duration, topic, link, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(type, req.user.username, direction, targetUser ? targetUser.id : null, date, time, duration, topic, link, new Date().toISOString())
    const row = db.prepare(`${CALL_SELECT} WHERE c.id = ?`).get(info.lastInsertRowid)

    const preview = `Зимний лагерь · ${CALL_TYPE_LABEL[type]} ${callWhen(row)}${topic ? ` — ${topic}` : ''}`
    if (targetUser) {
      notify({ userId: targetUser.id, type: 'mentor_call', preview, link: '/winter-camp#calendar' })
    } else if (direction) {
      const students = db.prepare('SELECT id FROM users WHERE is_winter_camp_2027 = 1 AND winter_direction = ?').all(direction)
      for (const st of students) notify({ userId: st.id, type: 'mentor_call', preview, link: '/winter-camp#calendar' })
    } else {
      const students = db.prepare('SELECT id FROM users WHERE is_winter_camp_2027 = 1').all()
      for (const st of students) notify({ userId: st.id, type: 'mentor_call', preview, link: '/winter-camp#calendar' })
    }

    res.status(201).json(mapAdminCall(row))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// DELETE /api/winter/admin/calls/:id — отменить созвон. Ментор отменяет только свои.
router.delete('/admin/calls/:id', requireWinterReview, (req, res) => {
  try {
    const row = db.prepare(`${CALL_SELECT} WHERE c.id = ?`).get(req.params.id)
    if (!row || (req.user.scope === 'mentor' && row.mentor !== req.user.username)) {
      return res.status(404).json({ message: 'Созвон не найден' })
    }
    db.prepare('DELETE FROM winter_mentor_calls WHERE id = ?').run(row.id)
    if (row.user_id) {
      notify({
        userId: row.user_id,
        type: 'mentor_call_cancel',
        preview: `Зимний лагерь · созвон с ментором ${callWhen(row)} отменён`,
        link: '/winter-camp#calendar',
      })
    }
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// ── Студенты зимы (карточки: логин, Telegram, описание, заметки, аватар) ───

function mapRosterRow(u) {
  return {
    id: u.id,
    nickname: u.nickname,
    name: u.name || '',
    avatarUrl: u.avatar_url || '',
    direction: u.winter_direction || null,
    directionName: DIRECTION_NAMES[u.winter_direction] || null,
    telegram: u.winter_telegram || '',
    summary: u.winter_summary || '',
    notes: u.winter_notes || '',
    vip: Boolean(u.winter_vip),
  }
}

// GET /api/winter/admin/roster — карточки всех учеников зимнего лагеря
router.get('/admin/roster', requireAdmin, (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT id, nickname, name, avatar_url, winter_direction,
             winter_telegram, winter_summary, winter_notes, winter_vip
        FROM users
       WHERE is_winter_camp_2027 = 1
       ORDER BY winter_vip DESC, nickname COLLATE NOCASE
    `).all()
    res.json(rows.map(mapRosterRow))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// PATCH /api/winter/admin/roster/:id — обновить Telegram, описание, заметку и/или VIP-статус
router.patch('/admin/roster/:id', requireAdmin, (req, res) => {
  try {
    const u = db.prepare(`
      SELECT id, winter_telegram, winter_summary, winter_notes, winter_vip
        FROM users WHERE id = ? AND is_winter_camp_2027 = 1
    `).get(req.params.id)
    if (!u) return res.status(404).json({ message: 'Студент не найден' })
    const telegram = req.body?.telegram !== undefined ? String(req.body.telegram).trim().slice(0, 100) : (u.winter_telegram || '')
    const summary = req.body?.summary !== undefined ? String(req.body.summary).trim().slice(0, 500) : (u.winter_summary || '')
    const notes = req.body?.notes !== undefined ? String(req.body.notes).slice(0, 50000) : (u.winter_notes || '')
    const vip = req.body?.vip !== undefined ? (req.body.vip ? 1 : 0) : (u.winter_vip ? 1 : 0)
    db.prepare(`
      UPDATE users
         SET winter_telegram = ?, winter_summary = ?, winter_notes = ?, winter_vip = ?
       WHERE id = ?
    `).run(telegram, summary, notes, vip, u.id)
    const updated = db.prepare(`
      SELECT id, nickname, name, avatar_url, winter_direction,
             winter_telegram, winter_summary, winter_notes, winter_vip
        FROM users WHERE id = ?
    `).get(u.id)
    res.json(mapRosterRow(updated))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// ── Личный планировщик (только главный админ) ─────────────────────────────

function mapPlannerRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    done: Boolean(row.done),
    doneAt: row.done_at || null,
    createdAt: row.created_at,
  }
}

router.get('/admin/planner', requireAdmin, (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT * FROM winter_planner_tasks
       ORDER BY done ASC, COALESCE(done_at, created_at) DESC, id DESC
    `).all()
    res.json(rows.map(mapPlannerRow))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.post('/admin/planner', requireAdmin, (req, res) => {
  try {
    const title = String(req.body?.title || '').trim().slice(0, 300)
    const description = String(req.body?.description || '').trim().slice(0, 5000)
    if (!title) return res.status(400).json({ message: 'Укажи название задачи' })
    const now = new Date().toISOString()
    const info = db.prepare(`
      INSERT INTO winter_planner_tasks (title, description, done, done_at, created_at)
      VALUES (?, ?, 0, NULL, ?)
    `).run(title, description, now)
    const row = db.prepare('SELECT * FROM winter_planner_tasks WHERE id = ?').get(info.lastInsertRowid)
    res.status(201).json(mapPlannerRow(row))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.patch('/admin/planner/:id', requireAdmin, (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM winter_planner_tasks WHERE id = ?').get(req.params.id)
    if (!row) return res.status(404).json({ message: 'Задача не найдена' })
    const title = req.body?.title !== undefined ? String(req.body.title).trim().slice(0, 300) : row.title
    if (!title) return res.status(400).json({ message: 'Название не может быть пустым' })
    const description = req.body?.description !== undefined ? String(req.body.description).trim().slice(0, 5000) : row.description
    let done = row.done
    let doneAt = row.done_at
    if (req.body?.done !== undefined) {
      done = req.body.done ? 1 : 0
      doneAt = done ? new Date().toISOString() : null
    }
    db.prepare(`
      UPDATE winter_planner_tasks
         SET title = ?, description = ?, done = ?, done_at = ?
       WHERE id = ?
    `).run(title, description, done, doneAt, row.id)
    res.json(mapPlannerRow(db.prepare('SELECT * FROM winter_planner_tasks WHERE id = ?').get(row.id)))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.delete('/admin/planner/:id', requireAdmin, (req, res) => {
  try {
    const info = db.prepare('DELETE FROM winter_planner_tasks WHERE id = ?').run(req.params.id)
    if (!info.changes) return res.status(404).json({ message: 'Задача не найдена' })
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// ── Записи встреч (студенты читают, главный админ управляет) ──────────────

function parseVideoUrls(raw) {
  return String(raw || '')
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean)
}

function mapRecordingRow(row) {
  const videoUrls = parseVideoUrls(row.video_url)
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    date: row.date || '',
    videoUrl: row.video_url,
    videoUrls,
    createdAt: row.created_at,
  }
}

router.get('/recordings', requireWinterStudent, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM winter_recordings ORDER BY date DESC, id DESC').all()
    res.json(rows.map(mapRecordingRow))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.get('/recordings/:id', requireWinterStudent, (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM winter_recordings WHERE id = ?').get(req.params.id)
    if (!row) return res.status(404).json({ message: 'Запись не найдена' })
    res.json(mapRecordingRow(row))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.get('/admin/recordings', requireAdmin, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM winter_recordings ORDER BY date DESC, id DESC').all()
    res.json(rows.map(mapRecordingRow))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.post('/admin/recordings', requireAdmin, (req, res) => {
  try {
    const title = String(req.body?.title || '').trim().slice(0, 300)
    const description = String(req.body?.description || '').trim().slice(0, 5000)
    const date = String(req.body?.date || '').trim().slice(0, 40)
    const urls = parseVideoUrls(req.body?.videoUrl)
    const videoUrl = urls.join('\n').slice(0, 2000)
    if (!title) return res.status(400).json({ message: 'Укажи название встречи' })
    if (!urls.length || !urls.every(u => /^https?:\/\//i.test(u))) {
      return res.status(400).json({ message: 'Каждая ссылка на видео должна начинаться с http:// или https://' })
    }
    const now = new Date().toISOString()
    const info = db.prepare(`
      INSERT INTO winter_recordings (title, description, date, video_url, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(title, description, date, videoUrl, now)
    const row = db.prepare('SELECT * FROM winter_recordings WHERE id = ?').get(info.lastInsertRowid)
    res.status(201).json(mapRecordingRow(row))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.patch('/admin/recordings/:id', requireAdmin, (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM winter_recordings WHERE id = ?').get(req.params.id)
    if (!row) return res.status(404).json({ message: 'Запись не найдена' })
    const title = req.body?.title !== undefined ? String(req.body.title).trim().slice(0, 300) : row.title
    const description = req.body?.description !== undefined ? String(req.body.description).trim().slice(0, 5000) : row.description
    const date = req.body?.date !== undefined ? String(req.body.date).trim().slice(0, 40) : row.date
    const rawVideo = req.body?.videoUrl !== undefined ? req.body.videoUrl : row.video_url
    const urls = parseVideoUrls(rawVideo)
    const videoUrl = urls.join('\n').slice(0, 2000)
    if (!title) return res.status(400).json({ message: 'Название не может быть пустым' })
    if (!urls.length || !urls.every(u => /^https?:\/\//i.test(u))) {
      return res.status(400).json({ message: 'Каждая ссылка на видео должна начинаться с http:// или https://' })
    }
    db.prepare(`
      UPDATE winter_recordings
         SET title = ?, description = ?, date = ?, video_url = ?
       WHERE id = ?
    `).run(title, description, date, videoUrl, row.id)
    res.json(mapRecordingRow(db.prepare('SELECT * FROM winter_recordings WHERE id = ?').get(row.id)))
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

router.delete('/admin/recordings/:id', requireAdmin, (req, res) => {
  try {
    const info = db.prepare('DELETE FROM winter_recordings WHERE id = ?').run(req.params.id)
    if (!info.changes) return res.status(404).json({ message: 'Запись не найдена' })
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

module.exports = router
