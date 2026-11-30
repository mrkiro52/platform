import { useState, useEffect, useCallback, useMemo } from 'react'
import { api } from '../api'
import { PostCard, PostComposer, usePostActions } from '../components/PostFeed'
import '../social.css'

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
    </section>
  )
}
