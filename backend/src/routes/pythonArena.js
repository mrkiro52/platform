const router = require('express').Router()
const db = require('../db')
const { verifyToken, requireAdmin } = require('../middleware/auth')

const LEVEL_ID_RE = /^c([1-9]|10)_l([1-9]|1[0-5])$/

// ── Админ-панель: все игроки Python Arena и их детальный прогресс ──────────

// GET /api/python-arena/admin/players — список всех пользователей, начавших Python Arena
router.get('/admin/players', requireAdmin, (req, res) => {
  try {
    const users = db.prepare(`
      SELECT
        u.id,
        u.nickname,
        u.name,
        u.avatar_url,
        u.is_autumn_camp_2026,
        u.is_winter_camp_2027,
        u.winter_direction,
        COUNT(p.level_id) AS done_count,
        MIN(p.completed_at) AS started_at,
        MAX(p.completed_at) AS last_completed_at
      FROM python_arena_progress p
      JOIN users u ON u.id = p.user_id
      GROUP BY u.id
      ORDER BY done_count DESC, last_completed_at DESC
    `).all()

    const progressRows = db.prepare(`
      SELECT user_id, level_id, completed_at
      FROM python_arena_progress
      ORDER BY completed_at ASC
    `).all()

    const byUser = new Map()
    for (const r of progressRows) {
      let arr = byUser.get(r.user_id)
      if (!arr) {
        arr = []
        byUser.set(r.user_id, arr)
      }
      arr.push({ levelId: r.level_id, completedAt: r.completed_at })
    }

    const players = users.map(u => ({
      userId: u.id,
      nickname: u.nickname || u.name || `user_${u.id}`,
      name: u.name || '',
      avatarUrl: u.avatar_url || null,
      autumnCamp: !!u.is_autumn_camp_2026,
      winterCamp: !!u.is_winter_camp_2027,
      winterDirection: u.is_winter_camp_2027 ? (u.winter_direction || null) : null,
      doneCount: u.done_count,
      startedAt: u.started_at,
      lastCompletedAt: u.last_completed_at,
      levels: byUser.get(u.id) || [],
    }))

    res.json({ players })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

// GET /api/python-arena/admin/players/:userId — подробный прогресс и решения одного игрока
router.get('/admin/players/:userId', requireAdmin, (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: 'Некорректный ID пользователя' })
    }
    const user = db.prepare(`
      SELECT id, nickname, name, avatar_url, is_autumn_camp_2026, is_winter_camp_2027, winter_direction
      FROM users WHERE id = ?
    `).get(userId)
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }
    const rows = db.prepare(`
      SELECT level_id, code, completed_at
      FROM python_arena_progress
      WHERE user_id = ?
      ORDER BY completed_at ASC
    `).all(userId)

    const completed = {}
    for (const r of rows) {
      completed[r.level_id] = { code: r.code, completedAt: r.completed_at }
    }

    res.json({
      user: {
        userId: user.id,
        nickname: user.nickname || user.name || `user_${user.id}`,
        name: user.name || '',
        avatarUrl: user.avatar_url || null,
        autumnCamp: !!user.is_autumn_camp_2026,
        winterCamp: !!user.is_winter_camp_2027,
        winterDirection: user.is_winter_camp_2027 ? (user.winter_direction || null) : null,
      },
      completed,
    })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
})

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
