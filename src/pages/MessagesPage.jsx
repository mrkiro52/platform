import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Avatar, AutoTextarea, timeAgo, formatDate } from '../components/social'
import { SkeletonMessageRow } from '../components/Skeleton'
import '../social.css'

function SendIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}

function NicknameSearch() {
  const navigate = useNavigate()
  const [nickname, setNickname] = useState('')
  const [searching, setSearching] = useState(false)
  const [notFound, setNotFound] = useState(false)

  const search = async () => {
    const trimmed = nickname.trim()
    if (!trimmed || searching) return
    setSearching(true)
    setNotFound(false)
    try {
      const found = await api.findByNickname(trimmed)
      if (found) {
        setNickname('')
        navigate(`/messages/${found.id}`)
      } else {
        setNotFound(true)
      }
    } catch {
      setNotFound(true)
    } finally {
      setSearching(false)
    }
  }

  return (
    <div>
      <div className="msg-search-row">
        <input
          className="msg-search-input"
          value={nickname}
          onChange={e => { setNickname(e.target.value); setNotFound(false) }}
          onKeyDown={e => { if (e.key === 'Enter') search() }}
          placeholder="Найти по никнейму..."
          autoComplete="off"
        />
        <button
          type="button"
          className="msg-search-btn"
          onClick={search}
          disabled={!nickname.trim() || searching}
        >
          {searching ? '···' : 'Найти'}
        </button>
      </div>
      {notFound && (
        <div className="msg-search-err">Пользователь с таким никнеймом не найден</div>
      )}
    </div>
  )
}

function Thread({ userId, onUnreadChange, onMessageSent }) {
  const navigate = useNavigate()
  const [partner, setPartner] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const load = useCallback((initial = false) => {
    api.thread(userId)
      .then(data => {
        setPartner(data.partner)
        setMessages(data.messages)
        if (initial) setLoading(false)
        onUnreadChange?.()
      })
      .catch(() => {
        setError('Не удалось загрузить переписку')
        setLoading(false)
      })
  }, [userId, onUnreadChange])

  useEffect(() => {
    setLoading(true)
    setError('')
    load(true)
    const t = setInterval(() => load(false), 10000)
    return () => clearInterval(t)
  }, [load])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length, userId])

  const send = async () => {
    const trimmed = text.trim()
    if (!trimmed || sending) return
    setSending(true)
    setError('')
    try {
      const msg = await api.sendMessage(userId, trimmed)
      setMessages(prev => [...prev, msg])
      setText('')
      onMessageSent?.()
    } catch (e) {
      setError(e.message || 'Не удалось отправить сообщение')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="msg-main">
      <div className="msg-chat-head">
        <button type="button" className="msg-back-btn" onClick={() => navigate('/messages')}>
          ← Диалоги
        </button>
        {partner ? (
          <>
            <Avatar name={partner.name} avatarUrl={partner.avatarUrl} size={38}
              userId={partner.id} clickable />
            <div className="msg-chat-partner">
              <div className="msg-chat-name" onClick={() => navigate(`/u/${partner.id}`)}>
                {partner.name}
              </div>
              <div className="msg-chat-sub">Участник лагеря</div>
            </div>
            <button
              type="button"
              className="msg-profile-btn"
              onClick={() => navigate(`/u/${partner.id}`)}
            >
              Профиль
            </button>
          </>
        ) : (
          <div className="msg-chat-partner">
            <div className="msg-chat-sub">{loading ? 'Загрузка...' : 'Диалог'}</div>
          </div>
        )}
      </div>

      <div className="msg-stream">
        {loading ? (
          <div className="msg-placeholder">
            <span>Загрузка сообщений...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="msg-placeholder">
            <b>Начните диалог</b>
            <span>Сообщений пока нет — напишите первым</span>
          </div>
        ) : (
          messages.map(m => (
            <div key={m.id} className={`msg-bubble${m.isMine ? ' is-mine' : ''}`}>
              <div className="msg-bubble-text">{m.text}</div>
              <div className="msg-bubble-time">
                {formatDate(m.createdAt).split(', ')[1] || timeAgo(m.createdAt)}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="msg-composer">
        <div className="msg-composer-row">
          <AutoTextarea
            className="msg-composer-input"
            value={text}
            onChange={setText}
            onEnter={send}
            placeholder="Написать сообщение... (Enter — отправить)"
            minHeight={42}
          />
          <button
            type="button"
            className="msg-send-btn"
            onClick={send}
            disabled={!text.trim() || sending}
          >
            <SendIcon />
            <span>{sending ? '···' : 'Отправить'}</span>
          </button>
        </div>
        {error && <div className="msg-composer-err">{error}</div>}
      </div>
    </div>
  )
}

export default function MessagesPage({ onUnreadChange }) {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const loadConversations = useCallback(() => {
    api.conversations()
      .then(data => {
        setItems(data)
        setLoading(false)
        onUnreadChange?.()
      })
      .catch(() => setLoading(false))
  }, [onUnreadChange])

  useEffect(() => {
    loadConversations()
    const t = setInterval(loadConversations, 15000)
    return () => clearInterval(t)
  }, [loadConversations])

  return (
    <section className="page active msg-page">
      <div className={`msg-shell${userId ? ' has-thread' : ''}`}>
        <aside className="msg-side">
          <div className="msg-side-head">
            <h1 className="msg-side-title">Сообщения</h1>
            <NicknameSearch />
          </div>

          <div className="msg-list">
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 4 }}>
                {[1, 2, 3, 4].map(i => <SkeletonMessageRow key={i} />)}
              </div>
            ) : items.length === 0 ? (
              <div className="msg-list-empty">
                Переписок пока нет. Введите точный никнейм собеседника выше, чтобы начать чат.
              </div>
            ) : (
              items.map(c => {
                const active = String(c.partner.id) === String(userId)
                return (
                  <button
                    key={c.partner.id}
                    type="button"
                    onClick={() => navigate(`/messages/${c.partner.id}`)}
                    className={`msg-item${active ? ' is-active' : ''}${c.unread > 0 ? ' is-unread' : ''}`}
                  >
                    <Avatar name={c.partner.name} avatarUrl={c.partner.avatarUrl} size={42} />
                    <div className="msg-item-body">
                      <div className="msg-item-top">
                        <span className="msg-item-name">{c.partner.name}</span>
                        <span className="msg-item-time">{timeAgo(c.lastMessage.createdAt)}</span>
                      </div>
                      <div className="msg-item-preview">
                        {c.lastMessage.isMine ? 'Вы: ' : ''}{c.lastMessage.text}
                      </div>
                    </div>
                    {c.unread > 0 && <span className="msg-unread-badge">{c.unread}</span>}
                  </button>
                )
              })
            )}
          </div>
        </aside>

        {userId ? (
          <Thread
            key={userId}
            userId={userId}
            onUnreadChange={onUnreadChange}
            onMessageSent={loadConversations}
          />
        ) : (
          <div className="msg-main">
            <div className="msg-placeholder">
              <b>Выберите диалог</b>
              <span>Откройте переписку из списка слева или найдите участника по никнейму</span>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
