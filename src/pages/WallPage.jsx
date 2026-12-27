import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { PostCard, PostComposer, usePostActions } from '../components/PostFeed'
import '../social.css'

const LATEST_LIKBEZY = [
  {
    id: 'pytorch',
    tag: 'ML',
    title: 'PyTorch — полный инженерный ликбез',
    subtitle: 'Тензоры, Autograd, Attention и слои с нуля, AMP, DDP и 11 ловушек с собеседований',
  },
  {
    id: 'python-time',
    tag: 'Python',
    title: 'Модуль time в Python',
    subtitle: 'Все виды часов: time, perf_counter, monotonic, process_time, thread_time и *_ns()',
  },
  {
    id: 'avito-ml-test-winter',
    tag: 'ML',
    title: 'Отборочный тест Avito ML Bootcamp (зима 2026)',
    subtitle: 'Разбор 19 заданий зимнего отбора с ответами и подробными пояснениями',
  },
]

const TABS = [
  { key: 'all',       label: 'Все посты' },
  { key: 'following', label: 'Подписки' },
]

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

export default function WallPage({ user, avatarUrl }) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    api.posts(tab === 'following' ? { feed: 'following' } : {})
      .then(data => setPosts(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [tab])

  useEffect(() => {
    setLoading(true)
    reload()
  }, [reload])

  const { handleReact, handleComment, handleDelete, handleDeleteComment } =
    usePostActions(setPosts, reload)

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return posts
    return posts.filter(p =>
      (p.text || '').toLowerCase().includes(q) ||
      (p.author?.name || '').toLowerCase().includes(q)
    )
  }, [posts, query])

  return (
    <section className="page active wall-page">
      <div className="wall-head">
        <div>
          <h1 className="page-title">Стена</h1>
          <p className="page-subtitle">Лента участников лагеря — делитесь мыслями, прогрессом и вопросами</p>
        </div>
      </div>

      <div className="wall-layout">
        <div className="wall-main">
          <PostComposer
            user={user}
            avatarUrl={avatarUrl}
            onPublished={newPost => setPosts(prev => [newPost, ...prev])}
          />

          <div className="wall-toolbar">
            <div className="wall-seg" role="tablist">
              {TABS.map(t => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                  className={`wall-seg-btn${tab === t.key ? ' is-active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <label className="wall-search">
              <SearchIcon />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Поиск по постам и авторам..."
              />
            </label>
          </div>

          {loading ? (
            <div className="wall-feed">
              {[0, 1, 2].map(i => (
                <div key={i} className="skeleton-card">
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
                    <div className="skeleton" style={{ width: 40, height: 40, borderRadius: '50%' }} />
                    <div style={{ flex: 1 }}>
                      <div className="skeleton skeleton-text" style={{ width: '30%' }} />
                      <div className="skeleton skeleton-text" style={{ width: '18%' }} />
                    </div>
                  </div>
                  <div className="skeleton skeleton-text" style={{ width: '90%' }} />
                  <div className="skeleton skeleton-text" style={{ width: '60%' }} />
                </div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="wall-empty-box">
              <b>
                {query.trim()
                  ? 'Ничего не найдено'
                  : tab === 'following'
                    ? 'В подписках пока пусто'
                    : 'Постов пока нет'}
              </b>
              <span>
                {query.trim()
                  ? 'Попробуйте изменить запрос или сбросить поиск'
                  : tab === 'following'
                    ? 'Здесь появятся публикации тех, на кого вы подпишетесь'
                    : 'Станьте первым, кто поделится мыслями'}
              </span>
            </div>
          ) : (
            <div className="wall-feed">
              {filteredPosts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  user={user}
                  avatarUrl={avatarUrl}
                  onReact={handleReact}
                  onComment={handleComment}
                  onDelete={handleDelete}
                  onDeleteComment={handleDeleteComment}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="wall-aside" aria-label="Рекомендации и разделы">
          <div className="wall-side-card">
            <div className="wall-side-head">
              <h2 className="wall-side-title">Рекомендация к чтению</h2>
              <Link className="wall-side-more" to="/likebezy">Все ликбезы →</Link>
            </div>
            <div className="wall-likbez-list">
              {LATEST_LIKBEZY.map(item => (
                <Link key={item.id} className="wall-likbez-item" to={`/likebezy/${item.id}`}>
                  <span className="wall-likbez-tag">{item.tag}</span>
                  <div className="wall-likbez-name">{item.title}</div>
                  <div className="wall-likbez-sub">{item.subtitle}</div>
                </Link>
              ))}
            </div>
          </div>

          <Link className="wall-promo-card is-arena" to="/python-arena">
            <div className="wall-promo-top">
              <span className="wall-promo-kicker">Python Arena</span>
              <span className="wall-promo-pill">BETA</span>
            </div>
            <div className="wall-promo-title">Игровое прохождение Python с нуля до профи</div>
            <div className="wall-promo-desc">10 глав, 64 уровня, встроенная Online IDE и живые визуальные схемы.</div>
            <span className="wall-promo-cta">Открыть Арену →</span>
          </Link>

          <Link className="wall-promo-card" to="/dating">
            <div className="wall-promo-top">
              <span className="wall-promo-kicker">Комьюнити</span>
            </div>
            <div className="wall-promo-title">Знакомства</div>
            <div className="wall-promo-desc">Находите единомышленников, напарников для пет-проектов и подготовки к собеседованиям.</div>
            <span className="wall-promo-cta">Смотреть анкеты →</span>
          </Link>
        </aside>
      </div>
    </section>
  )
}
