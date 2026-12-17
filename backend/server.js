require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}))
app.use('/api/entrance', require('./src/routes/entrance'))
app.use(express.json())

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',          require('./src/routes/auth'))
app.use('/api/users',         require('./src/routes/users'))
app.use('/api/schedule',      require('./src/routes/schedule'))
app.use('/api/library',       require('./src/routes/library'))
app.use('/api/tasks',         require('./src/routes/tasks'))
app.use('/api/announcements', require('./src/routes/announcements'))
app.use('/api/news',          require('./src/routes/news'))
app.use('/api/links',         require('./src/routes/links'))
app.use('/api/posts',         require('./src/routes/posts'))
app.use('/api/social',        require('./src/routes/social'))
app.use('/api/messages',      require('./src/routes/messages'))
app.use('/api/notifications', require('./src/routes/notifications'))
app.use('/api/calls',         require('./src/routes/calls'))
app.use('/api/homework',      require('./src/routes/homework'))
app.use('/api/analytics',     require('./src/routes/analytics'))
app.use('/api/admin-tasks',   require('./src/routes/adminTasks'))
app.use('/api/sales',         require('./src/routes/sales'))
app.use('/api/python-trainer', require('./src/routes/pythonTrainer'))
app.use('/api/python-arena',  require('./src/routes/pythonArena'))
app.use('/api/mock-interview', require('./src/routes/mockInterview'))
app.use('/api/sql-trainer',   require('./src/routes/sqlTrainer'))
app.use('/api/programs',      require('./src/routes/programs'))
app.use('/api/vacancies',     require('./src/routes/vacancies'))
app.use('/api/dating',        require('./src/routes/dating'))
app.use('/api/courses',       require('./src/routes/courses'))
app.use('/api/likbez',        require('./src/routes/likbez'))
app.use('/api/winter',        require('./src/routes/winter'))

// ── Admin Panel ──────────────────────────────────────────────────────────────
app.use('/admin', express.static(path.join(__dirname, 'admin')))
// У каждого раздела админки свой адрес (/admin/users, /admin/homework/12…),
// поэтому любой путь, не совпавший с файлом, отдаёт ту же страницу —
// раздел выбирает уже скрипт по адресу
app.get(['/admin', '/admin/*'], (req, res) => res.sendFile(path.join(__dirname, 'admin', 'index.html')))

// ── Health check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }))
app.use('/api/health', require('./src/routes/health'))

// ── Error handler ───────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Внутренняя ошибка сервера' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`🚀 KIRO Backend запущен на http://localhost:${PORT}`)
  console.log(`🔧 Админ панель: http://localhost:${PORT}/admin`)
})
