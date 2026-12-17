const BASE = import.meta.env.VITE_API_URL || ''

function token() {
  try { return JSON.parse(localStorage.getItem('kiro_user'))?.token || null } catch { return null }
}

async function req(path, opts = {}) {
  const t = token()
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) }
  if (t) headers.Authorization = `Bearer ${t}`
  const res = await fetch(`${BASE}${path}`, { ...opts, headers })
  if (res.status === 401 && !path.includes('/auth/')) {
    localStorage.removeItem('kiro_user')
    localStorage.setItem('sessionExpired', 'true')
    window.location.reload()
    return
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.message || res.statusText), { status: res.status })
  }
  return res.json()
}

// Адрес файла с бэкенда: относительные пути (локальные фото) — от адреса API
export function assetUrl(url) {
  return url && url.startsWith('/') ? `${BASE}${url}` : url
}

async function reqForm(path, formData) {
  const t = token()
  const headers = {}
  if (t) headers.Authorization = `Bearer ${t}`
  const res = await fetch(`${BASE}${path}`, { method: 'POST', headers, body: formData })
  if (res.status === 401) {
    localStorage.removeItem('kiro_user')
    localStorage.setItem('sessionExpired', 'true')
    window.location.reload()
    return
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.message || res.statusText), { status: res.status })
  }
  return res.json()
}

// Скачать файл, доступный только по токену: обычная ссылка заголовок
// авторизации не передаст, поэтому файл забираем fetch-ем и отдаём браузеру
async function download(path, filename) {
  const t = token()
  const res = await fetch(`${BASE}${path}`, { headers: t ? { Authorization: `Bearer ${t}` } : {} })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.message || res.statusText), { status: res.status })
  }
  const url = URL.createObjectURL(await res.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const api = {
  entrance: version => req(`/api/entrance?version=${version}`),
  submitEntrance: payload => req('/api/entrance', { method: 'POST', body: JSON.stringify(payload) }),
  login:         (email, pw) => req('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password: pw }) }),
  register:      (nickname, password, passwordConfirm) => req('/api/auth/register', { method: 'POST', body: JSON.stringify({ nickname, password, passwordConfirm }) }),
  schedule:      ()          => req('/api/schedule'),
  library:       ()          => req('/api/library'),
  tasks:         ()          => req('/api/tasks'),
  setTaskStatus: (id, st)    => req(`/api/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: st }) }),
  announcements: ()          => req('/api/announcements'),
  links:         ()          => req('/api/links'),
  profile:       ()          => req('/api/users/me'),
  courseProgress:     ()  => req('/api/courses/progress'),
  saveCourseProgress: (course, taskId, answer) => req('/api/courses/progress', { method: 'POST', body: JSON.stringify({ course, taskId, answer }) }),
  updateProfile: (data)      => req('/api/users/me', { method: 'PUT', body: JSON.stringify(data) }),
  uploadAvatar:  (file)      => { const fd = new FormData(); fd.append('avatar', file); return reqForm('/api/users/me/avatar', fd) },
  posts:         (opts = {}) => {
    const qs = new URLSearchParams()
    if (opts.feed)   qs.set('feed', opts.feed)
    if (opts.userId) qs.set('userId', opts.userId)
    const s = qs.toString()
    return req(`/api/posts${s ? `?${s}` : ''}`)
  },
  createPost:    (text, imageUrl = '') => req('/api/posts', { method: 'POST', body: JSON.stringify({ text, imageUrl }) }),
  deletePost:    (id)        => req(`/api/posts/${id}`, { method: 'DELETE' }),
  uploadPostImage: (file)    => { const fd = new FormData(); fd.append('image', file); return reqForm('/api/posts/image', fd) },
  reactToPost:   (id, reaction) => req(`/api/posts/${id}/reaction`, { method: 'PUT', body: JSON.stringify({ reaction }) }),
  addComment:    (id, text)  => req(`/api/posts/${id}/comments`, { method: 'POST', body: JSON.stringify({ text }) }),
  deleteComment: (postId, commentId) => req(`/api/posts/${postId}/comments/${commentId}`, { method: 'DELETE' }),

  // ── Социальная сеть ──────────────────────────────────────────────────────
  findByNickname: (nickname) => req(`/api/social/find?nickname=${encodeURIComponent(nickname)}`),
  userProfile:   (id)        => req(`/api/social/users/${id}`),
  toggleFollow:  (id)        => req(`/api/social/users/${id}/follow`, { method: 'POST' }),
  followers:     (id)        => req(`/api/social/users/${id}/followers`),
  following:     (id)        => req(`/api/social/users/${id}/following`),

  conversations:    ()            => req('/api/messages'),
  thread:           (userId)      => req(`/api/messages/${userId}`),
  sendMessage:      (userId, text) => req(`/api/messages/${userId}`, { method: 'POST', body: JSON.stringify({ text }) }),
  unreadMessages:   ()            => req('/api/messages/unread-count'),

  notifications:      ()  => req('/api/notifications'),

  // Еженедельные созвоны осеннего лагеря
  openCalls:    ()       => req('/api/calls/open'),
  myCalls:      ()       => req('/api/calls/my'),

  // Домашние задания осеннего лагеря
  myHomework:   ()        => req('/api/homework/mine'),
  saveHomework: (payload) => req('/api/homework/task', { method: 'PUT', body: JSON.stringify(payload) }),

  // Задания к главам индивидуальных программ октября
  itMarketCamp:          ()                              => req('/api/likbez/it-market/camp'),
  programHomework:       ()                              => req('/api/programs/homework/mine'),
  submitProgramHomework: (direction, chapter, payload)   => req(`/api/programs/homework/${direction}/${chapter}`, { method: 'PUT', body: JSON.stringify(payload) }),
  vacancies:             (params = {})                   => req(`/api/vacancies?${new URLSearchParams(params)}`),
  // Знакомства: анкеты, своя анкета, фото, показать / скрыть
  dating:                ()                              => req('/api/dating'),
  saveDating:            (data)                          => req('/api/dating/me', { method: 'PUT', body: JSON.stringify(data) }),
  uploadDatingPhoto:     (file)                          => { const fd = new FormData(); fd.append('photo', file); return reqForm('/api/dating/me/photo', fd) },
  setDatingVisible:      (visible)                       => req('/api/dating/me/visibility', { method: 'POST', body: JSON.stringify({ visible }) }),
  vacancy:               (id)                            => req(`/api/vacancies/${id}`),
  downloadProgramFile:   (direction, chapter, name)      => download(`/api/programs/files/${direction}/${chapter}/${encodeURIComponent(name)}`, name),
  // Зимний лагерь: свои работы и сдача задания главы (key — «<блок>:<глава>»)
  winterHomework:       ()             => req('/api/winter/homework/mine'),
  winterCalls:          ()             => req('/api/winter/calls/mine'),
  winterRecordings:     ()             => req('/api/winter/recordings'),
  winterRecording:      (id)           => req(`/api/winter/recordings/${encodeURIComponent(id)}`),
  submitWinterHomework: (key, payload) => req(`/api/winter/homework/${encodeURIComponent(key)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  bookSlot:     (slotId) => req(`/api/calls/slots/${slotId}/book`, { method: 'POST' }),
  cancelSlot:   (slotId) => req(`/api/calls/slots/${slotId}/book`, { method: 'DELETE' }),
  unreadNotifications:()  => req('/api/notifications/unread-count'),

  // Python-тренажёр: сохранённые решения
  pythonTrainer: () => req('/api/python-trainer'),
  savePythonTask: (id, answer) => req('/api/python-trainer/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify({ answer }) }),

  // Python Arena: игровой прогресс по главам и уровням
  arenaProgress:      ()              => req('/api/python-arena'),
  arenaCompleteLevel: (levelId, code) => req(`/api/python-arena/levels/${encodeURIComponent(levelId)}`, { method: 'PUT', body: JSON.stringify({ code }) }),
  arenaReset:         (confirm)       => req('/api/python-arena', { method: 'DELETE', body: JSON.stringify({ confirm }) }),

  // Мок Собеседования: каталог, старт, голосовой STT, асинхронная оценка в воркере и история
  mockInterviewCatalog:    ()        => req('/api/mock-interview/catalog'),
  mockInterviewStart:      (payload) => req('/api/mock-interview/start', { method: 'POST', body: JSON.stringify(payload) }),
  mockInterviewTranscribe: (blob)    => { const fd = new FormData(); fd.append('audio', blob, 'answer.webm'); return reqForm('/api/mock-interview/transcribe', fd) },
  mockInterviewSubmit:     (payload) => req('/api/mock-interview/submit', { method: 'POST', body: JSON.stringify(payload) }),
  mockInterviewJob:        (jobId)   => req(`/api/mock-interview/jobs/${encodeURIComponent(jobId)}`),
  mockInterviewHistory:    ()        => req('/api/mock-interview/history'),

  // SQL-тренажёр: задания, схема базы и выполнение запросов
  sqlTrainer:   ()             => req('/api/sql-trainer'),
  sqlRun:       (sql, taskId)  => req('/api/sql-trainer/run', { method: 'POST', body: JSON.stringify({ sql, taskId }) }),
  readNotifications:  ()  => req('/api/notifications/read', { method: 'POST' }),
}
