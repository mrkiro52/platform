import { useState } from 'react'

const C = {
  bg: 'var(--bg-tertiary)',
  card: 'var(--bg-secondary)',
  border: 'var(--border-color)',
  text: 'var(--text-primary)',
  muted: 'var(--text-secondary)',
  dim: 'var(--text-tertiary)',
  accent: '#5bc8f5',
  accentBg: 'rgba(91, 200, 245, 0.14)',
  green: '#4ade80',
  greenBg: 'rgba(74, 222, 128, 0.14)',
  red: '#f87171',
  redBg: 'rgba(248, 113, 113, 0.18)',
  yellow: '#facc15',
  yellowBg: 'rgba(250, 204, 21, 0.15)',
}

function TreeBox({ title, subtitle, tabs, activeTab, onTab, children, legend }) {
  return (
    <div style={{
      background: C.card,
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      padding: '16px 18px',
      margin: '16px 0',
    }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{title}</div>
          {subtitle && <div style={{ fontSize: 12.5, color: C.dim, marginTop: 2 }}>{subtitle}</div>}
        </div>
        {tabs && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {tabs.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => onTab(idx)}
                style={{
                  padding: '5px 11px',
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 8,
                  border: `1px solid ${activeTab === idx ? C.accent : C.border}`,
                  background: activeTab === idx ? C.accentBg : C.bg,
                  color: activeTab === idx ? C.accent : C.muted,
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div style={{ overflowX: 'auto' }}>{children}</div>
      {legend && <div style={{ marginTop: 10, fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{legend}</div>}
    </div>
  )
}

function Node({ x, y, label, sub, fill = '#161b24', stroke = '#3b82f6', textColor = '#f3f4f6', r = 19 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fill={textColor} fontSize="13" fontWeight="700" fontFamily="ui-monospace, monospace">{label}</text>
      {sub && (
        <text x={x} y={y - r - 5} textAnchor="middle" fill={stroke} fontSize="10.5" fontWeight="700" fontFamily="ui-monospace, monospace">{sub}</text>
      )}
    </g>
  )
}

function Edge({ x1, y1, x2, y2, color = 'rgba(255,255,255,0.22)', dashed = false }) {
  return (
    <line
      x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={color} strokeWidth="1.8"
      strokeDasharray={dashed ? '4 4' : undefined}
    />
  )
}

function BstViz() {
  const [tab, setTab] = useState(0)
  return (
    <TreeBox
      title="BST: сбалансированное дерево vs вырождение в список"
      subtitle="В одном и том же множестве чисел {1, 3, 6, 8, 10, 14} форма дерева зависит от порядка вставки"
      tabs={['Сбалансированное O(log n)', 'Вырожденное O(n)']}
      activeTab={tab}
      onTab={setTab}
      legend={tab === 0
        ? 'Поиск 6: 8 → налево (3) → направо (6) — всего 3 сравнения.'
        : 'Если вставлять числа по возрастанию (1, 3, 6, 8, 10, 14), каждый узел уходит вправо — дерево превращается в связный список.'}
    >
      {tab === 0 ? (
        <svg viewBox="0 0 420 200" style={{ width: '100%', maxWidth: 460, display: 'block', margin: '0 auto' }}>
          <Edge x1={210} y1={35} x2={120} y2={95} color={C.accent} />
          <Edge x1={210} y1={35} x2={300} y2={95} />
          <Edge x1={120} y1={95} x2={70} y2={155} />
          <Edge x1={120} y1={95} x2={165} y2={155} color={C.accent} />
          <Edge x1={300} y1={95} x2={350} y2={155} />
          <Node x={210} y={35} label="8" stroke={C.accent} fill={C.accentBg} sub="корень" />
          <Node x={120} y={95} label="3" stroke={C.accent} fill={C.accentBg} />
          <Node x={300} y={95} label="10" />
          <Node x={70} y={155} label="1" />
          <Node x={165} y={155} label="6" stroke={C.green} fill={C.greenBg} sub="нашли!" />
          <Node x={350} y={155} label="14" />
        </svg>
      ) : (
        <svg viewBox="0 0 420 220" style={{ width: '100%', maxWidth: 460, display: 'block', margin: '0 auto' }}>
          <Edge x1={70} y1={28} x2={130} y2={62} color={C.red} />
          <Edge x1={130} y1={62} x2={190} y2={96} color={C.red} />
          <Edge x1={190} y1={96} x2={250} y2={130} color={C.red} />
          <Edge x1={250} y1={130} x2={310} y2={164} color={C.red} />
          <Edge x1={310} y1={164} x2={370} y2={196} color={C.red} />
          <Node x={70} y={28} label="1" r={15} stroke={C.red} fill={C.redBg} />
          <Node x={130} y={62} label="3" r={15} stroke={C.red} fill={C.redBg} />
          <Node x={190} y={96} label="6" r={15} stroke={C.red} fill={C.redBg} />
          <Node x={250} y={130} label="8" r={15} stroke={C.red} fill={C.redBg} />
          <Node x={310} y={164} label="10" r={15} stroke={C.red} fill={C.redBg} />
          <Node x={370} y={196} label="14" r={15} stroke={C.red} fill={C.redBg} />
        </svg>
      )}
    </TreeBox>
  )
}

function MultiSearchTreeViz() {
  return (
    <TreeBox
      title="Multi-way Search Tree (m-арное дерево поиска, m = 3)"
      subtitle="В каждом узле хранится до m − 1 ключей (отсортированных) и до m указателей на детей"
      legend="Один узел разделяет пространство ключей сразу на 3 диапазона: < 20, от 20 до 50, и > 50. Высота дерева уменьшается в log_m(n) раз."
    >
      <svg viewBox="0 0 480 185" style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto' }}>
        {/* Линии от корня [20 | 50] */}
        <Edge x1={195} y1={52} x2={80} y2={122} color={C.accent} />
        <Edge x1={240} y1={52} x2={240} y2={122} color={C.accent} />
        <Edge x1={285} y1={52} x2={400} y2={122} color={C.accent} />

        {/* Корень */}
        <rect x={180} y={20} width={120} height={34} rx={8} fill={C.accentBg} stroke={C.accent} strokeWidth="2" />
        <line x1={240} y1={20} x2={240} y2={54} stroke={C.accent} strokeWidth="1.5" />
        <text x={210} y={42} textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily="monospace">20</text>
        <text x={270} y={42} textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily="monospace">50</text>

        {/* Левый ребёнок */}
        <rect x={25} y={122} width={110} height={32} rx={8} fill="#161b24" stroke="#3b82f6" strokeWidth="1.8" />
        <line x1={80} y1={122} x2={80} y2={154} stroke="#3b82f6" strokeWidth="1.2" />
        <text x={52} y={143} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">5</text>
        <text x={107} y={143} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">12</text>
        <text x={80} y={172} textAnchor="middle" fill={C.dim} fontSize="11">ключи &lt; 20</text>

        {/* Средний ребёнок */}
        <rect x={185} y={122} width={110} height={32} rx={8} fill="#161b24" stroke="#3b82f6" strokeWidth="1.8" />
        <line x1={240} y1={122} x2={240} y2={154} stroke="#3b82f6" strokeWidth="1.2" />
        <text x={212} y={143} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">28</text>
        <text x={267} y={143} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">39</text>
        <text x={240} y={172} textAnchor="middle" fill={C.dim} fontSize="11">20 &lt; ключи &lt; 50</text>

        {/* Правый ребёнок */}
        <rect x={345} y={122} width={110} height={32} rx={8} fill="#161b24" stroke="#3b82f6" strokeWidth="1.8" />
        <line x1={400} y1={122} x2={400} y2={154} stroke="#3b82f6" strokeWidth="1.2" />
        <text x={372} y={143} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">64</text>
        <text x={427} y={143} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">85</text>
        <text x={400} y={172} textAnchor="middle" fill={C.dim} fontSize="11">ключи &gt; 50</text>
      </svg>
    </TreeBox>
  )
}

function AvlViz() {
  const [tab, setTab] = useState(0)
  return (
    <TreeBox
      title="AVL-дерево: самобалансировка малым правым поворотом (Right Rotate)"
      subtitle="Баланс-фактор bf = height(left) − height(right) должен оставаться в пределах {−1, 0, +1}"
      tabs={['1. Вставили 10 → bf = +2', '2. После правого поворота']}
      activeTab={tab}
      onTab={setTab}
      legend={tab === 0
        ? 'После вставки 10 в левое поддерево узла 20 у корня 30 возникает LL-дисбаланс (bf = +2).'
        : 'Средний узел 20 поднимается в корень, а 30 опускается его правым ребёнком за O(1) — баланс восстановлен (bf = 0).'}
    >
      {tab === 0 ? (
        <svg viewBox="0 0 420 190" style={{ width: '100%', maxWidth: 440, display: 'block', margin: '0 auto' }}>
          <Edge x1={260} y1={38} x2={180} y2={98} color={C.red} />
          <Edge x1={180} y1={98} x2={100} y2={158} color={C.red} />
          <Node x={260} y={38} label="30" stroke={C.red} fill={C.redBg} sub="bf = +2!" />
          <Node x={180} y={98} label="20" stroke={C.yellow} fill={C.yellowBg} sub="bf = +1" />
          <Node x={100} y={158} label="10" stroke={C.accent} fill={C.accentBg} sub="новый" />
        </svg>
      ) : (
        <svg viewBox="0 0 420 165" style={{ width: '100%', maxWidth: 440, display: 'block', margin: '0 auto' }}>
          <Edge x1={210} y1={42} x2={130} y2={118} color={C.green} />
          <Edge x1={210} y1={42} x2={290} y2={118} color={C.green} />
          <Node x={210} y={42} label="20" stroke={C.green} fill={C.greenBg} sub="bf = 0" />
          <Node x={130} y={118} label="10" stroke={C.green} fill={C.greenBg} sub="bf = 0" />
          <Node x={290} y={118} label="30" stroke={C.green} fill={C.greenBg} sub="bf = 0" />
        </svg>
      )}
    </TreeBox>
  )
}

function RedBlackViz() {
  return (
    <TreeBox
      title="Красно-чёрное дерево (Red-Black Tree)"
      subtitle="Корень и NIL-листья всегда чёрные; у красного узла оба ребёнка чёрные; чёрная высота всех путей одинакова"
      legend="На каждом пути от корня 13 до любого пустого листа (NIL) ровно 2 чёрных узла (bh = 2). Баланс чуть мягче, чем в AVL (высота ≤ 2·log₂(n+1)), зато меньше поворотов при вставках и удалениях."
    >
      <svg viewBox="0 0 460 190" style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto' }}>
        <Edge x1={230} y1={35} x2={130} y2={92} />
        <Edge x1={230} y1={35} x2={330} y2={92} />
        <Edge x1={130} y1={92} x2={75} y2={150} />
        <Edge x1={130} y1={92} x2={185} y2={150} />
        <Edge x1={330} y1={92} x2={275} y2={150} />
        <Edge x1={330} y1={92} x2={385} y2={150} />

        {/* Чёрный корень */}
        <Node x={230} y={35} label="13" fill="#111318" stroke="#9ca3af" sub="BLACK" />
        {/* Красные дети */}
        <Node x={130} y={92} label="8" fill="#451a1a" stroke="#ef4444" textColor="#fecaca" sub="RED" />
        <Node x={330} y={92} label="17" fill="#451a1a" stroke="#ef4444" textColor="#fecaca" sub="RED" />
        {/* Чёрные внуки */}
        <Node x={75} y={150} label="1" fill="#111318" stroke="#9ca3af" />
        <Node x={185} y={150} label="11" fill="#111318" stroke="#9ca3af" />
        <Node x={275} y={150} label="15" fill="#111318" stroke="#9ca3af" />
        <Node x={385} y={150} label="25" fill="#111318" stroke="#9ca3af" />
      </svg>
    </TreeBox>
  )
}

function BTreeViz() {
  const [tab, setTab] = useState(0)
  return (
    <TreeBox
      title="B-Tree: широкие узлы и расщепление при переполнении (Split)"
      subtitle="В B-Tree ключи и ссылки на данные хранятся и во внутренних узлах, и в листьях"
      tabs={['1. Узел переполнен (макс. 2 ключа)', '2. После split: медиана ушла вверх']}
      activeTab={tab}
      onTab={setTab}
      legend={tab === 0
        ? 'При добавлении 30 в узел [10 | 20] нарушается лимит ключей (для порядка t=2 максимум 2t−1 = 3, здесь показано упрощённое разбиение при 3 ключах).'
        : 'Средний ключ (20) поднимается в родителя, а узел расщепляется на два сбалансированных листа [10] и [30].'}
    >
      {tab === 0 ? (
        <svg viewBox="0 0 460 120" style={{ width: '100%', maxWidth: 460, display: 'block', margin: '0 auto' }}>
          <rect x={140} y={36} width={180} height={40} rx={8} fill={C.redBg} stroke={C.red} strokeWidth="2" />
          <line x1={200} y1={36} x2={200} y2={76} stroke={C.red} strokeWidth="1.5" />
          <line x1={260} y1={36} x2={260} y2={76} stroke={C.red} strokeWidth="1.5" />
          <text x={170} y={61} textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily="monospace">10</text>
          <text x={230} y={61} textAnchor="middle" fill={C.yellow} fontSize="14" fontWeight="800" fontFamily="monospace">20 ↑</text>
          <text x={290} y={61} textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily="monospace">30</text>
        </svg>
      ) : (
        <svg viewBox="0 0 460 165" style={{ width: '100%', maxWidth: 460, display: 'block', margin: '0 auto' }}>
          <Edge x1={215} y1={52} x2={140} y2={112} color={C.green} />
          <Edge x1={245} y1={52} x2={320} y2={112} color={C.green} />
          <rect x={195} y={18} width={70} height={34} rx={8} fill={C.yellowBg} stroke={C.yellow} strokeWidth="2" />
          <text x={230} y={40} textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily="monospace">20</text>
          <rect x={100} y={112} width={80} height={34} rx={8} fill={C.greenBg} stroke={C.green} strokeWidth="1.8" />
          <text x={140} y={134} textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily="monospace">10</text>
          <rect x={280} y={112} width={80} height={34} rx={8} fill={C.greenBg} stroke={C.green} strokeWidth="1.8" />
          <text x={320} y={134} textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily="monospace">30</text>
        </svg>
      )}
    </TreeBox>
  )
}

function BPlusTreeViz() {
  return (
    <TreeBox
      title="B+Tree: навигатор наверху + все данные в связных листьях"
      subtitle="Стандарт индексов в PostgreSQL, MySQL (InnoDB), SQLite и большинстве СУБД"
      legend="Во внутренних узлах хранятся ТОЛЬКО ключи-разделители (поэтому в одну страницу диска помещается больше ссылок), а все записи/указатели лежат в листьях и связаны указателем → для быстрого сканирования диапазонов (WHERE id BETWEEN 10 AND 30)."
    >
      <svg viewBox="0 0 500 185" style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto' }}>
        <Edge x1={215} y1={52} x2={95} y2={110} />
        <Edge x1={250} y1={52} x2={250} y2={110} />
        <Edge x1={285} y1={52} x2={405} y2={110} />

        {/* Внутренний узел-навигатор */}
        <rect x={180} y={18} width={140} height={34} rx={8} fill={C.accentBg} stroke={C.accent} strokeWidth="2" />
        <line x1={250} y1={18} x2={250} y2={52} stroke={C.accent} strokeWidth="1.4" />
        <text x={215} y={40} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">15</text>
        <text x={285} y={40} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="700" fontFamily="monospace">30</text>
        <text x={250} y={12} textAnchor="middle" fill={C.dim} fontSize="10.5">только ключи-навигаторы (без данных)</text>

        {/* Стрелки связного списка листьев */}
        <line x1={155} y1={128} x2={190} y2={128} stroke={C.green} strokeWidth="2.2" />
        <polygon points="190,124 196,128 190,132" fill={C.green} />
        <line x1={310} y1={128} x2={345} y2={128} stroke={C.green} strokeWidth="2.2" />
        <polygon points="345,124 351,128 345,132" fill={C.green} />

        {/* Листья с данными */}
        <rect x={35} y={110} width={120} height={36} rx={8} fill={C.greenBg} stroke={C.green} strokeWidth="1.8" />
        <text x={95} y={133} textAnchor="middle" fill={C.text} fontSize="12.5" fontWeight="700" fontFamily="monospace">5* | 10*</text>

        <rect x={196} y={110} width={114} height={36} rx={8} fill={C.greenBg} stroke={C.green} strokeWidth="1.8" />
        <text x={253} y={133} textAnchor="middle" fill={C.text} fontSize="12.5" fontWeight="700" fontFamily="monospace">15* | 22*</text>

        <rect x={351} y={110} width={114} height={36} rx={8} fill={C.greenBg} stroke={C.green} strokeWidth="1.8" />
        <text x={408} y={133} textAnchor="middle" fill={C.text} fontSize="12.5" fontWeight="700" fontFamily="monospace">30* | 41*</text>

        <text x={253} y={168} textAnchor="middle" fill={C.green} fontSize="11" fontWeight="600">
          Листья со значениями (*) соединены в связный список → быстрые range-запросы
        </text>
      </svg>
    </TreeBox>
  )
}

export default function AdvancedTreesViz({ kind }) {
  switch (kind) {
    case 'bst': return <BstViz />
    case 'mst': return <MultiSearchTreeViz />
    case 'avl': return <AvlViz />
    case 'rbt': return <RedBlackViz />
    case 'btree': return <BTreeViz />
    case 'bplustree': return <BPlusTreeViz />
    default: return null
  }
}
