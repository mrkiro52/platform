import { useState, useEffect, lazy, Suspense } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

const PandasLikbez = lazy(() => import('./likebezy/PandasLikbez'))
const NumpyLikbez = lazy(() => import('./likebezy/NumpyLikbez'))
const SqlLikbez = lazy(() => import('./likebezy/SqlLikbez'))
const MlLikbez = lazy(() => import('./likebezy/MlLikbez'))
const PythonLikbez = lazy(() => import('./likebezy/PythonLikbez'))
const PythonOopLikbez = lazy(() => import('./likebezy/PythonOopLikbez'))
const PythonTimeLikbez = lazy(() => import('./likebezy/PythonTimeLikbez'))
const ItCareer2026Likbez = lazy(() => import('./likebezy/ItCareer2026Likbez'))
const BackendInterviewLikbez = lazy(() => import('./likebezy/BackendInterviewLikbez'))
const AvitoMlTestLikbez = lazy(() => import('./likebezy/AvitoMlTestLikbez'))
const AvitoMlTestWinterLikbez = lazy(() => import('./likebezy/AvitoMlTestWinterLikbez'))
const ItMarketLikbez = lazy(() => import('./likebezy/ItMarketLikbez'))
const PytorchLikbez = lazy(() => import('./likebezy/PytorchLikbez'))

const LIKEBEZY = [
  {
    id: 'it-market-2026',
    title: 'Рынок IT‑профессий: кого нанимают и как туда попасть',
    subtitle: 'Анализ рынка на ноябрь 2026: спрос, зарплаты, навыки ML/AI, списки компаний и каналов, план поиска работы за неделю',
    tag: 'Карьера',
    level: 'Новичок → Middle',
    time: '~40 мин',
    chapters: 12,
    questions: 0,
    topics: ['Спрос и зарплаты', 'Навыки ML/AI', 'Новые профессии', 'Компании в тени', 'Telegram‑каналы', 'Работа за неделю'],
    component: ItMarketLikbez,
  },
  {
    id: 'avito-ml-test',
    title: 'Отборочный тест Avito ML Bootcamp: разбор всех 23 заданий (осень 2026)',
    subtitle: 'Разбор всех 23 заданий: варианты ответов, правильные ответы и объяснения, почему именно они',
    tag: 'ML',
    level: 'Стажировка · отбор',
    time: '~45 мин',
    chapters: 7,
    questions: 23,
    topics: ['Python', 'Pandas', 'SQL и оконные функции', 'Утечки данных', 'Метрики и валидация', 'Задачи на код'],
    component: AvitoMlTestLikbez,
  },
  {
    id: 'avito-ml-test-winter',
    title: 'Отборочный тест Avito ML Bootcamp: разбор всех 23 заданий (зима 2026)',
    subtitle: 'Разбор зимнего отборочного теста (19 заданий из скриншотов: 17 тестов и 2 задачи на код) с пояснениями',
    tag: 'ML',
    level: 'Стажировка · зима 2026',
    time: '~35 мин',
    chapters: 6,
    questions: 19,
    topics: ['Python', 'Pandas', 'SQL', 'Data Leakage и валидация', 'ROC-AUC и метрики', 'Кодинг (Python)'],
    component: AvitoMlTestWinterLikbez,
  },
  {
    id: 'it-career-2026',
    title: 'Как попасть в айти в 2026',
    subtitle: 'Ультимативный гайд: рынок, направления, стажировки и первый оффер',
    tag: 'Карьера',
    level: 'С нуля → первый оффер',
    time: '~50 мин',
    chapters: 12,
    questions: 0,
    topics: ['Рынок и влияние ИИ', 'База для всех', 'Алгоритмы и LeetCode', 'Планы по направлениям', 'Стажировки в РФ', 'Резюме и ATS'],
    component: ItCareer2026Likbez,
  },
  {
    id: 'backend-interview',
    title: 'Бэкенд на собеседовании',
    subtitle: 'БД, очереди и Docker — 56 реальных вопросов от Senior Backend разработчика Яндекса',
    tag: 'Backend',
    level: 'Junior → Senior',
    time: '~70 мин',
    chapters: 3,
    questions: 56,
    topics: ['Транзакции и ACID', 'Индексы и EXPLAIN', 'MVCC и VACUUM', 'Kafka', 'RabbitMQ', 'Docker'],
    component: BackendInterviewLikbez,
  },
  {
    id: 'python',
    title: 'Python',
    subtitle: 'Все основы языка с нуля',
    tag: 'Python',
    level: 'С нуля → База',
    time: '~60 мин',
    chapters: 9,
    questions: 27,
    topics: ['Типы данных', 'Строки', 'Условия и циклы', 'Коллекции', 'Функции', 'ООП основы'],
    component: PythonLikbez,
  },
  {
    id: 'python-oop',
    title: 'ООП в Python',
    subtitle: 'От классов до метаклассов, SOLID и паттернов проектирования',
    tag: 'Python',
    level: 'С нуля → Senior-собеседование',
    time: '~90 мин',
    chapters: 22,
    questions: 20,
    topics: ['Классы и объекты', 'Наследование', 'Инкапсуляция', 'Dunder-методы', 'SOLID', 'Паттерны проектирования'],
    component: PythonOopLikbez,
  },
  {
    id: 'python-time',
    title: 'Модуль time в Python',
    subtitle: 'Все виды часов: time, perf_counter, monotonic, process_time, thread_time и *_ns() — отличия и когда какой выбрать',
    tag: 'Python',
    level: 'База → Production',
    time: '~35 мин',
    chapters: 11,
    questions: 10,
    topics: ['time.time()', 'perf_counter / _ns', 'monotonic / _ns', 'process_time / _ns', 'thread_time / _ns', 'float vs int (ns)'],
    component: PythonTimeLikbez,
  },
  {
    id: 'pandas',
    title: 'Pandas',
    subtitle: 'Работа с данными в Python',
    tag: 'Python',
    level: 'Junior → Middle',
    time: '~45 мин',
    chapters: 20,
    questions: 60,
    topics: ['Series & DataFrame', 'Фильтрация и индексация', 'GroupBy & Pivot', 'Merge & Concat', 'Работа с датами'],
    component: PandasLikbez,
  },
  {
    id: 'numpy',
    title: 'NumPy',
    subtitle: 'Массивы, векторизация и линейная алгебра — фундамент анализа данных и ML',
    tag: 'Python',
    level: 'Junior → Middle',
    time: '~50 мин',
    chapters: 21,
    questions: 63,
    topics: ['ndarray и dtype', 'Индексация и маски', 'View и copy', 'Broadcasting', 'Оси и агрегации', 'Линейная алгебра'],
    component: NumpyLikbez,
  },
  {
    id: 'pytorch',
    title: 'PyTorch',
    subtitle: 'Полный инженерный курс: тензоры, Autograd, nn.Module, Attention и слои с нуля, AMP, DDP и 11 ловушек с собеседований',
    tag: 'ML',
    level: 'С нуля → Production',
    time: '~80 мин',
    chapters: 18,
    questions: 20,
    topics: ['Тензоры и Autograd', 'nn.Module и DataLoader', 'Attention и слои с нуля', 'Train loop и Checkpoints', 'AMP и DDP', 'Ловушки собеседований'],
    component: PytorchLikbez,
  },
  {
    id: 'sql',
    title: 'SQL',
    subtitle: 'Полный курс по базам данных',
    tag: 'Database',
    level: 'Новичок → Middle',
    time: '~50 мин',
    chapters: 16,
    questions: 48,
    topics: ['SELECT & WHERE', 'GROUP BY & JOIN', 'NULL & CASE WHEN', 'Подзапросы', 'PostgreSQL vs MongoDB'],
    component: SqlLikbez,
  },
  {
    id: 'ml',
    title: 'Machine Learning',
    subtitle: 'Вся теория для собеседования на ML в БигТехе — мастхэв для стажёра/джуниора',
    tag: 'ML',
    level: 'Стажёр → Junior',
    time: '~90 мин',
    chapters: 5,
    questions: 67,
    topics: ['Линейные модели', 'Классификация', 'Деревья', 'Леса и бустинг', 'Кластеризация'],
    component: MlLikbez,
  },
]

const COMING = [
  { title: 'C++', tag: 'C++', desc: 'Указатели, память, STL, ООП и шаблоны' },
  { title: 'Системный дизайн', tag: 'Архитектура', desc: 'Масштабирование, кэши, очереди, базы данных' },
  { title: 'Docker', tag: 'DevOps', desc: 'Образы, контейнеры, Dockerfile, Compose' },
  { title: 'Git & GitHub', tag: 'DevOps', desc: 'Ветки, merge, rebase, PR, CI/CD' },
]

const TAG_COLORS = {
  'Python':     { bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.25)',  text: '#60a5fa' },
  'Database':   { bg: 'rgba(168,85,247,0.1)',  border: 'rgba(168,85,247,0.25)', text: '#c084fc' },
  'DevOps':     { bg: 'rgba(251,146,60,0.1)',  border: 'rgba(251,146,60,0.25)', text: '#fb923c' },
  'JavaScript': { bg: 'rgba(234,179,8,0.1)',   border: 'rgba(234,179,8,0.25)',  text: '#facc15' },
  'ML':         { bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.25)',  text: '#4ade80' },
  'Карьера':    { bg: 'rgba(255,214,10,0.1)',  border: 'rgba(255,214,10,0.25)', text: '#FFD60A' },
  'Backend':    { bg: 'rgba(251,146,60,0.1)',  border: 'rgba(251,146,60,0.25)', text: '#fb923c' },
  'C++':        { bg: 'rgba(14,165,233,0.1)',  border: 'rgba(14,165,233,0.25)', text: '#38bdf8' },
  'Архитектура':{ bg: 'rgba(236,72,153,0.1)',  border: 'rgba(236,72,153,0.25)', text: '#f472b6' },
}

export default function LikebezyPage({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()

  if (id) {
    const item = LIKEBEZY.find(l => l.id === id)
    if (item) {
      const Component = item.component
      return (
        <Suspense fallback={<p style={{ color: 'var(--text-secondary)', padding: '20px 0' }}>Загрузка...</p>}>
          <Component user={user} onBack={() => navigate('/likebezy')} />
        </Suspense>
      )
    }
  }

  const openLikbez = (itemId) => navigate(`/likebezy/${itemId}`)

  return (
    <div>

      {/* Hero */}
      <div style={{ marginBottom: 36 }}>
        <h1 style={{
          fontFamily: 'var(--font-syne)',
          fontSize: 'clamp(24px, 5vw, 36px)',
          fontWeight: 800,
          color: 'var(--text-primary)',
          lineHeight: 1.2,
          marginBottom: 12,
        }}>
          Полные ликбезы
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, maxWidth: 640 }}>
          Структурированные конспекты по конкретным технологиям — всё необходимое от основ до уверенного
          применения в одном месте. Читай, разбирай примеры и сразу применяй на практике.
          После каждого раздела — вопросы для самопроверки с ответами.
        </p>
      </div>

      {/* Доступные ликбезы */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ color: 'var(--text-tertiary)', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>
          Доступно
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {LIKEBEZY.map(item => {
            const tagStyle = TAG_COLORS[item.tag] || TAG_COLORS['Python']
            return (
              <div
                key={item.id}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 12,
                  padding: 'clamp(16px, 3vw, 24px)',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s, transform 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,214,10,0.4)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
                onClick={() => openLikbez(item.id)}
              >
                <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                  <span style={{
                    background: tagStyle.bg, border: `1px solid ${tagStyle.border}`,
                    color: tagStyle.text, borderRadius: 6, padding: '3px 10px',
                    fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
                  }}>{item.tag}</span>
                  <span style={{
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                    color: 'var(--text-tertiary)', borderRadius: 6, padding: '3px 10px',
                    fontSize: 11,
                  }}>{item.level}</span>
                </div>

                <h2 style={{
                  color: 'var(--text-primary)', fontSize: 'clamp(16px, 2.5vw, 20px)',
                  fontWeight: 700, marginBottom: 4,
                }}>{item.title}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>{item.subtitle}</p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
                  {item.topics.map(t => (
                    <span key={t} style={{
                      background: 'var(--bg-tertiary)', borderRadius: 4, padding: '3px 8px',
                      fontSize: 11, color: 'var(--text-tertiary)', border: '1px solid var(--border-color)',
                    }}>{t}</span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 12, marginBottom: 16, color: 'var(--text-tertiary)', fontSize: 12 }}>
                  <span>~{item.chapters} глав</span>
                  {item.questions > 0 && <span>~{item.questions} вопросов для самопроверки</span>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{item.time}</span>
                  <span style={{
                    background: 'rgba(255,214,10,0.1)', border: '1px solid rgba(255,214,10,0.25)',
                    color: 'var(--accent-lime)', borderRadius: 6, padding: '5px 14px',
                    fontSize: 12, fontWeight: 600,
                  }}>Читать</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Скоро */}
      <div>
        <div style={{ color: 'var(--text-tertiary)', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>
          Скоро
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {COMING.map(item => {
            const tagStyle = TAG_COLORS[item.tag] || TAG_COLORS['Python']
            return (
              <div
                key={item.title}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 12,
                  padding: 16,
                  opacity: 0.6,
                }}
              >
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <span style={{
                    background: tagStyle.bg, border: `1px solid ${tagStyle.border}`,
                    color: tagStyle.text, borderRadius: 6, padding: '2px 8px',
                    fontSize: 10, fontWeight: 700,
                  }}>{item.tag}</span>
                </div>
                <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{item.title}</div>
                <div style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>{item.desc}</div>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
