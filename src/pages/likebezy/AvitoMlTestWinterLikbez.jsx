import { useEffect, useState } from 'react'

/* ═══════════════════════════ Shared UI ═══════════════════════════ */

const P = ({ children, style }) => (
  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8, margin: '10px 0', ...style }}>{children}</p>
)

const B = ({ children }) => <strong style={{ color: 'var(--text-primary)' }}>{children}</strong>

const C = ({ children }) => (
  <code style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-lime)', padding: '1px 6px', borderRadius: 3, fontSize: '0.9em', fontFamily: 'monospace' }}>{children}</code>
)

const Ul = ({ items }) => (
  <ul style={{ paddingLeft: 20, margin: '10px 0' }}>
    {items.map((item, i) => <li key={i} style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.75, marginBottom: 6 }}>{item}</li>)}
  </ul>
)

const Code = ({ code, lang = 'python' }) => (
  <div className="theory-code-block">
    <div className="theory-code-label">{lang}</div>
    <pre className="theory-code"><code>{code}</code></pre>
  </div>
)

const Note = ({ children }) => (
  <div style={{ background: 'rgba(255,214,10,0.05)', border: '1px solid rgba(255,214,10,0.18)', borderRadius: 8, padding: '12px 16px', margin: '14px 0', color: 'var(--text-secondary)', fontSize: 13.5, lineHeight: 1.7 }}>
    {children}
  </div>
)

const Warn = ({ children }) => (
  <div style={{ background: 'rgba(255,100,100,0.07)', border: '1px solid rgba(255,100,100,0.25)', borderRadius: 8, padding: '12px 16px', margin: '14px 0', color: 'var(--text-secondary)', fontSize: 13.5, lineHeight: 1.7 }}>
    {children}
  </div>
)

const Table = ({ headers, rows }) => (
  <div style={{ overflowX: 'auto', margin: '14px 0' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 'max-content' }}>
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={i} style={{ textAlign: 'left', padding: '8px 14px', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', borderBottom: '2px solid var(--border-color)', whiteSpace: 'nowrap', fontWeight: 700 }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-color)', color: j === 0 ? 'var(--text-primary)' : 'var(--text-secondary)', verticalAlign: 'top' }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const SectionTitle = ({ id, kicker, children }) => (
  <div id={id} style={{ margin: '56px 0 18px', scrollMarginTop: 80 }}>
    {kicker && <div style={{ color: 'var(--accent-lime)', fontSize: 12, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6 }}>{kicker}</div>}
    <h2 style={{ color: 'var(--text-primary)', fontSize: 'clamp(20px, 4vw, 28px)', fontWeight: 800, fontFamily: 'var(--font-syne)', margin: 0, paddingBottom: 12, borderBottom: '2px solid var(--accent-lime)' }}>{children}</h2>
  </div>
)

/* ─── Варианты ответа: при reveal=true правильные подсвечены зелёным ─── */
const Opts = ({ items, reveal = true }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, margin: '10px 0 4px' }}>
    {items.map(([text, ok], i) => {
      const showOk = reveal && ok
      return (
        <div
          key={i}
          style={{
            display: 'flex', gap: 10, alignItems: 'flex-start', padding: '9px 14px', borderRadius: 8,
            background: showOk ? 'rgba(34,197,94,0.08)' : 'var(--bg-tertiary)',
            border: `1px solid ${showOk ? 'rgba(34,197,94,0.35)' : 'var(--border-color)'}`,
          }}
        >
          <span style={{ flexShrink: 0, fontSize: 13, fontWeight: 700, color: showOk ? '#4ade80' : 'var(--text-tertiary)', minWidth: 14 }}>
            {showOk ? '✓' : '·'}
          </span>
          <span style={{ fontSize: 13.5, lineHeight: 1.6, color: showOk ? 'var(--text-primary)' : reveal ? 'var(--text-tertiary)' : 'var(--text-secondary)' }}>{text}</span>
        </div>
      )
    })}
  </div>
)

const KIND_STYLE = {
  one:   { bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.3)',  text: '#4ade80', label: 'Один ответ' },
  multi: { bg: 'rgba(234,179,8,0.1)',  border: 'rgba(234,179,8,0.3)',  text: '#facc15', label: 'Несколько' },
  code:  { bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.3)',  text: '#f87171', label: 'Кодинг' },
}

function Q({ n, kind = 'one', question, promptCode, promptImage, options, children }) {
  const [open, setOpen] = useState(false)
  const s = KIND_STYLE[kind]
  return (
    <div style={{ border: '1px solid var(--border-color)', borderRadius: 10, margin: '10px 0', background: open ? 'var(--bg-secondary)' : 'transparent', overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', padding: '14px 18px', textAlign: 'left', display: 'flex', gap: 12, alignItems: 'flex-start' }}
      >
        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--text-tertiary)', fontSize: 13, flexShrink: 0, marginTop: 2, minWidth: 26 }}>{String(n).padStart(2, '0')}</span>
        <span style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.text, borderRadius: 5, padding: '1px 8px', fontSize: 10.5, fontWeight: 700, flexShrink: 0, marginTop: 2, whiteSpace: 'nowrap' }}>{s.label}</span>
        <span style={{ color: 'var(--text-primary)', fontSize: 'clamp(13.5px, 2.2vw, 15px)', fontWeight: 600, lineHeight: 1.5, flex: 1 }}>{question}</span>
        <span style={{ color: open ? 'var(--accent-lime)' : 'var(--text-tertiary)', fontSize: 18, flexShrink: 0, lineHeight: 1, marginTop: 2, transition: 'transform 0.2s', display: 'inline-block', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>⌄</span>
      </button>
      {(promptCode || promptImage || (options && options.length > 0)) && (
        <div style={{ padding: '0 18px 14px 18px' }}>
          {promptCode && <Code code={promptCode} />}
          {promptImage && (
            <div style={{ margin: '0 0 12px', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-color)', background: '#fff', maxWidth: 680 }}>
              <img src={promptImage} alt={question} style={{ display: 'block', width: '100%', height: 'auto' }} loading="lazy" />
            </div>
          )}
          {options && options.length > 0 && <Opts items={options} reveal={open} />}
        </div>
      )}
      {open && (
        <div style={{ borderTop: '1px solid var(--border-color)', padding: '8px 20px 18px 20px' }}>
          {children}
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════ TOC ═══════════════════════════ */

const TOC = [
  { id: 'python',  label: 'Раздел 1 — Python (задания 1–3)' },
  { id: 'pandas',  label: 'Раздел 2 — Pandas и данные (задания 4, 5, 7)' },
  { id: 'sql',     label: 'Раздел 3 — SQL (задания 8–10)' },
  { id: 'ml',      label: 'Раздел 4 — ML, валидация и метрики (задания 11–15, 18)' },
  { id: 'tools',   label: 'Раздел 5 — Git и инструменты (задания 16–17)' },
  { id: 'coding',  label: 'Раздел 6 — Задачи на код (задания 19–20)' },
]

/* ═══════════════════════════ Main ═══════════════════════════ */

export default function AvitoMlTestWinterLikbez({ onBack }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const scrollTo = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }) }

  return (
    <div style={{ maxWidth: '100%', padding: 'clamp(16px, 4vw, 32px) clamp(12px, 3vw, 24px)' }}>
      <button onClick={onBack} style={{ background: 'none', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '6px 14px', borderRadius: 6, fontSize: 13, cursor: 'pointer', marginBottom: 28 }}>
        Назад к ликбезам
      </button>

      {/* Hero */}
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12, padding: 'clamp(20px, 4vw, 36px)', marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8, padding: '6px 14px', color: '#4ade80', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>ML · ЗИМА 2026</div>
          <div style={{ color: 'var(--text-tertiary)', fontSize: 12, display: 'flex', alignItems: 'center' }}>Отборочный тест · 19 заданий из скриншотов (17 тестов + 2 кодинга)</div>
        </div>
        <h1 style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(24px, 5vw, 38px)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2, marginBottom: 12 }}>
          Отборочный тест Avito ML Bootcamp: разбор всех 23 заданий (зима 2026)
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, maxWidth: 780 }}>
          Разбор зимнего отборочного теста на стажировку по ML в Avito: 17 тестовых вопросов (с одним и несколькими
          вариантами ответа) и 2 задачи на кодинг в формате Hirety. Для каждого вопроса показаны все варианты ответа,
          правильный выбор, подробное объяснение и разбор ошибок в неверных вариантах.
        </p>
      </div>

      {/* Обзор */}
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12, padding: 'clamp(18px, 3vw, 28px)', marginBottom: 32 }}>
        <h3 style={{ color: 'var(--text-primary)', fontSize: 17, fontWeight: 700, fontFamily: 'var(--font-syne)', marginBottom: 12 }}>Структура зимнего теста</h3>
        <P style={{ marginTop: 0 }}>
          В зимней волне отборочный тест на платформе Hirety состоит из <B>20 заданий</B> (в этой подборке собраны
          19 заданий: 1–5 и 7–20; задание №6 не попало в скриншоты). На тестовые вопросы даётся по <B>1 минуте</B> (на
          чтение графика ROC-кривой — 2 минуты), на задачи на код — <B>3 и 5 минут</B>.
        </P>
        <Table
          headers={['Раздел', 'Задания', 'Ключевые темы']}
          rows={[
            ['Python', '1–3', 'Множества set, генераторные выражения, list comprehension'],
            ['Pandas', '4, 5, 7', 'head(), drop(columns=...), groupby().sum()'],
            ['SQL', '8–10', 'WHERE vs HAVING, ROW_NUMBER() vs RANK(), LEFT JOIN'],
            ['ML, валидация, метрики', '11–15, 18', 'Масштаб признаков, CatBoost, data leakage, временные ряды, accuracy, ROC-AUC'],
            ['Git', '16–17', 'git status, порядок git add -> git commit'],
            ['Кодинг', '19–20', 'Доля положительных чисел и F1-score без sklearn'],
          ]}
        />
        <Note>
          Нажмите на любой вопрос ниже, чтобы раскрыть правильные ответы (подсвечиваются зелёным) и детальный разбор
          каждого варианта.
        </Note>
      </div>

      {/* TOC */}
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12, padding: 'clamp(18px, 3vw, 28px)', marginBottom: 40 }}>
        <h3 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-syne)', marginBottom: 14 }}>Содержание</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {TOC.map(t => (
            <button
              key={t.id}
              onClick={() => scrollTo(t.id)}
              style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: 14, cursor: 'pointer', textAlign: 'left', padding: '4px 0' }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════ РАЗДЕЛ 1 — PYTHON ═══════════ */}
      <SectionTitle id="python" kicker="Раздел 1">Python</SectionTitle>

      <Q
        n={1}
        kind="multi"
        question="Выберите все верные утверждения о множествах (set) в Python."
        options={[
          ['Множество хранит только уникальные элементы', true],
          ['Элементы множества можно получить по числовому индексу', false],
          ['Операция x in set в среднем выполняется за O(1)', true],
          ['Множество может содержать список как элемент', false],
          ['Множество можно изменять после создания', true],
          ['Порядок элементов множества гарантирован спецификацией Python', false],
        ]}
      >
        <P>
          <B>Почему верны 3 выбранных утверждения:</B>
        </P>
        <Ul items={[
          <>По определению <C>set</C> автоматически отбрасывает дубликаты и хранит только уникальные элементы.</>,
          <>Под капотом <C>set</C> реализован как хэш-таблица, поэтому проверка принадлежности <C>x in s</C> в среднем работает за <C>O(1)</C>.</>,
          <><C>set</C> — изменяемая коллекция (<C>.add()</C>, <C>.remove()</C>, <C>.discard()</C>). Неизменяемый аналог называется <C>frozenset</C>.</>,
        ]} />
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Элементы множества можно получить по числовому индексу» — <C>s[0]</C> вызовет <C>TypeError: 'set' object is not subscriptable</C>, так как у множества нет индексов.</>,
          <>«Множество может содержать список как элемент» — элементы <C>set</C> обязаны быть хэшируемыми (<B>hashable</B>). Список <C>list</C> изменяем, поэтому не имеет хэша и не может лежать в <C>set</C> (<C>TypeError: unhashable type: 'list'</C>).</>,
          <>«Порядок элементов гарантирован спецификацией Python» — порядок вставки с Python 3.7+ гарантирован для <C>dict</C>, но <B>не для <C>set</C></B>. В множестве порядок зависит от хэшей и коллизий.</>,
        ]} />
      </Q>

      <Q
        n={2}
        kind="one"
        question="Что верно про генераторное выражение (x*x for x in range(10))?"
        options={[
          ['Все 10 значений сразу создаются и хранятся в памяти', false],
          ['Значения вычисляются по мере итерации', true],
          ['Генератор можно индексировать как список', false],
          ['Генератор можно пройти повторно без пересоздания', false],
        ]}
      >
        <P>
          Круглые скобки <C>(x*x for x in range(10))</C> создают <B>генератор</B> (generator object), а не кортеж и не
          список. Генератор работает <B>лениво (lazy)</B>: он хранит только текущее состояние и вычисляет очередное
          значение лишь тогда, когда его запрашивают (например, в цикле <C>for</C> или через <C>next()</C>).
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Все 10 значений сразу создаются и хранятся в памяти» — это поведение квадратных скобок <C>[x*x for x in range(10)]</C> (list comprehension), но не генераторного выражения.</>,
          <>«Генератор можно индексировать как список» — обращение <C>gen[0]</C> вызовет <C>TypeError</C>: генератор не поддерживает индексацию и <C>len()</C>.</>,
          <>«Генератор можно пройти повторно без пересоздания» — генератор одноразовый: после исчерпания второй цикл по нему выдаст пустоту.</>,
        ]} />
      </Q>

      <Q
        n={3}
        kind="one"
        question="Что выведет код?"
        promptCode={`numbers = [1, 2, 3, 4]
print([x for x in numbers if x % 2 == 0])`}
        options={[
          ['[1, 3]', false],
          ['[2, 4]', true],
          ['[0, 2, 4]', false],
          ['Ошибка', false],
        ]}
      >
        <P>
          List comprehension перебирает элементы списка <C>numbers</C> (<C>1, 2, 3, 4</C>) и оставляет только те, у
          которых остаток от деления на 2 равен нулю (<C>x % 2 == 0</C>), то есть чётные числа: <C>2</C> и <C>4</C>.
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <><C>[1, 3]</C> — это нечётные числа (<C>x % 2 != 0</C>).</>,
          <><C>[0, 2, 4]</C> — числа <C>0</C> вообще нет в исходном списке <C>numbers</C>.</>,
          <>«Ошибка» — синтаксис полностью корректен.</>,
        ]} />
      </Q>

      {/* ═══════════ РАЗДЕЛ 2 — PANDAS ═══════════ */}
      <SectionTitle id="pandas" kicker="Раздел 2">Pandas и данные</SectionTitle>

      <Q
        n={4}
        kind="one"
        question="Что вернёт df.head() без аргумента?"
        options={[
          ['Первые 5 строк DataFrame', true],
          ['Последние 5 строк DataFrame', false],
          ['Названия всех столбцов', false],
          ['Только строки с пропусками', false],
        ]}
      >
        <P>
          У метода <C>df.head(n=5)</C> параметр <C>n</C> по умолчанию равен <C>5</C>, поэтому вызов без аргументов
          возвращает <B>первые 5 строк</B> таблицы.
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Последние 5 строк DataFrame» — для этого есть метод <C>df.tail()</C>.</>,
          <>«Названия всех столбцов» — хранятся в атрибуте <C>df.columns</C>.</>,
          <>«Только строки с пропусками» — выбираются через <C>df[df.isna().any(axis=1)]</C>.</>,
        ]} />
      </Q>

      <Q
        n={5}
        kind="one"
        question="Что делает df.drop(columns=['age'])?"
        options={[
          ['Удаляет строки, где age отсутствует', false],
          ['Удаляет столбец age', true],
          ['Переименовывает age', false],
          ['Сортирует DataFrame по age', false],
        ]}
      >
        <P>
          Аргумент <C>columns=['age']</C> явно указывает методу <C>drop</C>, что нужно удалить указанный <B>столбец</B>
          (по умолчанию возвращается новый DataFrame без него, если не передано <C>inplace=True</C>).
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Удаляет строки, где age отсутствует» — это делает <C>df.dropna(subset=['age'])</C>.</>,
          <>«Переименовывает age» — для этого используется <C>df.rename(columns=...)</C>.</>,
          <>«Сортирует DataFrame по age» — это <C>df.sort_values('age')</C>.</>,
        ]} />
      </Q>

      <Note>
        <B>Примечание по нумерации:</B> задание №6 из 20 не попало в исходные скриншоты зимнего теста, поэтому после
        №5 сразу следует задание №7.
      </Note>

      <Q
        n={7}
        kind="one"
        question="Какой результат даст df.groupby('category')['sales'].sum()?"
        options={[
          ['Сумму sales для каждой категории', true],
          ['Среднее sales для каждой категории', false],
          ['Количество категорий', false],
          ['Сумму sales по каждой строке', false],
        ]}
      >
        <P>
          Конструкция <C>groupby('category')</C> группирует строки по уникальным значениям <C>category</C>, выбор
          столбца <C>['sales']</C> ограничивает вычисление этим столбцом, а <C>.sum()</C> складывает значения в каждой
          группе. В итоге получается <C>Series</C>, где индекс — категория, а значение — сумма продаж по ней.
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Среднее sales для каждой категории» — вычисляется методом <C>.mean()</C>.</>,
          <>«Количество категорий» — это <C>df['category'].nunique()</C>.</>,
          <>«Сумму sales по каждой строке» — суммирование по группам агрегирует строки внутри категории, а не считает сумму по одной строке.</>,
        ]} />
      </Q>

      {/* ═══════════ РАЗДЕЛ 3 — SQL ═══════════ */}
      <SectionTitle id="sql" kicker="Раздел 3">SQL</SectionTitle>

      <Q
        n={8}
        kind="multi"
        question="Выберите все верные утверждения о WHERE и HAVING."
        options={[
          ['WHERE фильтрует строки до GROUP BY', true],
          ['HAVING обычно используется для фильтрации групп после GROUP BY', true],
          ['WHERE предназначен только для фильтрации агрегатов', false],
          ['HAVING нельзя использовать с GROUP BY', false],
        ]}
      >
        <P>
          Логический порядок выполнения SQL-запроса: <C>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY</C>.
          Поэтому <C>WHERE</C> отбирает отдельные строки <B>до</B> группировки, а <C>HAVING</C> фильтрует уже
          сформированные группы <B>после</B> <C>GROUP BY</C> (и может содержать агрегатные функции вроде <C>COUNT(*)</C>
          или <C>SUM(...)</C>).
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«WHERE предназначен только для фильтрации агрегатов» — всё наоборот: использовать агрегатные функции внутри <C>WHERE</C> вообще запрещено синтаксисом SQL.</>,
          <>«HAVING нельзя использовать с GROUP BY» — напротив, основное назначение <C>HAVING</C> как раз в работе с группами <C>GROUP BY</C>.</>,
        ]} />
      </Q>

      <Q
        n={9}
        kind="multi"
        question="Выберите все верные утверждения о ROW_NUMBER() и RANK()."
        options={[
          ['ROW_NUMBER() нумерует строки уникальными номерами внутри партиции', true],
          ['RANK() даёт одинаковый ранг строкам с одинаковым значением сортировки', true],
          ['RANK() при ничьей может пропускать следующий номер', true],
          ['ROW_NUMBER() всегда даёт одинаковый номер строкам с одинаковым значением', false],
        ]}
      >
        <P>
          Рассмотрим работу обеих оконных функций на одинаковых значениях сортировки <C>[100, 100, 90]</C>:
        </P>
        <Code lang="sql" code={`-- Значения ORDER BY val DESC: 100, 100, 90
ROW_NUMBER() -> 1, 2, 3   -- номера всегда уникальны
RANK()       -> 1, 1, 3   -- ничья даёт одинаковый ранг, затем пропуск (2 пропущена)
DENSE_RANK() -> 1, 1, 2   -- без пропуска`} />
        <P><B>Почему четвёртый вариант неверен:</B></P>
        <Ul items={[
          <>«ROW_NUMBER() всегда даёт одинаковый номер строкам с одинаковым значением» — это описание <C>RANK()</C> / <C>DENSE_RANK()</C>. Функция <C>ROW_NUMBER()</C> всегда присваивает строго последовательные уникальные числа <C>1, 2, 3...</C> внутри партиции.</>,
        ]} />
      </Q>

      <Q
        n={10}
        kind="one"
        question="Что вернёт LEFT JOIN, если для строки левой таблицы совпадения в правой таблице нет?"
        options={[
          ['Строка левой таблицы исчезнет', false],
          ['Строка левой таблицы останется, поля правой таблицы будут NULL', true],
          ['Будет создана случайная строка правой таблицы', false],
          ['SQL всегда завершится ошибкой', false],
        ]}
      >
        <P>
          <C>LEFT JOIN</C> гарантирует сохранение <B>всех строк из левой таблицы</B>. Если в правой таблице не нашлось
          подходящей пары по условию <C>ON</C>, строка всё равно попадает в результат, а все столбцы правой таблицы
          заполняются значением <C>NULL</C>.
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Строка левой таблицы исчезнет» — так работает <C>INNER JOIN</C>, а не <C>LEFT JOIN</C>.</>,
          <>SQL не придумывает «случайные строки» и не падает с ошибкой при отсутствии совпадений.</>,
        ]} />
      </Q>

      {/* ═══════════ РАЗДЕЛ 4 — ML, ВАЛИДАЦИЯ И МЕТРИКИ ═══════════ */}
      <SectionTitle id="ml" kicker="Раздел 4">ML, валидация и метрики</SectionTitle>

      <Q
        n={11}
        kind="multi"
        question="Выберите все алгоритмы, для которых масштаб признаков обычно важен."
        options={[
          ['kNN', true],
          ['SVM с RBF-ядром', true],
          ['Decision Tree', false],
          ['CatBoost', false],
        ]}
      >
        <P>
          Метрические и ядерные алгоритмы опираются на расстояния между объектами в пространстве признаков:
        </P>
        <Ul items={[
          <><B>kNN</B> — напрямую вычисляет Евклидово (или другое) расстояние; признак в миллионах полностью подавит признак в диапазоне <C>[0, 1]</C>.</>,
          <><B>SVM с RBF-ядром</B> — ядро <C>exp(-gamma * ||x - y||²)</C> зависит от квадрата расстояния между векторами.</>,
        ]} />
        <P><B>Почему деревья и бустинг не требуют масштабирования:</B></P>
        <Ul items={[
          <><B>Decision Tree</B> и <B>CatBoost</B> (ансамбль решающих деревьев) делают пороговые разбиения <C>feature &gt; t</C> по каждому признаку отдельно. Умножение признака на 1000 просто сдвигает порог <C>t</C> в 1000 раз и не меняет разбиения.</>,
        ]} />
      </Q>

      <Q
        n={12}
        kind="one"
        question="Какое утверждение о категориальных признаках в CatBoost наиболее верно?"
        options={[
          ['CatBoost вообще не поддерживает категории', false],
          ['CatBoost умеет работать с категориальными признаками без обязательного ручного one-hot', true],
          ['Перед обучением нужно посчитать target mean по всему датасету', false],
          ['CatBoost предназначен только для текста', false],
        ]}
      >
        <P>
          Главная особенность <B>CatBoost</B> (от <em>Categorical Boosting</em>) — нативная работа с категориальными
          признаками через <C>cat_features</C>: внутри используются <B>Ordered Target Statistics</B> и комбинации
          категорий, поэтому ручной one-hot encoding не обязателен.
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Вообще не поддерживает категории» и «только для текста» — противоречат самой архитектуре CatBoost (работает с табличными числовыми, категориальными и текстовыми фичами).</>,
          <>«Посчитать target mean по всему датасету» — это грубейшая утечка целевой переменной (<B>target leakage</B>) из теста/валидации в train.</>,
        ]} />
      </Q>

      <Q
        n={13}
        kind="multi"
        question="Выберите все практики, которые помогают избежать data leakage."
        options={[
          ['Обучать scaler только на train в каждом CV-разбиении', true],
          ['Считать target encoding по всему датасету до split', false],
          ['Использовать Pipeline в sklearn для препроцессинга и модели', true],
          ['Подбирать гиперпараметры по test set', false],
        ]}
      >
        <P>
          Золотое правило против утечки данных (<B>data leakage</B>): любые статистики (среднее, дисперсия, min/max,
          кодирование категорий) должны вычисляться строго на <C>train</C>-части текущего фолда.
        </P>
        <Ul items={[
          <><C>scaler.fit(X_train)</C> внутри каждого фолда CV гарантирует, что валидация остаётся невидимой.</>,
          <><C>sklearn.pipeline.Pipeline</C> автоматически вызывает <C>fit_transform</C> только на train и <C>transform</C> на validation при кросс-валидации.</>,
        ]} />
        <P><B>Почему остальные варианты ведут к утечке:</B></P>
        <Ul items={[
          <>«Считать target encoding по всему датасету до split» — переносит информацию о целевой переменной из валидации/теста в обучающую выборку.</>,
          <>«Подбирать гиперпараметры по test set» — приводит к переобучению модели под отложенный тест, и финальная оценка качества перестаёт быть честной.</>,
        ]} />
      </Q>

      <Q
        n={14}
        kind="one"
        question="Временной ряд используется для прогноза будущих значений. Какой подход к валидации наиболее корректен?"
        options={[
          ['Случайно перемешать все наблюдения и сделать KFold', false],
          ['Обучаться на прошлом и проверяться на будущем', true],
          ['Использовать только train accuracy', false],
          ['Использовать случайный hold-out без учёта порядка наблюдений', false],
        ]}
      >
        <P>
          В задачах прогнозирования временных рядов модель в реальной жизни всегда предсказывает будущее на основе
          прошлого. Поэтому валидация обязана имитировать этот процесс: <B>train строго раньше по времени,
          validation — позже</B> (например, <C>TimeSeriesSplit</C> или временной отсечкой по дате).
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>Случайное перемешивание (<C>KFold</C> со shuffle или случайный <C>hold-out</C>) позволяет модели «подсматривать в будущее» через соседние по времени точки, завышая метрику.</>,
          <>«Использовать только train accuracy» — во-первых, оценивает запоминание обучающей выборки без обобщения, во-вторых, accuracy вообще не метрика регрессии временных рядов.</>,
        ]} />
      </Q>

      <Q
        n={15}
        kind="one"
        question="Почему accuracy может быть плохой основной метрикой при сильном дисбалансе классов?"
        options={[
          ['Она не использует предсказания модели', false],
          ['Можно получить высокую accuracy, почти всегда предсказывая частый класс', true],
          ['Она применима только к регрессии', false],
          ['Она всегда равна recall', false],
        ]}
      >
        <P>
          Если в данных 99% объектов класса <C>0</C> и 1% редкого класса <C>1</C> (например, фрод или редкий клик),
          тривиальная константная модель, которая всегда отвечает <C>0</C>, получит <C>accuracy = 99%</C>, но при этом
          будет совершенно бесполезной (не найдёт ни одного объекта редкого класса).
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>Accuracy напрямую сравнивает предсказания модели с истинными метками.</>,
          <>Она применяется именно к <B>классификации</B>, а не к регрессии.</>,
          <>Accuracy равна <C>(TP + TN) / N</C>, а recall — <C>TP / (TP + FN)</C>, это разные формулы.</>,
        ]} />
      </Q>

      <Q
        n={18}
        kind="one"
        question="На изображении показаны ROC-кривые двух моделей. Какую модель следует выбрать, если важнее общее качество ранжирования?"
        promptImage="/likebezy/avito-winter-roc.jpg"
        options={[
          ['Модель A', false],
          ['Модель B', true],
          ['Обе модели эквивалентны', false],
          ['Нужно выбрать модель только по train accuracy', false],
        ]}
      >
        <P>
          На графике (ROC-кривые зависимости <C>True Positive Rate</C> от <C>False Positive Rate</C>) зелёная пунктирная
          линия по диагонали — это случайный классификатор (<C>ROC-AUC = 0.5</C>). Оранжевая кривая <B>Модели B</B> на
          всём интервале от <C>0.0</C> до <C>1.0</C> лежит <B>строго выше</B> синей кривой <B>Модели A</B>.
        </P>
        <P>
          Чем выше проходит ROC-кривая, тем больше площадь под ней (<B>ROC-AUC</B>), а ROC-AUC как раз напрямую измеряет
          качество ранжирования объектов (вероятность того, что случайный положительный объект получит скор выше, чем
          случайный отрицательный).
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>Модель A уступает Модели B при любом значении FPR.</>,
          <>Модели не эквивалентны — площадь под оранжевой кривой заметно больше.</>,
          <>«Train accuracy» не измеряет качество ранжирования на валидации и зависит от выбранного порога.</>,
        ]} />
      </Q>

      {/* ═══════════ РАЗДЕЛ 5 — ИНСТРУМЕНТЫ ═══════════ */}
      <SectionTitle id="tools" kicker="Раздел 5">Git и инструменты</SectionTitle>

      <Q
        n={16}
        kind="one"
        question="Что делает git status?"
        options={[
          ['Показывает состояние рабочей директории и staging area', true],
          ['Создаёт удалённый репозиторий', false],
          ['Отправляет коммиты на сервер', false],
          ['Удаляет локальные изменения', false],
        ]}
      >
        <P>
          Команда <C>git status</C> — безопасная read-only команда: она показывает текущую ветку, какие файлы
          подготовлены к коммиту (в staging area / index), какие изменены в рабочей директории и какие ещё не
          отслеживаются (untracked).
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <>«Отправляет коммиты на сервер» — это <C>git push</C>.</>,
          <>«Удаляет локальные изменения» — это <C>git restore</C> / <C>git reset --hard</C>.</>,
          <>«Создаёт удалённый репозиторий» — Git не создаёт удалённый репозиторий командой <C>status</C>.</>,
        ]} />
      </Q>

      <Q
        n={17}
        kind="one"
        question="Какая последовательность обычно используется, чтобы подготовить изменения и создать коммит?"
        options={[
          ['git add → git commit', true],
          ['git commit → git add', false],
          ['git push → git add', false],
          ['git clone → git status', false],
        ]}
      >
        <P>
          Стандартный цикл фиксации изменений в Git: сначала добавляем нужные файлы в индекс (staging area) командой
          <C>git add</C>, а затем сохраняем снимок в историю командой <C>git commit -m "..."</C>.
        </P>
        <P><B>Почему остальные варианты неверны:</B></P>
        <Ul items={[
          <><C>git commit → git add</C> — в обратном порядке: если файлы ещё не в индексе, коммит будет пустым (без новых изменений).</>,
          <><C>git push → git add</C> — отправлять на сервер нечего до создания коммита.</>,
          <><C>git clone → git status</C> — клонирует репозиторий и смотрит статус, коммит не создаётся.</>,
        ]} />
      </Q>

      {/* ═══════════ РАЗДЕЛ 6 — ЗАДАЧИ НА КОД ═══════════ */}
      <SectionTitle id="coding" kicker="Раздел 6">Задачи на код</SectionTitle>

      <Q
        n={19}
        kind="code"
        question="positive_share(nums): доля положительных элементов списка (округление до 4 знаков)"
      >
        <P>
          <B>Условие:</B> напишите функцию <C>positive_share(nums)</C>, которая принимает непустой список целых чисел и
          возвращает долю <B>строго положительных</B> элементов (<C>x &gt; 0</C>). Шаблон вывода печатает результат с 4
          знаками после точки (<C>:.4f</C>). Например, для <C>[-2, 0, 3, 5]</C> ответ <C>0.5000</C>.
        </P>
        <Code code={`import json

def positive_share(nums):
    pos_count = sum(1 for x in nums if x > 0)
    return round(pos_count / len(nums), 4)

if __name__ == "__main__":
    print(f"{positive_share(json.loads(input())):.4f}")`} />
        <Warn>
          <B>Ловушка задачи — ноль:</B> в условии и формате вывода специально уточнено «доля <B>строго положительных</B>
          элементов». Число <C>0</C> положительным <B>не является</B> (<C>x &gt; 0</C>, а не <C>x &gt;= 0</C>). В
          примере <C>[-2, 0, 3, 5]</C> положительных ровно 2 из 4 (<C>3</C> и <C>5</C>), поэтому ответ <C>0.5000</C>.
        </Warn>
      </Q>

      <Q
        n={20}
        kind="code"
        question="f1_score(y_true, y_pred): вычислить F1-score бинарной классификации без sklearn"
      >
        <P>
          <B>Условие:</B> даны два массива одинаковой длины из нулей и единиц (<C>y_true</C> и <C>y_pred</C>). Напишите
          функцию <C>f1_score(y_true, y_pred)</C> без использования <C>sklearn</C> для положительного класса <C>1</C>.
          Если <C>precision + recall = 0</C>, верните <C>0</C>. Шаблон печатает результат с 9 знаками после точки.
        </P>
        <Code code={`import json

def f1_score(y_true, y_pred):
    tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)
    fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)
    fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)

    denom = 2 * tp + fp + fn
    if denom == 0:
        return 0.0
    return (2 * tp) / denom

if __name__ == "__main__":
    y_true, y_pred = json.loads(input())
    print(f"{f1_score(y_true, y_pred):.9f}")`} />
        <Note>
          <B>Почему формула <C>2 * tp / (2 * tp + fp + fn)</C> удобнее:</B> математически она полностью эквивалентна
          <C>2 * precision * recall / (precision + recall)</C>, но защищает от промежуточного деления на ноль, когда
          <C>tp + fp == 0</C> или <C>tp + fn == 0</C>. Единственный случай нуля в знаменателе — когда <C>tp == 0</C>,
          <C>fp == 0</C> и <C>fn == 0</C> (или вообще нет ни одного положительного прогноза и положительного объекта),
          тогда корректно возвращаем <C>0.0</C>.
        </Note>
      </Q>
    </div>
  )
}
