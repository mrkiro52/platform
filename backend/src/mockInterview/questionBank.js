'use strict'
const path = require('path')

const RAW_QUESTIONS = require(path.join(__dirname, '..', 'data', 'python_interview_795.json'))

const DIFFICULTIES = ['Базовый', 'Средний', 'Сложный']

// Индекс по ID для O(1) доступа при проверке ответов
const BY_ID = new Map()
const SECTION_ORDER = []
const SECTION_MAP = new Map()

for (const q of RAW_QUESTIONS) {
  BY_ID.set(q.id, q)
  if (!SECTION_MAP.has(q.section)) {
    SECTION_ORDER.push(q.section)
    SECTION_MAP.set(q.section, {
      name: q.section,
      total: 0,
      byDifficulty: { 'Базовый': 0, 'Средний': 0, 'Сложный': 0 },
      topics: new Set(),
    })
  }
  const sec = SECTION_MAP.get(q.section)
  sec.total += 1
  if (sec.byDifficulty[q.difficulty] !== undefined) {
    sec.byDifficulty[q.difficulty] += 1
  }
  if (q.topic) sec.topics.add(q.topic)
}

const SECTIONS_CATALOG = SECTION_ORDER.map(name => {
  const s = SECTION_MAP.get(name)
  return {
    name: s.name,
    total: s.total,
    byDifficulty: { ...s.byDifficulty },
    topicsCount: s.topics.size,
  }
})

const DIFFICULTY_COUNTS = DIFFICULTIES.reduce((acc, d) => {
  acc[d] = RAW_QUESTIONS.filter(q => q.difficulty === d).length
  return acc
}, {})

function getCatalog() {
  return {
    tracks: [
      {
        id: 'python',
        title: 'Python',
        subtitle: 'Основы, ООП, структуры данных, конкурентность, внутреннее устройство CPython и тестирование',
        totalQuestions: RAW_QUESTIONS.length,
        difficulties: DIFFICULTIES.map(d => ({ id: d, label: d, count: DIFFICULTY_COUNTS[d] })),
        sections: SECTIONS_CATALOG,
      },
    ],
  }
}

function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Выбирает случайные вопросы по фильтру разделов и сложностей.
 * Эталонные ответы (answer, example) НЕ включаются в клиентский объект.
 */
function pickQuestions({ sections, difficulties, count = 10 }) {
  const secSet = new Set(Array.isArray(sections) && sections.length ? sections : SECTION_ORDER)
  const diffSet = new Set(Array.isArray(difficulties) && difficulties.length ? difficulties : DIFFICULTIES)

  const pool = RAW_QUESTIONS.filter(q => secSet.has(q.section) && diffSet.has(q.difficulty))
  const safeCount = Math.max(1, Math.min(30, Number(count) || 10, pool.length))

  const selected = shuffle(pool).slice(0, safeCount).map((q, index) => ({
    order: index + 1,
    id: q.id,
    section: q.section,
    topic: q.topic,
    difficulty: q.difficulty,
    question: q.question,
  }))

  return {
    totalMatching: pool.length,
    questions: selected,
  }
}

function getQuestionById(id) {
  return BY_ID.get(Number(id)) || null
}

module.exports = {
  DIFFICULTIES,
  SECTION_ORDER,
  getCatalog,
  pickQuestions,
  getQuestionById,
}
