import { useEffect, useState } from 'react'
import SelfCheck from '../../components/SelfCheck'

/* ─── Shared UI (1-в-1 в стиле PythonOopLikbez) ─── */
const Code = ({ code, lang = 'python' }) => {
  const commentPrefix = '#'
  const lines = code.split('\n')
  return (
    <div className="theory-code-block">
      <div className="theory-code-label">{lang}</div>
      <pre className="theory-code">
        <code>
          {lines.map((line, i) => {
            const idx = line.indexOf(commentPrefix)
            if (idx === -1) return <span key={i}>{line}{i < lines.length - 1 ? '\n' : ''}</span>
            const before = line.slice(0, idx)
            const sq = (before.match(/'/g) || []).length
            const dq = (before.match(/"/g) || []).length
            if (sq % 2 !== 0 || dq % 2 !== 0) return <span key={i}>{line}{i < lines.length - 1 ? '\n' : ''}</span>
            return (
              <span key={i}>
                <span style={{ color: 'var(--text-primary)' }}>{before}</span>
                <span style={{ color: '#6b7280' }}>{line.slice(idx)}</span>
                {i < lines.length - 1 ? '\n' : ''}
              </span>
            )
          })}
        </code>
      </pre>
    </div>
  )
}

const Note = ({ children }) => (
  <div style={{ background: 'rgba(255,214,10,0.05)', border: '1px solid rgba(255,214,10,0.18)', borderRadius: 8, padding: '12px 16px', margin: '14px 0', color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.7 }}>
    <span style={{ color: 'var(--accent-lime)', fontWeight: 700, marginRight: 6 }}>💡</span>{children}
  </div>
)

const Warn = ({ children }) => (
  <div style={{ background: 'rgba(255,100,100,0.07)', border: '1px solid rgba(255,100,100,0.25)', borderRadius: 8, padding: '12px 16px', margin: '14px 0', color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.7 }}>
    <span style={{ color: '#f87171', fontWeight: 700, marginRight: 6 }}>⚠️</span>{children}
  </div>
)

const SectionTitle = ({ id, children }) => (
  <h2 id={id} style={{ color: 'var(--text-primary)', fontSize: 'clamp(17px, 3vw, 21px)', fontWeight: 700, margin: '44px 0 14px', paddingTop: 8, borderBottom: '1px solid var(--border-color)', paddingBottom: 10, scrollMarginTop: 80 }}>{children}</h2>
)

const SubTitle = ({ id, children }) => (
  <h3 id={id} style={{ color: 'var(--text-primary)', fontSize: 'clamp(13px, 2vw, 16px)', fontWeight: 600, margin: '26px 0 10px', scrollMarginTop: 80 }}>{children}</h3>
)

const P = ({ children, style }) => (
  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8, margin: '10px 0', ...style }}>{children}</p>
)

const Ul = ({ items }) => (
  <ul style={{ paddingLeft: 20, margin: '10px 0' }}>
    {items.map((item, i) => <li key={i} style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8, marginBottom: 4 }}>{item}</li>)}
  </ul>
)

/* ─── Method / reference table ─── */
const MT = ({ headers = ['Функция', 'Что делает', 'Пример'], rows }) => (
  <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 8, margin: '14px 0' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr>{headers.map((h, i) => (
          <th key={i} style={{ padding: '8px 14px', textAlign: 'left', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', borderBottom: '2px solid var(--border-color)', fontWeight: 700 }}>{h}</th>
        ))}</tr>
      </thead>
      <tbody>
        {rows.map(([cmd, desc, ex], i) => (
          <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
            <td style={{ padding: '7px 14px', fontFamily: 'monospace', color: 'var(--accent-lime)', whiteSpace: 'nowrap' }}>{cmd}</td>
            <td style={{ padding: '7px 14px', color: 'var(--text-secondary)' }}>{desc}</td>
            <td style={{ padding: '7px 14px', fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: 12, whiteSpace: 'nowrap' }}>{ex}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

/* ─── Comparison table ─── */
const CT = ({ headers, rows }) => (
  <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 8, margin: '14px 0' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr>{headers.map((h, i) => (
          <th key={i} style={{ padding: '8px 14px', textAlign: 'left', background: 'var(--bg-secondary)', color: i === 0 ? 'var(--text-secondary)' : 'var(--accent-lime)', borderBottom: '2px solid var(--border-color)', fontWeight: 700, whiteSpace: 'nowrap' }}>{h}</th>
        ))}</tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding: '7px 14px', color: j === 0 ? 'var(--accent-lime)' : 'var(--text-primary)', fontFamily: j === 0 ? 'monospace' : 'inherit', fontWeight: j === 0 ? 600 : 400 }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

/* ─── Checklist box ─── */
const Checklist = ({ items }) => (
  <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 10, padding: '18px 22px', margin: '18px 0' }}>
    {items.map((item, i) => (
      <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '7px 0', borderBottom: i < items.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
        <span style={{ color: 'var(--accent-lime)', fontSize: 14, marginTop: 1 }}>☐</span>
        <span style={{ color: 'var(--text-secondary)', fontSize: 13.5, lineHeight: 1.7 }}>{item}</span>
      </div>
    ))}
  </div>
)

/* ─── Задача с раскрываемым решением ─── */
const DIFF_STYLE = {
  easy:   { bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.3)',  text: '#4ade80', label: 'Лёгкая' },
  medium: { bg: 'rgba(234,179,8,0.1)',  border: 'rgba(234,179,8,0.3)',  text: '#facc15', label: 'Средняя' },
  hard:   { bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.3)',  text: '#f87171', label: 'Сложная' },
}

function TaskCard({ n, difficulty, title, children, solution }) {
  const [open, setOpen] = useState(false)
  const d = DIFF_STYLE[difficulty]
  return (
    <div style={{ border: '1px solid var(--border-color)', borderRadius: 10, padding: '18px 20px', margin: '14px 0', background: 'var(--bg-secondary)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--text-tertiary)', fontSize: 13 }}>#{n}</span>
        <span style={{ background: d.bg, border: `1px solid ${d.border}`, color: d.text, borderRadius: 6, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>{d.label}</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 14.5 }}>{title}</span>
      </div>
      <div style={{ fontSize: 13.5, lineHeight: 1.75 }}>{children}</div>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ marginTop: 10, background: 'transparent', border: '1px solid var(--border-color)', color: open ? 'var(--text-tertiary)' : 'var(--accent-lime)', borderRadius: 6, padding: '6px 14px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
      >
        {open ? 'Скрыть решение' : 'Показать решение →'}
      </button>
      {open && <div style={{ marginTop: 12 }}>{solution}</div>}
    </div>
  )
}

/* ─── TOC ─── */
const TOC_ITEMS = [
  { id: 'intro',        label: '1. Зачем в Python столько разных часов' },
  { id: 'time',         label: '2. time.time() — настенные часы' },
  { id: 'perf',         label: '3. perf_counter() и perf_counter_ns()' },
  { id: 'monotonic',    label: '4. monotonic() и monotonic_ns()' },
  { id: 'process',      label: '5. process_time() и process_time_ns()' },
  { id: 'thread',       label: '6. thread_time() и thread_time_ns()' },
  { id: 'ns',           label: '7. Зачем нужны *_ns() версии (float vs int)' },
  { id: 'compare',      label: '8. Сводная таблица всех часов' },
  { id: 'when',         label: '9. Когда какой таймер использовать' },
  { id: 'pitfalls',     label: '10. Частые ошибки и time.get_clock_info()' },
  { id: 'extras',       label: '11. Остальные полезные функции модуля time' },
  { id: 'checklist',    label: 'Чек-лист «знаю ли я модуль time»' },
  { id: 'practice',     label: 'Задачи для практики (10 шт.)' },
]

/* ═══════════════════════════════════════════════════ */
export default function PythonTimeLikbez({ onBack }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div style={{ maxWidth: '100%', padding: 'clamp(16px, 4vw, 32px) clamp(12px, 3vw, 24px)' }}>

      {/* Back */}
      <button onClick={onBack} style={{ background: 'none', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '6px 14px', borderRadius: 6, fontSize: 13, cursor: 'pointer', marginBottom: 28 }}>
        Назад к ликбезам
      </button>

      {/* Hero */}
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12, padding: 'clamp(20px, 4vw, 36px)', marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 8, padding: '6px 14px', color: '#60a5fa', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>PYTHON</div>
          <div style={{ color: 'var(--text-tertiary)', fontSize: 12, display: 'flex', alignItems: 'center' }}>База → Production и собеседования</div>
        </div>
        <h1 style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(24px, 5vw, 38px)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2, marginBottom: 12 }}>
          Модуль time в Python — полный ликбез
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, maxWidth: 680 }}>
          Все виды часов в стандартном модуле <code>time</code>: <code>time()</code>, <code>perf_counter()</code>,
          <code>monotonic()</code>, <code>process_time()</code>, <code>thread_time()</code> и их наносекундные версии <code>*_ns()</code>.
          Разбираем, как они устроены под капотом ОС, в чём принципиальные отличия и когда какой выбрать.
        </p>
        <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['Python 3.7+', '11 глав', '~35 мин', '10 задач с разбором'].map(t => (
            <span key={t} style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 6, padding: '4px 10px', fontSize: 12, color: 'var(--text-tertiary)' }}>{t}</span>
          ))}
        </div>
      </div>

      {/* TOC */}
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 10, padding: 'clamp(16px, 3vw, 24px)', marginBottom: 44 }}>
        <div style={{ color: 'var(--text-tertiary)', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 }}>Содержание</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '6px 24px' }}>
          {TOC_ITEMS.map(item => (
            <button key={item.id} onClick={() => scrollTo(item.id)} style={{ background: 'none', border: 'none', textAlign: 'left', padding: '4px 0', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer', transition: 'color 0.15s' }}
              onMouseEnter={e => e.target.style.color = 'var(--accent-lime)'}
              onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
            >{item.label}</button>
          ))}
        </div>
      </div>

      {/* ─── 1. Введение ─── */}
      <SectionTitle id="intro">1. Зачем в Python столько разных часов</SectionTitle>
      <P>Новичок почти всегда использует <code>time.time()</code> для всего подряд: и чтобы записать дату события в базу, и чтобы замерить скорость функции, и чтобы поставить таймаут на HTTP-запрос. В продакшене это источник хитрых багов — от отрицательных длительностей до «вечных» таймаутов.</P>
      <P>В операционной системе на самом деле есть <strong style={{ color: 'var(--text-primary)' }}>несколько разных аппаратных и системных счётчиков</strong>, потому что задачи «который сейчас час?», «сколько прошло времени?» и «сколько работал процессор?» — это три принципиально разные задачи.</P>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, margin: '20px 0' }}>
        {[
          { label: 'Настенные часы', desc: 'time.time() — календарное время (UTC). Может прыгать вперёд и назад при синхронизации.' },
          { label: 'Монотонный секундомер', desc: 'monotonic() и perf_counter() — только вперёд. Идеальны для интервалов, дедлайнов и бенчмарков.' },
          { label: 'CPU-счётчик процесса', desc: 'process_time() — сколько реально работал процессор, не считая sleep() и ожидание сети.' },
          { label: 'CPU-счётчик потока', desc: 'thread_time() — то же самое, но только для одного текущего потока.' },
        ].map(g => (
          <div key={g.label} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 14 }}>
            <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent-lime)', fontSize: 13.5, marginBottom: 6 }}>{g.label}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{g.desc}</div>
          </div>
        ))}
      </div>

      <Note>Большинство функций часов в Python появились в <strong>PEP 418</strong> (Python 3.3), а их целочисленные наносекундные аналоги <code>*_ns()</code> — в <strong>PEP 564</strong> (Python 3.7).</Note>

      {/* ─── 2. time.time() ─── */}
      <SectionTitle id="time">2. time.time() — настенные часы (Wall-Clock)</SectionTitle>
      <P><code>time.time()</code> возвращает количество секунд (<code>float</code>), прошедших с <strong style={{ color: 'var(--text-primary)' }}>Unix Epoch</strong> — полуночи 1 января 1970 года по UTC (<code>1970-01-01 00:00:00 UTC</code>). Это называется <strong style={{ color: 'var(--text-primary)' }}>Unix timestamp</strong>.</P>

      <Code code={`import time

ts = time.time()
print(ts)            # 1796731730.482193 (float, секунды с 1970-01-01 UTC)
print(int(ts))       # 1796731730        (целые секунды)

# Наносекундная версия (int, без потери точности float):
ts_ns = time.time_ns()
print(ts_ns)         # 1796731730482193152`} />

      <SubTitle id="time-why-not-measure">Почему time.time() нельзя использовать для замеров и таймаутов</SubTitle>
      <P>Настенные часы привязаны к системному времени ОС, которое постоянно корректируется службой синхронизации (NTP / systemd-timesyncd) или вручную пользователем. Если во время работы программы системные часы перевели на 2 секунды назад:</P>

      <Code code={`import time

# ПЛОХО: замер через time.time()
start = time.time()
# ... здесь NTP скорректировал системное время на -2 секунды ...
elapsed = time.time() - start
print(elapsed)  # -1.85  <-- отрицательное время!`} />

      <Warn>
        <strong>Главное правило:</strong> <code>time.time()</code> отвечает на вопрос <strong>«когда это произошло в реальном мире?»</strong> (timestamp для БД, логов, JWT <code>exp</code>, подписи запросов, имён файлов). Для измерения длительности и таймаутов используйте <code>perf_counter()</code> или <code>monotonic()</code>.
      </Warn>

      <SelfCheck questions={[
        { q: 'Что возвращает time.time()?', a: 'Число с плавающей точкой (float) — количество секунд с 1 января 1970 года 00:00:00 UTC (Unix Epoch).' },
        { q: 'Почему time.time() опасен для замера длительности операции?', a: 'Системные часы не монотонны: NTP-синхронизация или ручной перевод времени могут сдвинуть их назад или вперёд, из-за чего разница t2 - t1 станет отрицательной или завышенной.' },
      ]} />

      {/* ─── 3. perf_counter() и perf_counter_ns() ─── */}
      <SectionTitle id="perf">3. time.perf_counter() и time.perf_counter_ns()</SectionTitle>
      <P><code>time.perf_counter()</code> — <strong style={{ color: 'var(--text-primary)' }}>самый точный монотонный секундомер</strong>, доступный в системе. Он создан специально для измерения коротких и средних интервалов времени (бенчмарки, замер времени выполнения функций, профилирование запросов).</P>
      <P><code>time.perf_counter_ns()</code> делает ровно то же самое, но возвращает <strong style={{ color: 'var(--text-primary)' }}>целое число наносекунд (<code>int</code>)</strong>, а не <code>float</code>.</P>

      <Ul items={[
        <><strong style={{ color: 'var(--text-primary)' }}>Монотонность:</strong> никогда не идёт назад (не зависит от NTP и перевода системных часов).</>,
        <><strong style={{ color: 'var(--text-primary)' }}>Точка отсчёта не определена:</strong> само значение <code>perf_counter()</code> (например, <code>45123.81</code>) бессмысленно — имеет смысл только <strong>разница</strong> <code>t2 - t1</code>.</>,
        <><strong style={{ color: 'var(--text-primary)' }}>Включает время сна и ожидания:</strong> время в <code>time.sleep()</code>, ожидания диска и сети <strong>учитывается</strong>.</>,
        <><strong style={{ color: 'var(--text-primary)' }}>Область действия:</strong> общесистемные часы (в рамках одного запуска ОС значения сравнимы между потоками и процессами).</>,
      ]} />

      <Code code={`import time

# Замер функции в секундах (float)
start = time.perf_counter()
total = sum(i * i for i in range(1_000_000))
elapsed = time.perf_counter() - start
print(f"Выполнено за {elapsed:.6f} сек")   # Выполнено за 0.048312 сек

# То же самое в наносекундах (int — без ошибок округления float)
start_ns = time.perf_counter_ns()
time.sleep(0.05)
elapsed_ns = time.perf_counter_ns() - start_ns
print(f"Прошло {elapsed_ns} нс ({elapsed_ns / 1_000_000:.2f} мс)")  # ~50.12 мс`} />

      <Note>Под капотом на Linux используется <code>CLOCK_MONOTONIC</code>, на macOS — <code>mach_absolute_time()</code>, на Windows — <code>QueryPerformanceCounter()</code>. Разрешение обычно составляет десятки наносекунд.</Note>

      {/* ─── 4. monotonic() и monotonic_ns() ─── */}
      <SectionTitle id="monotonic">4. time.monotonic() и time.monotonic_ns()</SectionTitle>
      <P><code>time.monotonic()</code> возвращает значение <strong style={{ color: 'var(--text-primary)' }}>монотонных часов</strong> в секундах (<code>float</code>), которые гарантированно не могут пойти назад. <code>time.monotonic_ns()</code> возвращает то же значение в целых наносекундах (<code>int</code>).</P>
      <P>Как и у <code>perf_counter()</code>, абсолютное значение не привязано к календарной дате (часто это uptime системы) — осмысленна только разница <code>end - start</code>. Время сна (<code>time.sleep()</code>) и I/O-ожидания <strong style={{ color: 'var(--text-primary)' }}>включается</strong>.</P>

      <Code code={`import time

# Пример 1: надёжный таймаут (не сломается при переводе часов)
deadline = time.monotonic() + 5.0   # ждём максимум 5 секунд
while time.monotonic() < deadline:
    if check_ready():
        break
    time.sleep(0.1)

# Пример 2: простой TTL-кеш в памяти с точностью до наносекунд
TTL_NS = 60 * 1_000_000_000  # 60 секунд
cache = {}  # key -> (value, expires_at_ns)

def cache_set(key, value):
    cache[key] = (value, time.monotonic_ns() + TTL_NS)

def cache_get(key):
    item = cache.get(key)
    if item is None:
        return None
    value, expires_at = item
    if time.monotonic_ns() > expires_at:
        del cache[key]
        return None
    return value`} />

      <SubTitle id="monotonic-vs-perf">В чём отличие monotonic() от perf_counter()?</SubTitle>
      <P>На современных Linux и macOS обе функции часто смотрят на один и тот же системный источник часов, но <strong style={{ color: 'var(--text-primary)' }}>их контракт и назначение различаются</strong>:</P>
      <Ul items={[
        <><strong style={{ color: 'var(--text-primary)' }}><code>perf_counter()</code></strong> — приоритет на <strong>максимально возможное разрешение</strong> для коротких замеров и бенчмарков. До Python 3.10 на некоторых платформах мог быть не строго монотонным, сейчас монотонен, но семантически предназначен именно для измерения производительности.</>,
        <><strong style={{ color: 'var(--text-primary)' }}><code>monotonic()</code></strong> — приоритет на <strong>стабильность и строгую монотонность на длинных интервалах</strong> (дедлайны, таймауты, TTL, расписание, <code>asyncio</code> loop clock). На Windows <code>monotonic()</code> использует <code>GetTickCount64()</code> (~15.6 мс разрешение, зато сверхдёшево и стабильно), а <code>perf_counter()</code> — <code>QueryPerformanceCounter()</code> (~100 нс разрешение).</>,
      ]} />

      <Note>Стандартный <code>asyncio.get_running_loop().time()</code> под капотом использует именно <code>time.monotonic()</code> — чтобы таймауты корутин не сбивались от NTP.</Note>

      {/* ─── 5. process_time() и process_time_ns() ─── */}
      <SectionTitle id="process">5. time.process_time() и time.process_time_ns()</SectionTitle>
      <P><code>time.process_time()</code> возвращает <strong style={{ color: 'var(--text-primary)' }}>чистое процессорное время (CPU time) текущего процесса</strong> — сумму user time (ваш Python-код) и system time (системные вызовы ядра от имени этого процесса). <code>time.process_time_ns()</code> — то же самое в целых наносекундах (<code>int</code>).</P>
      <P><strong style={{ color: 'var(--text-primary)' }}>Ключевое отличие:</strong> время, когда процесс «спит» (<code>time.sleep()</code>, ожидание ответа от БД/сети, чтение с диска, ожидание блокировки), <strong style={{ color: 'var(--text-primary)' }}>НЕ учитывается</strong>!</P>

      <Code code={`import time

t_wall = time.perf_counter()
t_cpu  = time.process_time()

time.sleep(1.0)                     # процесс спит — CPU простаивает
_ = sum(i * i for i in range(500_000))  # CPU реально работает

print(f"perf_counter: {time.perf_counter() - t_wall:.4f} сек")  # ~1.0300 сек
print(f"process_time: {time.process_time() - t_cpu:.4f} сек")   # ~0.0300 сек

# Наносекундная версия:
c1 = time.process_time_ns()
_ = sorted(range(100_000, 0, -1))
c2 = time.process_time_ns()
print(f"CPU процесса: {(c2 - c1) / 1_000_000:.2f} мс")`} />

      <SubTitle id="process-multithread">Важная особенность в многопоточном коде</SubTitle>
      <P><code>process_time()</code> суммирует CPU-время <strong style={{ color: 'var(--text-primary)' }}>всех потоков процесса</strong>. Если у вас 4 потока одновременно грузят 4 ядра (например, в NumPy или C-расширениях без GIL) в течение 1 реальной секунды, то <code>perf_counter()</code> покажет <code>~1.0 сек</code>, а <code>process_time()</code> — <strong style={{ color: 'var(--text-primary)' }}><code>~4.0 сек</code></strong>!</P>

      <SelfCheck questions={[
        { q: 'Сколько покажет time.process_time() для программы, в которой только time.sleep(5)?', a: 'Почти 0 секунд (тысячные доли секунды), потому что во время sleep() процесс не потребляет CPU.' },
        { q: 'Может ли разница process_time() оказаться больше, чем разница perf_counter()?', a: 'Да! Если процесс использует несколько ядер параллельно (например, через C-библиотеки вроде NumPy/PyTorch), суммарное CPU-время всех потоков может превышать реальное (wall) время.' },
      ]} />

      {/* ─── 6. thread_time() и thread_time_ns() ─── */}
      <SectionTitle id="thread">6. time.thread_time() и time.thread_time_ns()</SectionTitle>
      <P><code>time.thread_time()</code> возвращает <strong style={{ color: 'var(--text-primary)' }}>чистое CPU-время только текущего потока</strong> (user + system time), не включая <code>time.sleep()</code>, I/O-ожидание и работу других потоков процесса. <code>time.thread_time_ns()</code> — то же самое в целых наносекундах (<code>int</code>).</P>

      <Code code={`import threading
import time

def worker(name, load):
    t_proc = time.process_time()
    t_thr  = time.thread_time()

    time.sleep(0.2)                      # сон не считается нигде
    _ = sum(i * i for i in range(load))  # работа этого потока

    print(
        f"{name}: thread_time={time.thread_time() - t_thr:.4f}s, "
        f"process_time={time.process_time() - t_proc:.4f}s"
    )

# Запускаем «тяжёлый» и «лёгкий» потоки одновременно
t1 = threading.Thread(target=worker, args=("heavy", 2_000_000))
t2 = threading.Thread(target=worker, args=("light", 100_000))
t1.start(); t2.start()
t1.join(); t2.join()

# light увидит маленькое thread_time (только своя работа),
# но большое process_time (включая работу heavy-потока)!`} />

      <Code code={`import time

# Наносекундная версия для точного профилирования потока
start_ns = time.thread_time_ns()
_ = [x ** 2 for x in range(10_000)]
cpu_ns = time.thread_time_ns() - start_ns
print(f"Поток потратил {cpu_ns:,} нс CPU")`} />

      <Warn>
        <code>thread_time()</code> поддерживается не на всех экзотических ОС (на Linux, macOS, Windows, FreeBSD работает). Проверить поддержку можно через <code>hasattr(time, 'thread_time')</code>. Также помните: значение <code>thread_time()</code>, взятое в одном потоке, <strong>нельзя вычитать</strong> из значения, взятого в другом потоке!
      </Warn>

      {/* ─── 7. Зачем нужны *_ns() ─── */}
      <SectionTitle id="ns">7. Зачем нужны *_ns() версии (float vs int)</SectionTitle>
      <P>У каждых часов в модуле <code>time</code> есть брат-близнец с суффиксом <code>_ns</code>: <code>time_ns()</code>, <code>perf_counter_ns()</code>, <code>monotonic_ns()</code>, <code>process_time_ns()</code>, <code>thread_time_ns()</code>. Они появились в Python 3.7 (PEP 564) из-за ограничения формата <code>float</code> (IEEE 754 binary64).</P>

      <P>У числа <code>float</code> всего <strong style={{ color: 'var(--text-primary)' }}>53 бита мантиссы</strong> (~15–17 значащих десятичных цифр). Когда число секунд становится большим, на дробную часть (наносекунды) просто не хватает битов:</P>

      <Code code={`import time

# 1) time.time() ≈ 1.79 * 10^9 секунд (~10 цифр до запятой)
#    На дробную часть остаётся ~6-7 цифр → потеря точности до ~200-250 наносекунд!
t1 = time.time()
t2 = time.time()
print(t2 - t1)                 # часто 0.0 или грубый шаг ~2.38e-07 сек

# 2) time.time_ns() возвращает int (в Python int имеет бесконечную точность!)
n1 = time.time_ns()
n2 = time.time_ns()
print(n2 - n1)                 # точная разница в наносекундах, например 125

# 3) Даже perf_counter() после 104 дней аптайма сервера (9_007_199 сек)
#    начинает терять точность наносекунд в float — а perf_counter_ns() никогда!`} />

      <Note>
        <strong>Простое правило:</strong> если вы пишете обычный код (секунды/миллисекунды) — <code>perf_counter()</code> и <code>monotonic()</code> удобнее читать. Если вы делаете микробенчмарки, метрики с наносекундной точностью, или сервер работает месяцами без перезагрузки — берите <code>*_ns()</code> (и делите на <code>1e6</code> для мс или <code>1e9</code> для сек только при выводе).
      </Note>

      {/* ─── 8. Сводная таблица всех часов ─── */}
      <SectionTitle id="compare">8. Сводная таблица всех часов модуля time</SectionTitle>
      <P>Вся картина на одном экране — сохраняй как шпаргалку перед собеседованием:</P>

      <CT
        headers={['Функция', 'Тип и единицы', 'Монотонные?', 'Считает sleep / I/O?', 'Область', 'Главное назначение']}
        rows={[
          ['time.time()', 'float (сек)', 'Нет (может прыгать)', 'Да', 'Система (UTC)', 'Текущая дата/время, Unix timestamp'],
          ['time.time_ns()', 'int (нс)', 'Нет (может прыгать)', 'Да', 'Система (UTC)', 'Точный Unix timestamp без потерь float'],
          ['time.perf_counter()', 'float (сек)', 'Да', 'Да', 'Система', 'Бенчмарки и замер скорости кода'],
          ['time.perf_counter_ns()', 'int (нс)', 'Да', 'Да', 'Система', 'Микробенчмарки и точные замеры (нс)'],
          ['time.monotonic()', 'float (сек)', 'Да', 'Да', 'Система', 'Таймауты, дедлайны, TTL, rate-limit'],
          ['time.monotonic_ns()', 'int (нс)', 'Да', 'Да', 'Система', 'Таймауты и TTL в целых наносекундах'],
          ['time.process_time()', 'float (сек)', 'Да', 'Нет (только CPU)', 'Весь процесс', 'Замер CPU-нагрузки всего процесса'],
          ['time.process_time_ns()', 'int (нс)', 'Да', 'Нет (только CPU)', 'Весь процесс', 'Точный замер CPU процесса (нс)'],
          ['time.thread_time()', 'float (сек)', 'Да', 'Нет (только CPU)', 'Текущий поток', 'Замер CPU одного потока'],
          ['time.thread_time_ns()', 'int (нс)', 'Да', 'Нет (только CPU)', 'Текущий поток', 'Точный замер CPU одного потока (нс)'],
        ]}
      />

      {/* ─── 9. Когда какой использовать ─── */}
      <SectionTitle id="when">9. Когда какой таймер использовать</SectionTitle>
      <P>Быстрый алгоритм выбора — сопоставьте свою задачу с таблицей ниже:</P>

      <MT
        headers={['Задача из реальной жизни', 'Что использовать', 'Почему именно это']}
        rows={[
          ['Записать время создания заказа в БД / лог / JWT', 'time.time() или time.time_ns()', 'Нужна реальная календарная метка (Unix Epoch), понятная другим сервисам'],
          ['Замерить, сколько выполнялась функция / SQL-запрос', 'time.perf_counter() / _ns()', 'Максимальное разрешение + учитывает I/O и sleep + монотонный'],
          ['Таймаут, дедлайн, TTL кеша, retry, rate limiter', 'time.monotonic() / _ns()', 'Гарантированно идёт только вперёд, не ломается от NTP-синхронизации'],
          ['Сравнить два CPU-алгоритма (сортировка, парсинг)', 'time.process_time() / _ns()', 'Исключает шум от ОС, sleep и I/O — меряет только чистую работу процессора'],
          ['Найти «прожорливый» поток в многопоточном сервере', 'time.thread_time() / _ns()', 'Считает CPU только конкретного потока, игнорируя соседей'],
          ['Замерить I/O-bound vs CPU-bound долю функции', 'perf_counter() + process_time()', 'Разница (wall - cpu) показывает, сколько времени функция просто ждала'],
        ]}
      />

      <Code code={`import time

# Практический приём: разделяем реальное время и CPU-время
def profile_call(fn, *args, **kwargs):
    w0 = time.perf_counter_ns()
    c0 = time.process_time_ns()
    result = fn(*args, **kwargs)
    wall_ms = (time.perf_counter_ns() - w0) / 1_000_000
    cpu_ms  = (time.process_time_ns() - c0) / 1_000_000
    io_ms   = max(0.0, wall_ms - cpu_ms)
    print(f"wall={wall_ms:.2f} мс | cpu={cpu_ms:.2f} мс | ожидание/I/O≈{io_ms:.2f} мс")
    return result`} />

      {/* ─── 10. Частые ошибки и get_clock_info ─── */}
      <SectionTitle id="pitfalls">10. Частые ошибки и time.get_clock_info()</SectionTitle>

      <SubTitle id="pitfalls-list">4 классических бага с модулем time</SubTitle>
      <Ul items={[
        <><strong style={{ color: 'var(--text-primary)' }}>Баг 1: замер скорости через <code>time.time()</code>.</strong> При коррекции системных часов NTP получите отрицательную длительность или ложный спайк в метриках.</>,
        <><strong style={{ color: 'var(--text-primary)' }}>Баг 2: сериализация <code>monotonic()</code> или <code>perf_counter()</code> в БД / между серверами.</strong> Их точка отсчёта локальна для текущего запуска ОС — после перезагрузки сервера или на другой машине эти числа бессмысленны.</>,
        <><strong style={{ color: 'var(--text-primary)' }}>Баг 3: сравнение <code>thread_time()</code> между разными потоками.</strong> У каждого потока свой независимый счётчик — вычитать <code>t_thread_B - t_thread_A</code> нельзя.</>,
        <><strong style={{ color: 'var(--text-primary)' }}>Баг 4: ожидание точного <code>time.sleep(0.001)</code>.</strong> <code>sleep(x)</code> гарантирует, что поток проспит <strong>не меньше</strong> <code>x</code> секунд (планировщик ОС может разбудить его позже, особенно на Windows с тиком 15.6 мс).</>,
      ]} />

      <SubTitle id="clock-info">Как проверить реальную точность часов на вашей ОС</SubTitle>
      <P>В Python есть встроенная функция <code>time.get_clock_info(name)</code> — она показывает, какая именно функция ОС стоит под капотом, монотонны ли часы и каково их разрешение:</P>

      <Code code={`import time

for name in ('time', 'monotonic', 'perf_counter', 'process_time', 'thread_time'):
    info = time.get_clock_info(name)
    print(f"{name:13s} | impl={info.implementation:24s} | mono={str(info.monotonic):5s} | res={info.resolution:.1e}s")

# Пример вывода на Linux / macOS:
# time          | impl=clock_gettime(CLOCK_REALTIME)  | mono=False | res=1.0e-09s
# monotonic     | impl=clock_gettime(CLOCK_MONOTONIC) | mono=True  | res=1.0e-09s
# perf_counter  | impl=clock_gettime(CLOCK_MONOTONIC) | mono=True  | res=1.0e-09s
# process_time  | impl=clock_gettime(CLOCK_PROCESS_..) | mono=True | res=1.0e-09s
# thread_time   | impl=clock_gettime(CLOCK_THREAD_..)  | mono=True | res=1.0e-09s`} />

      {/* ─── 11. Остальные полезные функции модуля time ─── */}
      <SectionTitle id="extras">11. Остальные полезные функции модуля time</SectionTitle>
      <P>Помимо часов, в модуле <code>time</code> есть несколько базовых функций, которые часто встречаются в коде (для сложной работы с датами и часовыми поясами лучше брать <code>datetime</code> + <code>zoneinfo</code>):</P>

      <MT
        headers={['Функция', 'Что делает', 'Пример']}
        rows={[
          ['time.sleep(secs)', 'Приостанавливает текущий поток минимум на secs секунд (float)', 'time.sleep(0.5)'],
          ['time.gmtime(secs)', 'Timestamp → struct_time в UTC', 'time.gmtime(time.time())'],
          ['time.localtime(secs)', 'Timestamp → struct_time в локальном часовом поясе', 'time.localtime()'],
          ['time.strftime(fmt, t)', 'Форматирует struct_time в строку', 'time.strftime("%Y-%m-%d %H:%M", time.localtime())'],
          ['time.strptime(s, fmt)', 'Парсит строку в struct_time', 'time.strptime("2026-12-08", "%Y-%m-%d")'],
          ['time.get_clock_info(name)', 'Метаданные системных часов (implementation, resolution, monotonic)', 'time.get_clock_info("perf_counter")'],
        ]}
      />

      <SelfCheck questions={[
        { q: 'Можно ли сохранить значение time.monotonic() в базу данных и сравнить его после перезагрузки сервера?', a: 'Нет. Точка отсчёта monotonic() не привязана к календарю (обычно это время с запуска ОС) — после перезагрузки счётчик начнётся заново.' },
        { q: 'Зачем нужен суффикс _ns у функций часов?', a: 'Чтобы получать точное целое число наносекунд (int) без потери точности, присущей 64-битному float (53 бита мантиссы).' },
        { q: 'Как узнать, какая именно системная функция стоит под time.perf_counter() на вашей машине?', a: 'Вызвать time.get_clock_info("perf_counter").' },
      ]} />

      {/* ─── Чек-лист ─── */}
      <SectionTitle id="checklist">Чек-лист «знаю ли я модуль time»</SectionTitle>
      <Checklist items={[
        'Понимаю разницу между настенными часами (time.time) и монотонными (monotonic, perf_counter)',
        'Знаю, почему time.time() нельзя использовать для бенчмарков, таймаутов и TTL кеша',
        'Умею объяснить разницу между perf_counter() и monotonic() (точность vs стабильность/семантика)',
        'Знаю, что process_time() и thread_time() НЕ включают time.sleep() и ожидание I/O',
        'Понимаю отличие process_time() (все потоки процесса) от thread_time() (только текущий поток)',
        'Могу объяснить, почему *_ns() версии точнее float-версий (53 бита мантиссы IEEE 754)',
        'Знаю, что значения monotonic/perf_counter нельзя сохранять в БД или передавать между машинами',
        'Умею проверять реализацию и разрешение часов через time.get_clock_info()',
      ]} />

      {/* ─── Практика ─── */}
      <SectionTitle id="practice">Задачи для практики (10 шт.)</SectionTitle>

      <TaskCard n={1} difficulty="easy" title="Контекстный менеджер-таймер"
        solution={<Code code={`import time
from contextlib import contextmanager

@contextmanager
def timer(label="Блок"):
    start = time.perf_counter()
    try:
        yield
    finally:
        elapsed = (time.perf_counter() - start) * 1000
        print(f"{label}: {elapsed:.2f} мс")

with timer("Сумма квадратов"):
    sum(i * i for i in range(500_000))`} />}>
        <P style={{ margin: 0 }}>Напиши контекстный менеджер <code>timer(label)</code>, который выводит время выполнения блока кода в миллисекундах (даже если внутри случилось исключение). Какие часы нужно выбрать и почему?</P>
      </TaskCard>

      <TaskCard n={2} difficulty="easy" title="Увидеть разницу между perf_counter и process_time"
        solution={<Code code={`import time

w0, c0 = time.perf_counter(), time.process_time()
time.sleep(0.5)
_ = sum(range(1_000_000))
print(f"perf_counter: {time.perf_counter() - w0:.4f} с")  # ~0.52 с
print(f"process_time: {time.process_time() - c0:.4f} с")  # ~0.02 с`} />}>
        <P style={{ margin: 0 }}>Напиши короткий скрипт, в котором есть и <code>time.sleep(0.5)</code>, и вычисление <code>sum(range(1_000_000))</code>. Замерь его одновременно через <code>perf_counter()</code> и <code>process_time()</code> и объясни разницу в числах.</P>
      </TaskCard>

      <TaskCard n={3} difficulty="easy" title="Unix timestamp в секундах и наносекундах"
        solution={<Code code={`import time

sec = time.time()
ns  = time.time_ns()
print("секунды (float):", sec)
print("миллисекунды (int):", ns // 1_000_000)
print("наносекунды (int):", ns)`} />}>
        <P style={{ margin: 0 }}>Получи текущий Unix timestamp в целых миллисекундах без использования <code>float</code> (чтобы избежать погрешностей округления).</P>
      </TaskCard>

      <TaskCard n={4} difficulty="medium" title="Функция ожидания с таймаутом (wait_until)"
        solution={<Code code={`import time

def wait_until(predicate, timeout_sec, interval=0.05):
    deadline = time.monotonic() + timeout_sec
    while True:
        if predicate():
            return True
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            return False
        time.sleep(min(interval, remaining))`} />}>
        <P style={{ margin: 0 }}>Реализуй <code>wait_until(predicate, timeout_sec, interval=0.05)</code>, которая опрашивает функцию <code>predicate()</code>, пока она не вернёт <code>True</code> или не истечёт <code>timeout_sec</code>. Используй правильные часы для дедлайна и не проспи лишнего сверх остатка времени.</P>
      </TaskCard>

      <TaskCard n={5} difficulty="medium" title="TTL-кеш на monotonic_ns()"
        solution={<Code code={`import time

class TTLCache:
    def __init__(self, ttl_sec: float):
        self._ttl_ns = int(ttl_sec * 1_000_000_000)
        self._data = {}

    def set(self, key, value):
        self._data[key] = (value, time.monotonic_ns() + self._ttl_ns)

    def get(self, key, default=None):
        entry = self._data.get(key)
        if entry is None:
            return default
        value, expires_at = entry
        if time.monotonic_ns() >= expires_at:
            del self._data[key]
            return default
        return value`} />}>
        <P style={{ margin: 0 }}>Напиши класс <code>TTLCache(ttl_sec)</code> с методами <code>set(key, value)</code> и <code>get(key, default=None)</code>. Запись должна протухать через <code>ttl_sec</code> секунд, и кеш не должен ломаться при переводе системных часов.</P>
      </TaskCard>

      <TaskCard n={6} difficulty="medium" title="Декоратор профилирования (wall vs CPU)"
        solution={<Code code={`import functools
import time

def profile_cpu(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        w0 = time.perf_counter_ns()
        c0 = time.process_time_ns()
        try:
            return fn(*args, **kwargs)
        finally:
            wall_ms = (time.perf_counter_ns() - w0) / 1e6
            cpu_ms = (time.process_time_ns() - c0) / 1e6
            print(f"{fn.__name__}: wall={wall_ms:.2f} мс, cpu={cpu_ms:.2f} мс")
    return wrapper`} />}>
        <P style={{ margin: 0 }}>Напиши декоратор <code>@profile_cpu</code>, который после каждого вызова функции печатает её имя, общее время (<code>perf_counter_ns</code>) и чистое CPU-время (<code>process_time_ns</code>) в миллисекундах.</P>
      </TaskCard>

      <TaskCard n={7} difficulty="medium" title="Сравнение алгоритмов без шума sleep"
        solution={<Code code={`import time

def bench_cpu(fn, *args, runs=5):
    times_ns = []
    for _ in range(runs):
        t0 = time.process_time_ns()
        fn(*args)
        times_ns.append(time.process_time_ns() - t0)
    return min(times_ns) / 1e6  # лучший прогон в мс

data = list(range(50_000, 0, -1))
print("sorted():", f"{bench_cpu(sorted, data):.2f} мс")`} />}>
        <P style={{ margin: 0 }}>Напиши функцию <code>bench_cpu(fn, *args, runs=5)</code>, которая запускает CPU-функцию <code>runs</code> раз и возвращает минимальное чистое процессорное время в миллисекундах.</P>
      </TaskCard>

      <TaskCard n={8} difficulty="hard" title="Rate Limiter (Token Bucket) на monotonic_ns"
        solution={<Code code={`import time

class RateLimiter:
    def __init__(self, rate_per_sec: float, capacity: int):
        self.rate = rate_per_sec
        self.capacity = float(capacity)
        self.tokens = float(capacity)
        self.last_ns = time.monotonic_ns()

    def allow(self) -> bool:
        now = time.monotonic_ns()
        elapsed_sec = (now - self.last_ns) / 1e9
        self.last_ns = now
        self.tokens = min(self.capacity, self.tokens + elapsed_sec * self.rate)
        if self.tokens >= 1.0:
            self.tokens -= 1.0
            return True
        return False`} />}>
        <P style={{ margin: 0 }}>Реализуй простой ограничитель запросов <code>RateLimiter(rate_per_sec, capacity)</code> по алгоритму Token Bucket с методом <code>allow() -&gt; bool</code>. Почему для <code>last_ns</code> здесь критично использовать именно <code>monotonic_ns()</code>, а не <code>time_ns()</code>?</P>
      </TaskCard>

      <TaskCard n={9} difficulty="hard" title="Профилирование каждого потока отдельно"
        solution={<Code code={`import threading
import time

def run_job(name, n):
    c0 = time.thread_time_ns()
    w0 = time.perf_counter_ns()
    total = sum(i * i for i in range(n))
    cpu_ms = (time.thread_time_ns() - c0) / 1e6
    wall_ms = (time.perf_counter_ns() - w0) / 1e6
    print(f"[{name}] wall={wall_ms:.2f} мс | thread_cpu={cpu_ms:.2f} мс | res={total}")

threads = [
    threading.Thread(target=run_job, args=("small", 200_000)),
    threading.Thread(target=run_job, args=("big", 2_000_000)),
]
for t in threads: t.start()
for t in threads: t.join()`} />}>
        <P style={{ margin: 0 }}>Запусти два потока с разной CPU-нагрузкой и замерь внутри каждого и реальное время (<code>perf_counter_ns</code>), и собственное CPU-время потока (<code>thread_time_ns</code>). Объясни, почему у лёгкого потока <code>wall</code> может быть близок к тяжёлому из-за GIL, но <code>thread_cpu</code> будет в разы меньше.</P>
      </TaskCard>

      <TaskCard n={10} difficulty="hard" title="Диагностика всех системных часов"
        solution={<Code code={`import time

CLOCKS = ('time', 'monotonic', 'perf_counter', 'process_time', 'thread_time')

for name in CLOCKS:
    try:
        info = time.get_clock_info(name)
        print(f"{name:13s}: mono={info.monotonic}, adj={info.adjustable}, res={info.resolution}s ({info.implementation})")
    except ValueError:
        print(f"{name:13s}: не поддерживается на этой ОС")`} />}>
        <P style={{ margin: 0 }}>Напиши утилиту, которая выводит сводку по всем пяти типам часов на текущей ОС: монотонность, корректируемость (<code>adjustable</code>), разрешение и системную реализацию через <code>time.get_clock_info()</code>.</P>
      </TaskCard>

    </div>
  )
}
