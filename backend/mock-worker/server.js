'use strict'
/**
 * Изолированный воркер оценки мок-собеседований (отдельный процесс от основного Express API).
 *
 * Архитектурные гарантии:
 * 1. Ограниченная очередь (MAX_QUEUE) + семафор конкурентности (CONCURRENCY) — GPU не уходит в OOM под нагрузкой.
 * 2. Backpressure: при переполнении очереди возвращается 503 с Retry-After.
 * 3. Zero-Retention: тексты ответов кандидата держатся только в RAM на время прогона LLM и немедленно обнуляются
 *    после получения вердикта; сами результаты живут в памяти только RESULT_TTL_MS (15 минут).
 * 4. Изоляция отказов: падение или задержка локальной LLM (Qwen2.5-7B-Instruct) никак не влияет на основной сайт.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })

const express = require('express')
const crypto = require('crypto')
const { LLM_BASE_URL, LLM_MODEL, ALLOW_DEV_FALLBACK, getBreakerState, evaluateOne } = require('./evaluator')

const PORT = Number(process.env.MOCK_WORKER_PORT || 3002)
const HOST = process.env.MOCK_WORKER_HOST || '127.0.0.1'
const WORKER_SECRET = process.env.MOCK_WORKER_SECRET || ''
const CONCURRENCY = Math.max(1, Number(process.env.MOCK_WORKER_CONCURRENCY || 2))
const MAX_QUEUE = Math.max(5, Number(process.env.MOCK_WORKER_MAX_QUEUE || 50))
const RESULT_TTL_MS = Number(process.env.MOCK_WORKER_RESULT_TTL_MS || 15 * 60 * 1000)

const app = express()
app.use(express.json({ limit: '512kb' }))

// Авторизация межсервисных запросов (если задан MOCK_WORKER_SECRET)
function requireWorkerAuth(req, res, next) {
  if (!WORKER_SECRET) return next()
  const sent = req.headers['x-worker-secret'] || ''
  if (sent !== WORKER_SECRET) {
    return res.status(403).json({ message: 'Forbidden: invalid worker secret' })
  }
  next()
}

const jobs = new Map() // jobId -> { id, status, ... }
const queue = []       // массив jobId в ожидании
let activeCount = 0

function computePosition(jobId) {
  const idx = queue.indexOf(jobId)
  return idx === -1 ? 0 : idx + 1
}

async function processNext() {
  if (activeCount >= CONCURRENCY || queue.length === 0) return
  const jobId = queue.shift()
  const job = jobs.get(jobId)
  if (!job) return processNext()

  activeCount += 1
  job.status = 'running'
  job.startedAt = Date.now()

  const payloadItems = job._pendingItems || []
  // Сразу освобождаем ссылку на входные тексты из объекта задачи (хранятся только в локальной переменной до конца оценки)
  job._pendingItems = null

  const evaluated = []
  try {
    for (let i = 0; i < payloadItems.length; i++) {
      const item = payloadItems[i]
      const res = await evaluateOne(item)
      // Явно затираем текст ответа пользователя сразу после оценки этого вопроса
      item.candidateAnswer = ''

      evaluated.push({
        questionId: item.questionId,
        section: item.section,
        topic: item.topic,
        difficulty: item.difficulty,
        question: item.question,
        skipped: Boolean(item.skipped),
        score: res.score,
        maxScore: 3,
        verdict: res.verdict,
        missing: res.missing,
        referenceAnswer: item.referenceAnswer,
        referenceExample: item.referenceExample || null,
      })
      job.completed = i + 1
    }

    const totalScore = evaluated.reduce((s, r) => s + r.score, 0)
    const maxScore = evaluated.length * 3
    const scorePct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0
    const skippedCount = evaluated.filter(r => r.skipped).length
    const answeredCount = evaluated.length - skippedCount

    // Агрегация по разделам для динамики пользователя
    const bySection = new Map()
    for (const r of evaluated) {
      let bucket = bySection.get(r.section)
      if (!bucket) {
        bucket = { section: r.section, score: 0, maxScore: 0, count: 0 }
        bySection.set(r.section, bucket)
      }
      bucket.score += r.score
      bucket.maxScore += r.maxScore
      bucket.count += 1
    }
    const sectionBreakdown = Array.from(bySection.values()).map(b => ({
      ...b,
      pct: b.maxScore > 0 ? Math.round((b.score / b.maxScore) * 100) : 0,
    }))

    job.result = {
      modelName: ALLOW_DEV_FALLBACK && getBreakerState().state === 'open' ? `${LLM_MODEL} (fallback)` : LLM_MODEL,
      totalScore,
      maxScore,
      scorePct,
      answeredCount,
      skippedCount,
      sectionBreakdown,
      items: evaluated,
    }
    job.status = 'done'
    job.finishedAt = Date.now()
  } catch (err) {
    job.status = 'failed'
    job.error = err.message || 'Ошибка при оценке ответов'
    job.finishedAt = Date.now()
  } finally {
    activeCount -= 1
    setImmediate(processNext)
  }
}

// Периодическая очистка завершённых задач из RAM (TTL 15 минут)
setInterval(() => {
  const now = Date.now()
  for (const [id, job] of jobs.entries()) {
    if (job.finishedAt && now - job.finishedAt > RESULT_TTL_MS) {
      jobs.delete(id)
    }
  }
}, 60 * 1000).unref()

// ── Маршруты воркера ────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    model: LLM_MODEL,
    llmBaseUrl: LLM_BASE_URL,
    concurrency: CONCURRENCY,
    active: activeCount,
    queued: queue.length,
    maxQueue: MAX_QUEUE,
    circuitBreaker: getBreakerState(),
  })
})

app.post('/evaluate', requireWorkerAuth, (req, res) => {
  const { userId, items } = req.body || {}
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    return res.status(400).json({ message: 'Некорректный список вопросов для оценки (1–30)' })
  }

  if (queue.length >= MAX_QUEUE) {
    res.setHeader('Retry-After', '15')
    return res.status(503).json({ message: 'Очередь проверки переполнена. Попробуйте отправить через 15 секунд.' })
  }

  const jobId = crypto.randomUUID()
  const sanitized = items.map(it => ({
    questionId: Number(it.questionId),
    section: String(it.section || ''),
    topic: String(it.topic || ''),
    difficulty: String(it.difficulty || ''),
    question: String(it.question || ''),
    referenceAnswer: String(it.referenceAnswer || ''),
    referenceExample: it.referenceExample ? String(it.referenceExample) : null,
    skipped: Boolean(it.skipped),
    candidateAnswer: String(it.candidateAnswer || '').slice(0, 12000),
  }))

  jobs.set(jobId, {
    id: jobId,
    userId: Number(userId) || 0,
    status: 'queued',
    total: sanitized.length,
    completed: 0,
    createdAt: Date.now(),
    startedAt: null,
    finishedAt: null,
    error: null,
    result: null,
    _pendingItems: sanitized,
  })

  queue.push(jobId)
  const position = computePosition(jobId)
  setImmediate(processNext)

  res.status(202).json({
    jobId,
    status: 'queued',
    position,
    total: sanitized.length,
  })
})

app.get('/jobs/:jobId', requireWorkerAuth, (req, res) => {
  const job = jobs.get(req.params.jobId)
  if (!job) {
    return res.status(404).json({ message: 'Задача оценки не найдена или истекла' })
  }
  res.json({
    jobId: job.id,
    status: job.status,
    total: job.total,
    completed: job.completed,
    position: job.status === 'queued' ? computePosition(job.id) : 0,
    error: job.error,
    result: job.status === 'done' ? job.result : null,
  })
})

app.listen(PORT, HOST, () => {
  console.log(`🧠 Mock Interview Worker запущен на http://${HOST}:${PORT}`)
  console.log(`   LLM: ${LLM_MODEL} @ ${LLM_BASE_URL} | concurrency=${CONCURRENCY}, maxQueue=${MAX_QUEUE}`)
})
