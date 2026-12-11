import { useState, useRef } from 'react'
import { api } from '../api'
import { Avatar, AutoTextarea, UserName, formatDate, compressImage } from './social'
import '../social.css'

function PaperclipIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.44 11.05l-9.19 9.19a5 5 0 0 1-7.07-7.07l9.19-9.19a3.5 3.5 0 0 1 4.95 4.95l-9.2 9.19a1.5 1.5 0 0 1-2.12-2.12l8.49-8.48" />
    </svg>
  )
}

function PaperPlaneIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" /><path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function ChatIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function HeartIcon({ filled }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

function CommentComposer({ user, avatarUrl, onSubmit }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async () => {
    const trimmed = text.trim()
    if (!trimmed || sending) return
    setSending(true)
    try {
      await onSubmit(trimmed)
      setText('')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="wall-cmt-form">
      <Avatar name={user?.name} avatarUrl={avatarUrl} size={32} />
      <AutoTextarea
        className="wall-cmt-input"
        value={text}
        onChange={setText}
        onEnter={submit}
        placeholder="Написать комментарий... (Enter — отправить)"
        minHeight={36}
      />
      <button
        type="button"
        className="wall-cmt-send"
        onClick={submit}
        disabled={!text.trim() || sending}
      >
        <PaperPlaneIcon />
        <span>Отправить</span>
      </button>
    </div>
  )
}

export function PostCard({ post, user, avatarUrl, onReact, onComment, onDelete, onDeleteComment }) {
  const [visibleCount, setVisibleCount] = useState(3)
  const [showComposer, setShowComposer] = useState(false)

  const comments = post.comments || []
  const shown = comments.slice(-visibleCount)
  const hasMore = comments.length > visibleCount
  const isAuthor = post.author.id === user?.id

  return (
    <article className="wall-post">
      <div className="wall-post-head">
        <Avatar name={post.author.name} avatarUrl={post.author.avatarUrl} size={40}
          userId={post.author.id} clickable />
        <div className="wall-post-author">
          <div className="wall-post-author-row">
            <UserName id={post.author.id} name={post.author.name} size={14.5} />
            {post.author.rank !== undefined && (
              <span className="wall-post-rank">Ранг {post.author.rank}</span>
            )}
          </div>
          <div className="wall-post-date">{formatDate(post.createdAt)}</div>
        </div>
        {isAuthor && onDelete && (
          <button type="button" className="wall-post-del" onClick={() => onDelete(post.id)} title="Удалить пост">
            <TrashIcon />
          </button>
        )}
      </div>

      {post.text && <p className="wall-post-text">{post.text}</p>}

      {post.imageUrl && (
        <div className="wall-post-img">
          <img src={post.imageUrl} alt="" loading="lazy" />
        </div>
      )}

      <div className="wall-post-bar">
        {(() => {
          const likeCount = post.reactions?.heart || 0
          const liked = post.myReaction === 'heart'
          return (
            <button
              type="button"
              onClick={() => onReact(post.id, 'heart')}
              className={`wall-react is-like${liked ? ' is-active' : ''}`}
              aria-label="Нравится"
            >
              <HeartIcon filled={liked} />
              {likeCount > 0 && <span>{likeCount}</span>}
            </button>
          )
        })()}

        <button
          type="button"
          onClick={() => setShowComposer(v => !v)}
          className={`wall-cmt-toggle${showComposer ? ' is-open' : ''}`}
          aria-label="Комментарии"
        >
          <ChatIcon />
          <span>{comments.length}</span>
        </button>
      </div>

      {(shown.length > 0 || showComposer) && (
        <div className="wall-comments">
          {hasMore && (
            <button
              type="button"
              className="wall-cmt-more"
              onClick={() => setVisibleCount(c => c + 5)}
            >
              Показать предыдущие ({comments.length - visibleCount})
            </button>
          )}
          {shown.map(c => {
            const canDelete = c.author.id === user?.id || isAuthor
            return (
              <div key={c.id} className="wall-cmt">
                <Avatar name={c.author.name} avatarUrl={c.author.avatarUrl} size={28}
                  userId={c.author.id} clickable />
                <div className="wall-cmt-body">
                  <div className="wall-cmt-head">
                    <UserName id={c.author.id} name={c.author.name} size={13} />
                    {c.author.position && <span className="wall-cmt-pos">{c.author.position}</span>}
                    <span className="wall-cmt-date">{formatDate(c.createdAt)}</span>
                    {canDelete && onDeleteComment && (
                      <button
                        type="button"
                        className="wall-post-del"
                        style={{ width: 24, height: 24, marginLeft: 'auto' }}
                        onClick={() => onDeleteComment(post.id, c.id)}
                        title="Удалить комментарий"
                      >
                        <TrashIcon />
                      </button>
                    )}
                  </div>
                  <p className="wall-cmt-text">{c.text}</p>
                </div>
              </div>
            )
          })}

          {showComposer && (
            <CommentComposer
              user={user}
              avatarUrl={avatarUrl}
              onSubmit={async text => {
                await onComment(post.id, text)
                setShowComposer(false)
              }}
            />
          )}
        </div>
      )}
    </article>
  )
}

export function PostComposer({ user, avatarUrl, onPublished }) {
  const [text, setText] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  const pickImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const compressed = await compressImage(file)
      const { imageUrl: url } = await api.uploadPostImage(compressed)
      setImageUrl(url)
    } catch (err) {
      setError(err.message || 'Не удалось загрузить изображение')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const publish = async () => {
    const trimmed = text.trim()
    if ((!trimmed && !imageUrl) || publishing) return
    setPublishing(true)
    setError('')
    try {
      const newPost = await api.createPost(trimmed, imageUrl)
      onPublished(newPost)
      setText('')
      setImageUrl('')
    } catch (e) {
      setError(e.message || 'Не удалось опубликовать пост')
    } finally {
      setPublishing(false)
    }
  }

  const canPublish = (text.trim() || imageUrl) && !publishing && !uploading

  return (
    <div className="wall-compose">
      <div className="wall-compose-top">
        <Avatar name={user?.name} avatarUrl={avatarUrl} size={40} />
        <AutoTextarea
          className="wall-compose-input"
          value={text}
          onChange={setText}
          placeholder="Поделитесь мыслями, прогрессом или вопросом с участниками..."
          minHeight={54}
        />
      </div>

      {imageUrl && (
        <div className="wall-compose-preview">
          <div className="wall-compose-imgwrap">
            <img src={imageUrl} alt="" />
            <button type="button" className="wall-compose-remove" onClick={() => setImageUrl('')}>
              Убрать
            </button>
          </div>
        </div>
      )}

      {error && <div className="wall-compose-err">{error}</div>}

      <div className="wall-compose-foot">
        <input ref={fileRef} type="file" accept="image/*" onChange={pickImage} style={{ display: 'none' }} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className={`wall-attach-btn${imageUrl ? ' has-file' : ''}`}
          title={uploading ? 'Загрузка...' : imageUrl ? 'Заменить фото' : 'Прикрепить фото'}
          aria-label={uploading ? 'Загрузка...' : imageUrl ? 'Заменить фото' : 'Прикрепить фото'}
        >
          <PaperclipIcon />
        </button>

        <button
          type="button"
          className="wall-publish-btn"
          onClick={publish}
          disabled={!canPublish}
        >
          <PaperPlaneIcon />
          <span>{publishing ? 'Публикуем...' : 'Опубликовать'}</span>
        </button>
      </div>
    </div>
  )
}

// Общая логика ленты: реакции, комментарии, удаление — переиспользуется
// и на «Стене», и в профиле пользователя.
export function usePostActions(setPosts, reload) {
  const handleReact = async (postId, reaction) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p
      const wasActive = p.myReaction === reaction
      const reactions = { ...p.reactions }
      if (p.myReaction) reactions[p.myReaction] = Math.max(0, (reactions[p.myReaction] || 0) - 1)
      if (!wasActive) reactions[reaction] = (reactions[reaction] || 0) + 1
      return { ...p, reactions, myReaction: wasActive ? null : reaction }
    }))
    try {
      const result = await api.reactToPost(postId, reaction)
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, reactions: result.reactions, myReaction: result.myReaction } : p))
    } catch {
      reload()
    }
  }

  const handleComment = async (postId, text) => {
    const newComment = await api.addComment(postId, text)
    setPosts(prev => prev.map(p => p.id === postId
      ? { ...p, comments: [...(p.comments || []), newComment] }
      : p))
  }

  const handleDelete = async (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId))
    try { await api.deletePost(postId) } catch { reload() }
  }

  const handleDeleteComment = async (postId, commentId) => {
    setPosts(prev => prev.map(p => p.id === postId
      ? { ...p, comments: (p.comments || []).filter(c => c.id !== commentId) }
      : p))
    try { await api.deleteComment(postId, commentId) } catch { reload() }
  }

  return { handleReact, handleComment, handleDelete, handleDeleteComment }
}
