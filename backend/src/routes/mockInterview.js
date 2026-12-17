'use strict'
const router = require('express').Router()
const multer = require('multer')
const db = require('../db')
const { verifyToken } = require('../middleware/auth')
const {
  DIFFICULTIES,
  SECTION_ORDER,
  getCatalog,
  pickQuestions,
  getQuestionById,
} = require('../mockInterview/questionBank')

const WORKER_URL = (process.env.MOCK_WORKER_URL || 'http://127.0.0.1:3002').replace(/\/+$/, '')
const WORKER_SECRET = process.env.MOCK_WORKER_SECRET || ''
const STT_URL = (process.env.MOCK_STT_URL || '').trim()
const STT_API_KEY = process.env.MOCK_STT_API_KEY || ''
const STT_MODEL = process.env.MOCK_STT_MODEL || 'whisper-1'

// Аудио хранится ТОЛЬКО в оперативной памяти на время транскрибации и сразу очищается
const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
})

// Краткоживущие метаданные активных задач (без текстов ответов пользователя!)
const jobMeta = new Map()       // jobId -> { userId, track, selectedSections, selectedDifficulties, durationSec, saved, createdAt }
const activeJobByUser = new Map() // userId -> jobId (per-user rate limit: не более 1 активной оценки)

setInterval(() => {
  const now = Date.now()
  for (const [id, meta] of jobMeta.entries()) {
    if (now - meta.createdAt > 20 * 60 * 1000) {
      jobMeta.delete(id)
      if (activeJobByUser.get(meta.userId) === id) {
        activeJobByUser.delete(meta.userId)
      }
    }
  }
}, 60 * 1000).unref()

function workerHeaders() {
  const h = { 'Content-Type': 'application/json' }
  if (WORKER_SECRET) h['X-Worker-Secret'] = WORKER_SECRET
  return h
}

async function fetchWorker(pathname, options = {}, timeoutMs = 10000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${WORKER_URL}${pathname}`, {
      ...options,
      headers: { ...workerHeaders(), ...(options.headers || {}) },
      signal: controller.signal,
    })
    const data = await res.json().catch(() => ({}))
    return { ok: res.ok, status: res.status, data }
  } finally {
    clearTimeout(timer)
  }
}

router.use(verifyToken)

// GET /api/mock-interview/catalog — направления, темы, сложности и статус воркера
router.get('/catalog', async (req, res) => {
  const catalog = getCatalog()
  let workerStatus = { online: false, model: null, queued: 0 }
  try {
    const h = await fetchWorker('/health', { method: 'GET' }, 1500)
    if (h.ok) {
      workerStatus = {
        online: true,
        model: h.data.model || 'Qwen2.5-7B-Instruct',
        queued: h.data.queued || 0,
        circuitBreaker: h.data.circuitBreaker?.state || 'closed',
      }
    }
  } catch {
    // Воркер недоступен — каталог всё равно отдаём, основной API не падает
  }
  res.json({
    ...catalog,
    sttServerAvailable: Boolean(STT_URL),
    workerStatus,
  })
})

// POST /api/mock-interview/start — сгенерировать набор вопросов по фильтрам
router.post('/start', (req, res) => {
  try {
    const track = String(req.body?.track || 'python')
    if (track !== 'python') {
      return res.status(400).json({ message: 'Пока доступно только направление Python' })
    }

    const rawSections = Array.isArray(req.body?.sections) ? req.body.sections : SECTION_ORDER
    const rawDiffs = Array.isArray(req.body?.difficulties) ? req.body.difficulties : DIFFICULTIES
    const sections = rawSections.filter(s => SECTION_ORDER.includes(s))
    const difficulties = rawDiffs.filter(d => DIFFICULTIES.includes(d))

    if (!sections.length) {
      return res.status(400).json({ message: 'Выберите хотя бы одну тему Python' })
    }
    if (!difficulties.length) {
      return res.status(400).json({ message: 'Выберите хотя бы один уровень сложности' })
    }

    const count = Math.max(1, Math.min(30, Number(req.body?.count) || 10))
    const picked = pickQuestions({ sections, difficulties, count })

    if (!picked.questions.length) {
      return res.status(400).json({ message: 'По выбранным фильтрам не найдено ни одного вопроса' })
    }

    res.json({
      track,
      selectedSections: sections,
      selectedDifficulties: difficulties,
      totalMatching: picked.totalMatching,
      maxAnswerSeconds: 300,
      questions: picked.questions,
    })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// POST /api/mock-interview/transcribe — опциональный серверный STT (Whisper) без сохранения аудио на диск
router.post('/transcribe', (req, res) => {
  if (!STT_URL) {
    return res.status(503).json({
      message: 'Серверное распознавание речи не настроено. Используйте Chrome/Edge/Safari с голосовым вводом браузера.',
    })
  }
  audioUpload.single('audio')(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message })
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'Аудиофайл не передан' })
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 35000)
    try {
      const form = new FormData()
      const blob = new Blob([req.file.buffer], { type: req.file.mimetype || 'audio/webm' })
      form.append('file', blob, 'answer.webm')
      form.append('model', STT_MODEL)
      form.append('language', 'ru')

      const headers = {}
      if (STT_API_KEY) headers.Authorization = `Bearer ${STT_API_KEY}`

      const sttRes = await fetch(STT_URL, { method: 'POST', headers, body: form, signal: controller.signal })
      const sttData = await sttRes.json().catch(() => ({}))
      if (!sttRes.ok) {
        return res.status(502).json({ message: sttData.message || 'Ошибка сервиса распознавания речи' })
      }
      res.json({ text: String(sttData.text || '').trim() })
    } catch {
      res.status(503).json({ message: 'Сервис распознавания речи временно недоступен' })
    } finally {
      clearTimeout(timer)
      // Явно освобождаем буфер аудио из памяти
      if (req.file) req.file.buffer = null
    }
  })
})

// POST /api/mock-interview/submit — отправить текстовые ответы в изолированный воркер на оценку
router.post('/submit', async (req, res) => {
  const userId = req.user.id

  // Ограничение: 1 активная проверка на пользователя одновременно
  const existingJobId = activeJobByUser.get(userId)
  if (existingJobId && jobMeta.has(existingJobId)) {
    const existingMeta = jobMeta.get(existingJobId)
    if (!existingMeta.saved && Date.now() - existingMeta.createdAt < 5 * 60 * 1000) {
      return res.status(429).json({
        message: 'Ваше предыдущее собеседование ещё проверяется. Дождитесь результата.',
        jobId: existingJobId,
      })
    }
  }

  const { track = 'python', selectedSections = [], selectedDifficulties = [], durationSec = 0, answers } = req.body || {}
  if (!Array.isArray(answers) || answers.length === 0 || answers.length > 30) {
    return res.status(400).json({ message: 'Передайте от 1 до 30 ответов для проверки' })
  }

  // Обогащаем вопросы эталонами строго из серверного банка (клиент не может подменить эталон)
  const items = []
  for (const a of answers) {
    const q = getQuestionById(a.questionId)
    if (!q) {
      return res.status(400).json({ message: `Вопрос #${a.questionId} не найден в банке` })
    }
    const answerText = a.skipped ? '' : String(a.answerText || '').trim().slice(0, 12000)
    items.push({
      questionId: q.id,
      section: q.section,
      topic: q.topic,
      difficulty: q.difficulty,
      question: q.question,
      referenceAnswer: q.answer,
      referenceExample: q.example || null,
      skipped: Boolean(a.skipped) || !answerText,
      candidateAnswer: answerText,
    })
  }

  try {
    const w = await fetchWorker('/evaluate', {
      method: 'POST',
      body: JSON.stringify({ userId, items }),
    }, 10000)

    if (!w.ok) {
      return res.status(w.status === 503 ? 503 : 502).json({
        message: w.data?.message || 'Сервис оценки перегружен или недоступен. Попробуйте позже.',
      })
    }

    const jobId = w.data.jobId
    const safeSections = Array.isArray(selectedSections)
      ? selectedSections.filter(s => SECTION_ORDER.includes(s))
      : Array.from(new Set(items.map(i => i.section)))
    const safeDiffs = Array.isArray(selectedDifficulties)
      ? selectedDifficulties.filter(d => DIFFICULTIES.includes(d))
      : Array.from(new Set(items.map(i => i.difficulty)))

    jobMeta.set(jobId, {
      userId,
      track: String(track || 'python'),
      selectedSections: safeSections,
      selectedDifficulties: safeDiffs,
      questionCount: items.length,
      durationSec: Math.max(0, Math.min(36000, Math.round(Number(durationSec) || 0))),
      saved: false,
      historyId: null,
      createdAt: Date.now(),
    })
    activeJobByUser.set(userId, jobId)

    res.status(202).json({
      jobId,
      status: w.data.status || 'queued',
      position: w.data.position || 0,
      total: items.length,
    })
  } catch {
    res.status(503).json({
      message: 'Сервис оценки (Mock Worker) временно недоступен. Запустите изолированный воркер и локальную LLM.',
    })
  }
})

// GET /api/mock-interview/jobs/:jobId — статус проверки и сохранение итоговой статистики в историю
router.get('/jobs/:jobId', async (req, res) => {
  const jobId = String(req.params.jobId || '')
  const meta = jobMeta.get(jobId)
  if (!meta) {
    return res.status(404).json({ message: 'Задача оценки не найдена или истекла' })
  }
  if (meta.userId !== req.user.id) {
    return res.status(403).json({ message: 'Нет доступа к этой задаче оценки' })
  }

  try {
    const w = await fetchWorker(`/jobs/${encodeURIComponent(jobId)}`, { method: 'GET' }, 8000)
    if (!w.ok) {
      return res.status(w.status).json({ message: w.data?.message || 'Не удалось получить статус проверки' })
    }

    const payload = w.data

    if (payload.status === 'done' && payload.result && !meta.saved) {
      const r = payload.result
      const now = new Date().toISOString()
      const info = db.prepare(`
        INSERT INTO mock_interview_history (
          user_id, track, selected_sections, selected_difficulties,
          question_count, answered_count, skipped_count,
          total_score, max_score, score_pct, duration_sec,
          model_name, section_breakdown, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        meta.userId,
        meta.track,
        JSON.stringify(meta.selectedSections),
        JSON.stringify(meta.selectedDifficulties),
        meta.questionCount,
        r.answeredCount,
        r.skippedCount,
        r.totalScore,
        r.maxScore,
        r.scorePct,
        meta.durationSec,
        r.modelName || '',
        JSON.stringify(r.sectionBreakdown || []),
        now
      )
      meta.saved = true
      meta.historyId = info.lastInsertRowid
      if (activeJobByUser.get(meta.userId) === jobId) {
        activeJobByUser.delete(meta.userId)
      }
    } else if (payload.status === 'failed') {
      if (activeJobByUser.get(meta.userId) === jobId) {
        activeJobByUser.delete(meta.userId)
      }
    }

    res.json({
      ...payload,
      historyId: meta.historyId,
    })
  } catch {
    res.status(503).json({ message: 'Потеряна связь с сервисом оценки' })
  }
})

// GET /api/mock-interview/history — история собеседований и динамика пользователя (без текстов ответов)
router.get('/history', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT
        id, track, selected_sections, selected_difficulties,
        question_count, answered_count, skipped_count,
        total_score, max_score, score_pct, duration_sec,
        model_name, section_breakdown, created_at
      FROM mock_interview_history
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 50
    `).all(req.user.id)

    const items = rows.map(r => ({
      id: r.id,
      track: r.track,
      selectedSections: safeParse(r.selected_sections, []),
      selectedDifficulties: safeParse(r.selected_difficulties, []),
      questionCount: r.question_count,
      answeredCount: r.answered_count,
      skippedCount: r.skipped_count,
      totalScore: r.total_score,
      maxScore: r.max_score,
      scorePct: r.score_pct,
      durationSec: r.duration_sec,
      modelName: r.model_name,
      sectionBreakdown: safeParse(r.section_breakdown, []),
      createdAt: r.created_at,
    }))

    const totalSessions = items.length
    const bestPct = totalSessions ? Math.max(...items.map(i => i.scorePct)) : 0
    const avgPct = totalSessions ? Math.round(items.reduce((s, i) => s + i.scorePct, 0) / totalSessions) : 0
    const lastPct = totalSessions ? items[0].scorePct : null
    const prevPct = totalSessions > 1 ? items[1].scorePct : null
    const deltaPct = lastPct !== null && prevPct !== null ? lastPct - prevPct : null

    // Динамика по времени (от старых к новым, до 15 точек)
    const trend = items.slice(0, 15).reverse().map((it, idx) => ({
      n: idx + 1,
      id: it.id,
      pct: it.scorePct,
      totalScore: it.totalScore,
      maxScore: it.maxScore,
      createdAt: it.createdAt,
    }))

    // Сводка по разделам за всю историю
    const secAcc = new Map()
    for (const it of items) {
      for (const sb of it.sectionBreakdown) {
        let cur = secAcc.get(sb.section)
        if (!cur) {
          cur = { section: sb.section, score: 0, maxScore: 0, count: 0 }
          secAcc.set(sb.section, cur)
        }
        cur.score += sb.score || 0
        cur.maxScore += sb.maxScore || 0
        cur.count += sb.count || 0
      }
    }
    const sectionStats = Array.from(secAcc.values())
      .map(s => ({ ...s, pct: s.maxScore > 0 ? Math.round((s.score / s.maxScore) * 100) : 0 }))
      .sort((a, b) => a.pct - b.pct)

    res.json({
      summary: { totalSessions, bestPct, avgPct, lastPct, deltaPct },
      trend,
      sectionStats,
      items,
    })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

function safeParse(str, fallback) {
  try { return JSON.parse(str) } catch { return fallback }
}

module.exports = router
