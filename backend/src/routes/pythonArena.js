const router = require('express').Router()
const db = require('../db')
const { verifyToken } = require('../middleware/auth')

const LEVEL_ID_RE = /^c([1-9]|10)_l([1-9]|1[0-5])$/

// Python Arena доступна всем авторизованным пользователям платформы
router.use(verifyToken)

// GET /api/python-arena — весь сохранённый прогресс игрока
router.get('/', (req, res) => {
  try {
    const rows = db.prepare(
      'SELECT level_id, code, completed_at FROM python_arena_progress WHERE user_id = ? ORDER BY completed_at ASC'
    ).all(req.user.id)
    const completed = {}
    for (const r of rows) {
      completed[r.level_id] = { code: r.code, completedAt: r.completed_at }
    }
    res.json({ completed })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// PUT /api/python-arena/levels/:levelId — зафиксировать победу на уровне
router.put('/levels/:levelId', (req, res) => {
  try {
    const levelId = String(req.params.levelId || '')
    if (!LEVEL_ID_RE.test(levelId)) {
      return res.status(400).json({ message: 'Некорректный идентификатор уровня' })
    }
    const code = String(req.body?.code ?? '').slice(0, 20000)
    const now = new Date().toISOString()
    db.prepare(`
      INSERT INTO python_arena_progress (user_id, level_id, code, completed_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, level_id) DO UPDATE SET
        code = excluded.code,
        completed_at = excluded.completed_at
    `).run(req.user.id, levelId, code, now)
    res.json({ levelId, code, completedAt: now })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// DELETE /api/python-arena — полный сброс прогресса («Начать новую игру»)
router.delete('/', (req, res) => {
  try {
    const confirm = String(req.body?.confirm || '').trim()
    if (confirm !== 'Я согласен') {
      return res.status(400).json({ message: 'Для сброса прогресса введите «Я согласен»' })
    }
    db.prepare('DELETE FROM python_arena_progress WHERE user_id = ?').run(req.user.id)
    res.json({ ok: true, completed: {} })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

module.exports = router
