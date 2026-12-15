import { useEffect, useState } from 'react'
import SelfCheck from '../../components/SelfCheck'

/* ─── Shared UI (в стиле ликбезов платформы) ─── */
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
    <span style={{ color: 'var(--accent-lime)', fontWeight: 700, marginRight: 8 }}>ЗАМЕТКА:</span>{children}
  </div>
)

const Warn = ({ children }) => (
  <div style={{ background: 'rgba(255,100,100,0.07)', border: '1px solid rgba(255,100,100,0.25)', borderRadius: 8, padding: '12px 16px', margin: '14px 0', color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.7 }}>
    <span style={{ color: '#f87171', fontWeight: 700, marginRight: 8 }}>ВАЖНО:</span>{children}
  </div>
)

const PartBadge = ({ label, title, desc }) => (
  <div style={{ background: 'linear-gradient(135deg, rgba(255,214,10,0.08) 0%, rgba(34,197,94,0.05) 100%)', border: '1px solid rgba(255,214,10,0.22)', borderRadius: 12, padding: '18px 22px', margin: '48px 0 18px' }}>
    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--accent-lime)', marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: 'clamp(18px, 3vw, 22px)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>{title}</div>
    <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</div>
  </div>
)

const SectionTitle = ({ id, children }) => (
  <h2 id={id} style={{ color: 'var(--text-primary)', fontSize: 'clamp(17px, 3vw, 21px)', fontWeight: 700, margin: '40px 0 14px', paddingTop: 8, borderBottom: '1px solid var(--border-color)', paddingBottom: 10, scrollMarginTop: 80 }}>{children}</h2>
)

const SubTitle = ({ id, children }) => (
  <h3 id={id} style={{ color: 'var(--text-primary)', fontSize: 'clamp(13.5px, 2vw, 16px)', fontWeight: 600, margin: '26px 0 10px', scrollMarginTop: 80 }}>{children}</h3>
)

const P = ({ children, style }) => (
  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8, margin: '10px 0', ...style }}>{children}</p>
)

const Ul = ({ items }) => (
  <ul style={{ paddingLeft: 20, margin: '10px 0' }}>
    {items.map((item, i) => <li key={i} style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8, marginBottom: 5 }}>{item}</li>)}
  </ul>
)

/* ─── Method / reference table ─── */
const MT = ({ headers = ['Инструмент', 'Что делает', 'Пример / Нюанс'], rows }) => (
  <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 8, margin: '14px 0' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr>{headers.map((h, i) => (
          <th key={i} style={{ padding: '9px 14px', textAlign: 'left', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', borderBottom: '2px solid var(--border-color)', fontWeight: 700 }}>{h}</th>
        ))}</tr>
      </thead>
      <tbody>
        {rows.map(([cmd, desc, ex], i) => (
          <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
            <td style={{ padding: '8px 14px', fontFamily: 'monospace', color: 'var(--accent-lime)', whiteSpace: 'nowrap' }}>{cmd}</td>
            <td style={{ padding: '8px 14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</td>
            <td style={{ padding: '8px 14px', fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: 12 }}>{ex}</td>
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
          <th key={i} style={{ padding: '9px 14px', textAlign: 'left', background: 'var(--bg-secondary)', color: i === 0 ? 'var(--text-secondary)' : 'var(--accent-lime)', borderBottom: '2px solid var(--border-color)', fontWeight: 700, whiteSpace: 'nowrap' }}>{h}</th>
        ))}</tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding: '8px 14px', color: j === 0 ? 'var(--accent-lime)' : 'var(--text-primary)', fontFamily: j === 0 ? 'monospace' : 'inherit', fontWeight: j === 0 ? 600 : 400, lineHeight: 1.6 }}>{cell}</td>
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

/* ─── Карточка ловушки с собеседования ─── */
const InterviewTrap = ({ n, id, title, symptom, why, badCode, goodCode }) => (
  <div id={id} style={{ border: '1px solid var(--border-color)', borderRadius: 12, padding: 'clamp(16px, 3vw, 22px)', margin: '20px 0', background: 'var(--bg-secondary)', scrollMarginTop: 80 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
      <span style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: 6, padding: '3px 10px', fontSize: 11.5, fontWeight: 700, fontFamily: 'monospace' }}>
        ЛОВУШКА #{n}
      </span>
      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 'clamp(14.5px, 2.3vw, 16.5px)', fontWeight: 700 }}>{title}</h3>
    </div>
    <P style={{ margin: '6px 0 8px' }}><strong style={{ color: '#f87171' }}>Симптом:</strong> {symptom}</P>
    <P style={{ margin: '6px 0 12px' }}><strong style={{ color: 'var(--accent-lime)' }}>Почему так происходит:</strong> {why}</P>
    {badCode && (
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#f87171', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 }}>Как сыпятся (антипаттерн)</div>
        <Code code={badCode} />
      </div>
    )}
    {goodCode && (
      <div>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4ade80', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 }}>Как правильно в продакшене</div>
        <Code code={goodCode} />
      </div>
    )}
  </div>
)

/* ─── Задача с раскрываемым решением ─── */
const DIFF_STYLE = {
  easy:   { bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.3)',  text: '#4ade80', label: 'База' },
  medium: { bg: 'rgba(234,179,8,0.1)',  border: 'rgba(234,179,8,0.3)',  text: '#facc15', label: 'Middle' },
  hard:   { bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.3)',  text: '#f87171', label: 'Собеседование' },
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

/* ─── Оглавление ─── */
const TOC_ITEMS = [
  { id: 'tensors',      label: '1. Тензоры: память, операции, broadcasting, view/contiguous' },
  { id: 'autograd',     label: '2. Autograd: вычислительный граф, backward, detach, no_grad' },
  { id: 'nn-module',    label: '3. nn.Module: forward, parameters, train/eval, state_dict, buffers' },
  { id: 'optimizers',   label: '4. Оптимизаторы: SGD, Adam, AdamW, zero_grad и schedulers' },
  { id: 'losses',       label: '5. Функции потерь: CrossEntropy, MSE, BCE — что под капотом' },
  { id: 'dataloader',   label: '6. DataLoader: Dataset, Sampler, collate_fn, workers, pin_memory' },
  { id: 'prac-loop',    label: '7. Практика: полный train/eval loop, checkpointing, early stopping' },
  { id: 'prac-dataset', label: '8. Практика: свой Dataset с ленивой загрузкой и аугментациями' },
  { id: 'prac-collate', label: '9. Практика: свой collate_fn и паддинг последовательностей' },
  { id: 'prac-arch',    label: '10. Практика: свои nn.Module — MLP, CNN и Transformer Block' },
  { id: 'prac-attn',    label: '11. Практика: Scaled Dot-Product и Multi-Head Attention руками' },
  { id: 'prac-layers',  label: '12. Практика: LayerNorm, BatchNorm, Dropout и Residual с нуля' },
  { id: 'prac-ckpt',    label: '13. Практика: state_dict, сохранение весов vs resume training' },
  { id: 'prac-amp',     label: '14. Практика: GPU/CPU и Mixed Precision (torch.amp + GradScaler)' },
  { id: 'prac-accum',   label: '15. Практика: Gradient Accumulation для больших батчей' },
  { id: 'prac-ddp',     label: '16. Практика: DistributedDataParallel (DDP) и синхронизация' },
  { id: 'interview',    label: '17. 11 вопросов с собеседований по PyTorch, на которых сыпятся' },
  { id: 'checklist',    label: '18. Чек-лист перед запуском обучения и задачи для практики' },
]

/* ═══════════════════════════════════════════════════════════════════════════
   ЧАСТЬ I. ФУНДАМЕНТ PYTORCH (ГЛАВЫ 1–6)
   ═══════════════════════════════════════════════════════════════════════════ */
function CoreConceptsSection() {
  return (
    <>
      <PartBadge
        label="Часть I · Главы 1–6"
        title="Фундамент PyTorch: как устроена библиотека внутри"
        desc="Тензоры и их представление в памяти (storage/stride), динамический граф Autograd, архитектура nn.Module, математика оптимизаторов, численная устойчивость лоссов и конвейер загрузки данных."
      />

      {/* ─── 1. ТЕНЗОРЫ ─── */}
      <SectionTitle id="tensors">1. Тензоры: создание, операции, broadcasting, view/reshape, permute, contiguous, dtype и device</SectionTitle>
      <P>
        <strong style={{ color: 'var(--text-primary)' }}>Тензор (<code>torch.Tensor</code>)</strong> — центральная структура данных в PyTorch. Внешне он похож на <code>numpy.ndarray</code>, но умеет три критически важные для Deep Learning вещи: жить и вычисляться на ускорителях (CUDA GPU, Apple MPS), хранить метаданные для автоматического дифференцирования (<code>autograd</code>) и создавать мгновенные представления (<code>view</code>) поверх одного непрерывного куска памяти.
      </P>

      <SubTitle id="tensors-memory">Как тензор устроен в памяти: Storage, Shape, Stride и Offset</SubTitle>
      <P>
        Всякий тензор состоит из двух уровней: <strong style={{ color: 'var(--text-primary)' }}>1) плоский одномерный буфер в памяти</strong> (<code>untyped_storage()</code>) в RAM или VRAM и <strong style={{ color: 'var(--text-primary)' }}>2) «шапка» метаданных</strong> — форма <code>shape</code>, шаги по осям <code>stride()</code>, смещение первого элемента <code>storage_offset()</code>, тип <code>dtype</code> и устройство <code>device</code>.
      </P>
      <P>
        <code>stride</code> показывает, на сколько элементов в плоском буфере нужно сдвинуться, чтобы увеличить индекс вдоль выбранной оси на 1. Для матрицы формы <code>(3, 4)</code> в стандартном построчном (C-contiguous) порядке <code>stride == (4, 1)</code>: шаг вниз по строке прыгает через 4 числа, шаг вправо по столбцу — на 1 число.
      </P>

      <Code code={`import torch
import numpy as np

# 1. Создание из Python-данных и фабричные функции
a = torch.tensor([[1.0, 2.0], [3.0, 4.0]])          # float32 по умолчанию для дробных чисел
idx = torch.tensor([0, 2, 1])                        # int64 (torch.long) для целых чисел
z = torch.zeros((2, 3), dtype=torch.float32)         # нули
o = torch.ones_like(z)                               # та же форма, dtype и device, что у z
r = torch.randn(4, 8)                                # нормальное распределение N(0, 1)
grid = torch.arange(0, 10, step=2)                   # tensor([0, 2, 4, 6, 8])

# 2. Связь с NumPy: zero-copy (общая память на CPU!) vs независимая копия
arr = np.array([10.0, 20.0, 30.0], dtype=np.float32)
t_shared = torch.from_numpy(arr)                     # НЕ копирует память! Изменишь arr -> изменится t_shared
t_copy = torch.tensor(arr)                           # ВСЕГДА копирует данные в новый буфер

# 3. Заглядываем в метаданные памяти
x = torch.arange(12).reshape(3, 4)
print(x.shape)              # torch.Size([3, 4])
print(x.stride())           # (4, 1) — что значит: +4 элемента на строку, +1 на столбец
print(x.is_contiguous())    # True`} />

      <SubTitle id="tensors-ops">Базовые операции, матричное умножение и опасность in-place методов (_)</SubTitle>
      <P>
        В PyTorch чётко разделены поэлементные операции (<code>*</code>, <code>+</code>, <code>torch.exp</code>), матричные произведения (<code>@</code> / <code>torch.matmul</code> / <code>torch.bmm</code> / <code>torch.einsum</code>) и редукции по осям (<code>sum(dim=..., keepdim=True)</code>). Методы с подчёркиванием на конце (<code>x.add_(1)</code>, <code>x.zero_()</code>, <code>x.mul_(2)</code>) модифицируют память тензора <strong style={{ color: 'var(--text-primary)' }}>на месте (in-place)</strong>.
      </P>

      <Code code={`x = torch.randn(32, 10, 64)   # (batch, seq_len, hidden_dim)
w = torch.randn(64, 128)

# Матричное умножение (@ вызывает torch.matmul с поддержкой батчей):
out = x @ w                   # (32, 10, 128)

# Батчевое умножение двух 3D-тензоров:
q = torch.randn(32, 10, 64)
k_t = torch.randn(32, 64, 10)
scores = torch.bmm(q, k_t)    # (32, 10, 10) — или универсально: torch.einsum("btd,bsd->bts", q, q)

# Редукции: параметр keepdim=True сохраняет ось размера 1 для удобного деления (broadcasting)
probs = torch.rand(4, 5)
probs_norm = probs / probs.sum(dim=-1, keepdim=True)  # (4, 5) / (4, 1) -> сумма по каждой строке = 1.0`} />

      <Warn>
        Избегай in-place операций (<code>x += 1</code>, <code>x.relu_()</code>, <code>x[0] = 5</code>) над промежуточными активациями внутри <code>forward()</code>: если исходное значение тензора было сохранено графом Autograd для расчёта производной в <code>backward()</code>, перезапись памяти вызовет <code>RuntimeError: one of the variables needed for gradient computation has been modified by an inplace operation</code>.
      </Warn>

      <SubTitle id="tensors-broadcasting">Broadcasting — правила автоматического согласования форм</SubTitle>
      <P>
        Когда ты складываешь или умножаешь два тензора разных форм, PyTorch проверяет их совместимость без физического копирования данных в памяти (под капотом он просто выставляет <code>stride = 0</code> вдоль растягиваемой оси!):
      </P>
      <Ul items={[
        'Правило 1: формы выравниваются по правому краю. Недостающие слева оси дополняются единицами: (64,) превращается в (1, 1, 64).',
        'Правило 2: по каждой оси размеры должны либо совпадать, либо один из них обязан быть равен 1 (тогда он виртуально растягивается до второго).',
        'Правило 3: если по какой-то оси стоят два разных числа > 1 (например, 4 и 5), выбрасывается RuntimeError.',
      ]} />

      <Code code={`# Классический пример: прибавление вектора bias (D,) к батчу последовательностей (B, T, D)
hidden = torch.randn(16, 50, 256)   # форма: (16, 50, 256)
bias   = torch.randn(256)           # выравнивается справа -> ( 1,  1, 256)
res    = hidden + bias              # результат: (16, 50, 256) без аллокации копии bias!

# Добавление фиктивных осей размера 1 через unsqueeze или None:
scale = torch.rand(16)              # по одному коэффициенту на каждый пример в батче
scaled = hidden * scale[:, None, None]  # (16, 50, 256) * (16, 1, 1) -> (16, 50, 256)

# ОПАСНАЯ ТИХАЯ ЛОВУШКА в MSE/регрессии:
pred   = torch.randn(32, 1)         # выход nn.Linear(in_features, 1) имеет форму (32, 1)
target = torch.randn(32)            # а таргет из датасета — одномерный вектор формы (32,)
diff   = pred - target              # (32, 1) - (1, 32) -> (32, 32) матрица попарных разностей вместо вектора!
# Всегда приводи формы явно: pred.squeeze(-1) - target  ИЛИ  target.unsqueeze(-1)`} />

      <SubTitle id="tensors-view">view(), reshape(), permute(), transpose() и contiguous()</SubTitle>
      <P>
        Это одна из самых частых тем на технических интервью. Методы <code>.transpose(dim0, dim1)</code> (меняет местами 2 оси) и <code>.permute(*dims)</code> (переставляет все оси в произвольном порядке) работают за <code>O(1)</code>: они <strong style={{ color: 'var(--text-primary)' }}>не перемещают байты в памяти</strong>, а только переставляют числа в <code>shape</code> и <code>stride</code>. Из-за этого элементы тензора перестают лежать в памяти подряд по строкам — тензор становится <strong style={{ color: 'var(--text-primary)' }}>non-contiguous</strong> (<code>is_contiguous() == False</code>).
      </P>

      <Code code={`x = torch.arange(24).reshape(2, 3, 4)   # shape=(2, 3, 4), stride=(12, 4, 1), is_contiguous=True

# Переставляем оси (например, из B, C, H -> B, H, C):
y = x.permute(0, 2, 1)
print(y.shape)                          # torch.Size([2, 4, 3])
print(y.stride())                       # (12, 1, 4) — шаги больше не убывают монотонно!
print(y.is_contiguous())                # False

# .view() ОБЯЗАН вернуть view без копирования памяти. На non-contiguous тензоре он упадёт:
# y.view(2, 12) -> RuntimeError: view size is not compatible with input tensor's size and stride

# Способ 1 (явный и каноничный в архитектурах вроде Transformer):
flat1 = y.contiguous().view(2, 12)      # .contiguous() создаст новую непрерывную копию в памяти

# Способ 2: .reshape() — вернёт view, если это возможно, а иначе сам молча вызовет .contiguous()
flat2 = y.reshape(2, 12)`} />

      <CT
        headers={['Метод', 'Копирует память?', 'Когда падает?', 'Где применять']}
        rows={[
          ['.view(*shape)', 'Никогда (строго O(1) view)', 'Если тензор non-contiguous', 'Когда хочешь гарантию zero-copy (или после .contiguous())'],
          ['.reshape(*shape)', 'Нет, если можно; Да, если non-contiguous', 'Только если число элементов не совпало', 'Универсальное изменение формы в прикладном коде'],
          ['.permute(*dims)', 'Никогда (меняет только stride)', 'Если переданы не все оси', 'Перестановка нескольких осей (NCHW <-> NHWC, головы Attention)'],
          ['.transpose(d0, d1)', 'Никогда (меняет 2 оси в stride)', 'Если оси вне диапазона', 'Обмен ровно двух осей, например .transpose(-2, -1) в Q @ K^T'],
          ['.contiguous()', 'Да, если is_contiguous() == False (иначе no-op)', 'Не падает', 'Перед .view() или передачей буфера в низкоуровневые CUDA-ядра'],
        ]}
      />

      <SubTitle id="tensors-dtype-device">Типы данных (dtype) и устройства (device)</SubTitle>
      <MT
        headers={['dtype', 'Размер', 'Назначение в Deep Learning']}
        rows={[
          ['torch.float32 (float)', '4 байта', 'Стандартный тип весов, градиентов и накопления сумм (FP32)'],
          ['torch.bfloat16', '2 байта', 'Золотой стандарт Mixed Precision на Ampere+ (A100/H100/RTX 30xx+): экспонента как у FP32, не переполняется!'],
          ['torch.float16 (half)', '2 байта', 'Mixed Precision на более старых GPU (T4, V100): выше точность мантиссы, но узкий диапазон (нужен GradScaler)'],
          ['torch.int64 (long)', '8 байт', 'Индексы токенов в nn.Embedding, номера классов в CrossEntropyLoss, индексы в gather/scatter'],
          ['torch.bool', '1 байт', 'Маски паддинга, attention masks, фильтрация тензоров x[mask]'],
        ]}
      />

      <Code code={`# Универсальный выбор ускорителя (NVIDIA CUDA -> Apple Silicon MPS -> CPU):
device = torch.device(
    "cuda" if torch.cuda.is_available()
    else "mps" if torch.backends.mps.is_available()
    else "cpu"
)

# Лучше сразу создавать тензор на нужном устройстве, чем создавать на CPU и копировать:
mask = torch.ones((8, 128), dtype=torch.bool, device=device)

# Перенос и смена типа за один вызов .to() (для тензоров .to() НЕ in-place — обязательно присваивай!):
x = torch.randn(8, 128)
x = x.to(device=device, dtype=torch.bfloat16)`} />

      <SelfCheck questions={[
        { q: 'Почему x.to("cuda") без присваивания x = x.to("cuda") оставляет тензор на CPU, хотя model.to("cuda") работает in-place?', a: 'У nn.Module метод .to() рекурсивно обходит все параметры и буферы модуля и переносит их на месте (модифицируя модуль), а у torch.Tensor операция смены устройства обязана выделить новый буфер в VRAM и возвращает НОВЫЙ объект тензора, не меняя старую переменную на CPU.' },
        { q: 'Чем отличается .view() от .reshape()?', a: '.view() гарантирует отсутствие копирования памяти и выбрасывает RuntimeError, если шаги (stride) тензора не позволяют представить его в новой форме (например, после .transpose() или .permute()). .reshape() вернёт view, если тензор совместим по страйдам, а иначе автоматически сделает непрерывную копию (.contiguous().view()).' },
        { q: 'Что произойдёт, если в MSE посчитать ((pred - target) ** 2).mean(), где pred имеет форму (64, 1), а target — форму (64,)?', a: 'Сработает тихий broadcasting: (64, 1) - (1, 64) превратится в матрицу (64, 64) всех попарных разностей между объектами батча! Ошибки не будет, но модель начнёт предсказывать константу — среднее по всему датасету.' },
      ]} />

      {/* ─── 2. AUTOGRAD ─── */}
      <SectionTitle id="autograd">2. Autograd: динамический граф, .backward(), requires_grad, detach(), torch.no_grad(), retain_graph</SectionTitle>
      <P>
        В основе обучения нейросетей лежит алгоритм обратного распространения ошибки (backpropagation) — применение цепного правила дифференцирования сложных функций. Движок <strong style={{ color: 'var(--text-primary)' }}>Autograd</strong> строит направленный ациклический граф вычислений (DAG) <strong style={{ color: 'var(--text-primary)' }}>динамически на лету во время выполнения прямого прохода (Define-by-Run)</strong>. Это значит, что в каждой итерации цикла ты можешь использовать обычные <code>if</code>, <code>for</code> и рекурсию Python — граф запишет ровно те операции, которые реально выполнились.
      </P>

      <SubTitle id="autograd-graph">Листовые тензоры, grad_fn и как работает .backward()</SubTitle>
      <Ul items={[
        'Листья графа (is_leaf == True): тензоры, созданные пользователем напрямую с requires_grad=True (в том числе все веса nn.Parameter). Именно в их поле .grad записываются итоговые производные dL/dW.',
        'Внутренние узлы (is_leaf == False): результаты операций над тензорами с requires_grad=True. У них есть ссылка grad_fn (например, AddBackward0, MmBackward0), хранящая рецепт локального градиента и сохранённые с прямого прохода активации.',
        'После вызова loss.backward() граф идёт от скаляра loss к листьям, по умолчанию ПРИБАВЛЯЕТ градиенты в поле .grad листьев и тут же освобождает промежуточные буферы графа, чтобы не забить VRAM.',
      ]} />

      <Code code={`import torch

# Листовые параметры (веса линейной модели y = w * x + b)
x = torch.tensor([2.0, 3.0])                          # входные данные: requires_grad=False
w = torch.tensor([1.5, -0.5], requires_grad=True)     # лист графа: is_leaf=True
b = torch.tensor(0.2, requires_grad=True)             # лист графа: is_leaf=True

# Прямой проход строит граф на лету:
y_pred = (w * x).sum() + b                            # y_pred.grad_fn -> <AddBackward0>
loss = (y_pred - 5.0) ** 2                            # скалярный лосс: (1.7 - 5.0)^2 = 10.89

# Обратный проход считает d(loss)/dw и d(loss)/db:
loss.backward()

print(w.grad)   # tensor([-13.2000, -19.8000]) -> 2 * (1.7 - 5.0) * [2.0, 3.0]
print(b.grad)   # tensor(-6.6000)              -> 2 * (1.7 - 5.0) * 1

# Если выход НЕ скаляр, .backward() требует вектор весов (вектор v в произведении Якобиана v^T * J):
vec = w ** 2
w.grad.zero_()
vec.backward(gradient=torch.ones_like(vec))
print(w.grad)   # tensor([ 3.0000, -1.0000]) -> 2 * w`} />

      <SubTitle id="autograd-detach-nograd">detach() vs torch.no_grad() vs torch.inference_mode()</SubTitle>
      <P>
        Новички часто путают эти три механизма, хотя они решают разные задачи:
      </P>
      <CT
        headers={['Инструмент', 'На что действует', 'Экономит VRAM на активациях?', 'Типичный сценарий']}
        rows={[
          ['tensor.detach()', 'На конкретный тензор (возвращает view без истории)', 'Только для операций ПОСЛЕ detach()', 'Отрезать таргет/фичи от графа (GAN: обучать D, не трогая G; логирование тензора)'],
          ['with torch.no_grad():', 'Контекстный менеджер / декоратор для блока кода', 'Да — граф вообще не строится', 'Валидация, обновление весов вручную, подсчёт метрик, генерация токенов'],
          ['with torch.inference_mode():', 'Строгий режим чистого инференса', 'Да + отключает счётчики версий тензоров', 'Production-инференс модели (быстрее no_grad, но тензоры нельзя потом пускать в autograd)'],
        ]}
      />

      <Code code={`# Пример 1: detach() в GAN или Actor-Critic — передаём выход генератора в дискриминатор как константу
fake_images = generator(noise)                        # у fake_images есть grad_fn от generator
pred_fake = discriminator(fake_images.detach())       # градиенты НЕ потекут обратно в generator!
loss_d = criterion(pred_fake, zeros)
loss_d.backward()                                     # обновится только discriminator

# Пример 2: torch.no_grad() на валидации (экономит в 2–3 раза больше памяти GPU!)
model.eval()
with torch.no_grad():
    logits = model(val_batch)                         # промежуточные активации не сохраняются`} />

      <SubTitle id="autograd-retain">Зачем нужен retain_graph=True (и почему с ним нужно быть крайне осторожным)</SubTitle>
      <P>
        По умолчанию после <code>loss.backward()</code> PyTorch уничтожает промежуточные буферы графа. Если вызвать <code>loss.backward()</code> второй раз по тем же активациям, ты получишь <code>RuntimeError: Trying to backward through the graph a second time</code>. Флаг <code>retain_graph=True</code> просит оставить граф в памяти.
      </P>

      <Code code={`shared_feat = backbone(x)
loss_cls = head_cls(shared_feat).sum()
loss_reg = head_reg(shared_feat).sum()

# ЛУЧШЕ ВСЕГО — сложить лоссы и сделать ОДИН проход backward (быстрее и не держит граф):
total_loss = loss_cls + 0.5 * loss_reg
total_loss.backward()

# А когда retain_graph=True действительно нужен?
# Например, когда нужно отдельно замерить норму градиентов от двух разных голов на одном батче:
# loss_cls.backward(retain_graph=True)  # сохраняем граф для второго вызова
# loss_reg.backward()                   # на последнем вызове retain_graph=False -> память освободится!`} />

      <SelfCheck questions={[
        { q: 'Освободит ли model.eval() память GPU от сохранения промежуточных активаций для обратного прохода?', a: 'НЕТ! model.eval() переключает только поведение слоёв вроде Dropout и BatchNorm (флаг self.training = False). Граф Autograd продолжает строиться и кушать гигабайты VRAM, пока ты не обернёшь прогон в with torch.no_grad(): или with torch.inference_mode():.' },
        { q: 'Делит ли x.detach() общую память с исходным тензором x?', a: 'Да! x.detach() возвращает новый объект Tensor с requires_grad=False и grad_fn=None, но он указывает на ТОТ ЖЕ storage в памяти. Если изменить x.detach() in-place, исходный x тоже изменится (если нужно полностью независимое хранилище — пиши x.detach().clone()).' },
      ]} />

      {/* ─── 3. NN.MODULE ─── */}
      <SectionTitle id="nn-module">3. nn.Module: свой класс, forward, parameters(), train()/eval(), state_dict, register_buffer</SectionTitle>
      <P>
        <code>torch.nn.Module</code> — базовый строительный кирпич для любого слоя, блока и всей нейросети целиком. Главная магия <code>nn.Module</code> заключена в перегруженном методе <code>__setattr__</code>: когда внутри <code>__init__</code> (после вызова <code>super().__init__()</code>!) ты присваиваешь полю объект <code>nn.Parameter</code> или другой <code>nn.Module</code>, PyTorch автоматически регистрирует его в дереве подмодулей.
      </P>

      <SubTitle id="nn-module-anatomy">Анатомия правильного nn.Module: параметры, буферы и ModuleList</SubTitle>
      <P>
        Внутри модели встречаются три разных вида тензоров, и критично понимать разницу между ними:
      </P>
      <CT
        headers={['Сущность', 'В model.parameters()?', 'Едет с model.to(device)?', 'Попадает в state_dict()?', 'Пример']}
        rows={[
          ['nn.Parameter(t)', 'Да (обучается оптимизатором)', 'Да', 'Да', 'Матрицы весов W, смещения b, обучаемый cls_token'],
          ['register_buffer("name", t)', 'Нет (не обучается градиентом)', 'Да!', 'Да (если persistent=True)', 'running_mean в BatchNorm, синусоидальные pos_emb, causal mask'],
          ['Обычный self.t = tensor', 'Нет', 'НЕТ! Останется на CPU -> баг!', 'Нет', 'Антипаттерн для тензоров модели (годится только для чисел int/float)'],
        ]}
      />

      <Code code={`import torch
import torch.nn as nn

class GatedFeatureBlock(nn.Module):
    def __init__(self, dim: int, num_layers: int):
        super().__init__()  # ОБЯЗАТЕЛЬНО первой строкой! Иначе словарь _modules не инициализирован

        # 1. Собственный обучаемый параметр (масштабирующий вектор гейта):
        self.gate_scale = nn.Parameter(torch.ones(dim))

        # 2. ВНИМАНИЕ: обычный список [nn.Linear(...) for _ in ...] PyTorch НЕ УВИДИТ!
        # Всегда используй nn.ModuleList или nn.ModuleDict:
        self.layers = nn.ModuleList([
            nn.Linear(dim, dim) for _ in range(num_layers)
        ])
        self.act = nn.GELU()

        # 3. Необучаемый буфер: поедет на GPU вместе с model.to("cuda") и сохранится в state_dict()
        self.register_buffer("step_counter", torch.zeros((), dtype=torch.long), persistent=True)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        if self.training:
            self.step_counter += 1
        for layer in self.layers:
            x = x + self.act(layer(x)) * self.gate_scale
        return x

model = GatedFeatureBlock(dim=64, num_layers=3)

# Вызываем ВСЕГДА model(x), а НЕ model.forward(x)!
# __call__ запускает forward-хуки, autocast-контексты и профайлер.
out = model(torch.randn(4, 64))

# Подсчёт числа обучаемых параметров:
num_trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
print(f"Обучаемых параметров: {num_trainable:,}")

# Ключи в state_dict включают и параметры, и persistent-буферы:
print(list(model.state_dict().keys()))
# ['gate_scale', 'step_counter', 'layers.0.weight', 'layers.0.bias', ...]`} />

      <SubTitle id="nn-train-eval">Режимы model.train() и model.eval() + заморозка весов при Fine-Tuning</SubTitle>
      <P>
        Вызов <code>model.train()</code> рекурсивно ставит <code>module.training = True</code> у модели и всех её дочерних слоёв, а <code>model.eval()</code> ставит <code>module.training = False</code>. Это напрямую меняет математику двух семейств слоёв:
      </P>
      <Ul items={[
        'Dropout: в train() случайно зануляет долю p нейронов и делит оставшиеся на (1 - p); в eval() пропускает сигнал без изменений.',
        'BatchNorm: в train() нормирует батч по среднему и дисперсии ТЕКУЩЕГО мини-батча и обновляет экспоненциальные скользящие буферы running_mean / running_var; в eval() перестаёт обновлять статистику и нормирует вход зафиксированными running_mean и running_var.',
      ]} />

      <Code code={`# Тонкий приём при Fine-Tuning (дообучении готового бэкбона):
# Замораживаем все слои предобученной сети, кроме классификационной головы:
for name, param in model.named_parameters():
    if not name.startswith("head."):
        param.requires_grad = False

# Если замороженный backbone содержит BatchNorm и мы дообучаем на крошечном батче (batch_size=2..4),
# в режиме model.train() статистика BN начнёт портиться! Переводим замороженные BN-слои в eval():
for module in model.modules():
    if isinstance(module, nn.modules.batchnorm._BatchNorm):
        module.eval()`} />

      <SelfCheck questions={[
        { q: 'Что случится, если внутри __init__ написать self.blocks = [nn.Linear(64, 64) for _ in range(4)] вместо nn.ModuleList?', a: 'Слои не зарегистрируются в модели: model.parameters() их не вернёт (оптимизатор не будет их обучать!), а model.to("cuda") оставит их веса на CPU, из-за чего первый же forward на GPU упадёт с RuntimeError о разных устройствах.' },
        { q: 'Зачем нужен register_buffer(..., persistent=False)?', a: 'Такой буфер автоматически переносится на нужное устройство и меняет dtype вместе с моделью (например, предвычисленная таблица cos/sin для RoPE или верхнетреугольная causal mask), но НЕ раздувает файл чекпоинта в state_dict(), потому что легко пересчитывается при инициализации.' },
      ]} />

      {/* ─── 4. ОПТИМИЗАТОРЫ И SCHEDULERS ─── */}
      <SectionTitle id="optimizers">4. Оптимизаторы: SGD, Adam, AdamW — параметры, zero_grad(), шаг и LR Schedulers</SectionTitle>
      <P>
        Оптимизатор из <code>torch.optim</code> хранит ссылки на переданные ему параметры (и собственные буферы состояния — инерцию, скользящие квадраты градиентов) и обновляет веса в <code>optimizer.step()</code> на основе того, что лежит в <code>p.grad</code>.
      </P>

      <SubTitle id="optimizers-math">В чём фундаментальная разница между SGD, Adam и AdamW</SubTitle>
      <CT
        headers={['Оптимизатор', 'Как делает шаг', 'Ключевые гиперпараметры', 'Где стандарт индустрии']}
        rows={[
          ['SGD + Momentum', 'Копит вектор скорости v = mu * v + g и шагает вдоль него (сглаживает осцилляции в оврагах)', 'lr=0.1..0.01, momentum=0.9, nesterov=True, weight_decay=1e-4', 'Классический Computer Vision (ResNet, ConvNet с длинным расписанием)'],
          ['Adam', 'Адаптивный шаг для каждого веса: делит скользящее среднее градиента m_t на корень из скользящего квадрата sqrt(v_t) + eps', 'lr=1e-3..3e-4, betas=(0.9, 0.999), eps=1e-8', 'Быстрый старт на прототипах без регуляризации весов'],
          ['AdamW', 'Выносит затухание весов (decoupled weight decay) наружу из-под адаптивного деления на sqrt(v_t)', 'lr=3e-4..1e-4, betas=(0.9, 0.95), weight_decay=0.01..0.1', 'Де-факто стандарт для всех Трансформеров, LLM, ViT и современного DL'],
        ]}
      />

      <Note>
        <strong>Почему именно AdamW, а не Adam с weight_decay?</strong> В обычном <code>Adam(weight_decay=wd)</code> штраф <code>L2</code> просто прибавляется к градиенту: <code>g_t ← g_t + λ·w_t</code>, после чего делится на <code>√v_t</code>. В итоге веса с большими градиентами регуляризуются слабее остальных! <strong>AdamW</strong> сначала делает адаптивный шаг по чистому градиенту, а затем отдельно сжимает сам вес: <code>w_(t+1) = w_t − η·λ·w_t − η · m̂_t / (√v̂_t + ε)</code>.
      </Note>

      <SubTitle id="optimizers-groups">Профессиональная настройка param_groups, zero_grad(set_to_none=True) и Schedulers</SubTitle>
      <P>
        В продакшен-моделях (BERT, GPT, ViT, ResNet) <strong style={{ color: 'var(--text-primary)' }}>никогда не применяют <code>weight_decay</code> к смещениям (<code>bias</code>) и параметрам нормализации (<code>LayerNorm</code>, <code>BatchNorm</code>)</strong> — сжимать к нулю масштаб нормализации <code>gamma=1</code> вредно для обучения. Для этого в оптимизатор передают список словарей <code>param_groups</code>:
      </P>

      <Code code={`import torch
import torch.nn as nn
from torch.optim import AdamW
from torch.optim.lr_scheduler import LinearLR, CosineAnnealingLR, SequentialLR

# 1. Разделяем параметры на две группы: с weight_decay (матрицы и свёртки) и без него (1D: bias, norm)
decay_params = []
no_decay_params = []
for name, p in model.named_parameters():
    if not p.requires_grad:
        continue
    if p.ndim < 2 or "bias" in name or "norm" in name:
        no_decay_params.append(p)
    else:
        decay_params.append(p)

optimizer = AdamW([
    {"params": decay_params, "weight_decay": 0.05},
    {"params": no_decay_params, "weight_decay": 0.0},
], lr=3e-4, betas=(0.9, 0.95))

# 2. Золотая связка расписания LR: Linear Warmup (первые 5% шагов) -> Cosine Decay до min_lr
total_steps = 10_000
warmup_steps = 500

warmup_sched = LinearLR(optimizer, start_factor=0.01, end_factor=1.0, total_iters=warmup_steps)
cosine_sched = CosineAnnealingLR(optimizer, T_max=total_steps - warmup_steps, eta_min=1e-6)
scheduler = SequentialLR(optimizer, schedulers=[warmup_sched, cosine_sched], milestones=[warmup_steps])

# 3. Один каноничный шаг оптимизации на батче:
optimizer.zero_grad(set_to_none=True)                 # быстрее zero_grad(False): ставит p.grad = None вместо memset нулями
loss = criterion(model(x), y)
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)  # защита от взрыва градиентов
optimizer.step()
scheduler.step()                                      # для пошаговых расписаний (Warmup/OneCycle) — после КАЖДОГО батча!`} />

      <Warn>
        Обрати внимание, когда вызывать <code>scheduler.step()</code>: пошаговые планировщики (<code>OneCycleLR</code>, warmup+cosine по итерациям) шагают <strong>после каждого <code>optimizer.step()</code></strong>, эпохальные (<code>StepLR</code>, <code>MultiStepLR</code>) — <strong>раз в конце эпохи</strong>, а <code>ReduceLROnPlateau</code> принимает метрику валидации: <code>scheduler.step(val_loss)</code>!
      </Warn>

      <SelfCheck questions={[
        { q: 'Зачем передавать set_to_none=True в optimizer.zero_grad(set_to_none=True)?', a: 'Без этого флага (в старых версиях, хотя в PyTorch 2.0+ True уже по умолчанию) PyTorch запускает CUDA-ядра, заполняющие все тензоры градиентов нулями, а на backward() делает чтение+сложение (0 + grad). С set_to_none=True ссылка p.grad просто сбрасывается в None: экономится пиковая память между step() и следующим backward(), и первая запись градиента происходит прямым присваиванием без лишнего чтения из VRAM.' },
        { q: 'Почему нельзя ставить optimizer.step() до loss.backward() или scheduler.step() до optimizer.step()?', a: 'До loss.backward() поля p.grad пусты, поэтому optimizer.step() ничего не обновит. А если вызвать scheduler.step() до optimizer.step(), первый шаг обучения пройдёт уже со вторым значением learning rate (первый lr из расписания будет пропущен).' },
      ]} />

      {/* ─── 5. ФУНКЦИИ ПОТЕРЬ ─── */}
      <SectionTitle id="losses">5. Функции потерь: CrossEntropy, MSE, BCELoss — что реально происходит внутри</SectionTitle>
      <P>
        Почти все «мистические» <code>NaN</code> в лоссе и застывшее на уровне случайного угадывания обучение связаны с непониманием того, <strong style={{ color: 'var(--text-primary)' }}>какие именно входы ожидает функция потерь</strong> — сырые логиты <code>(-∞, +∞)</code> или вероятности <code>[0, 1]</code> — и как внутри решается проблема численного переполнения экспоненты.
      </P>

      <SubTitle id="losses-ce">Что внутри nn.CrossEntropyLoss: Log-Sum-Exp + NLLLoss</SubTitle>
      <P>
        Пусть модель для многоклассовой классификации на <code>C</code> классов выдала вектор сырых логитов <code>z = (z_1, …, z_C)</code>, а истинный класс равен <code>y ∈ [0, C − 1]</code>. Если наивно посчитать <code>softmax(z)_y = exp(z_y) / Σ_j exp(z_j)</code>, а потом взять <code>-log(…)</code>, то уже при <code>z_j = 90</code> в <code>float32</code> получим <code>exp(90) ≈ 1.2e39 &gt; 3.4e38</code> → <code>inf</code>, и <code>inf / inf = NaN</code>!
      </P>
      <P>
        Поэтому <code>nn.CrossEntropyLoss</code> <strong style={{ color: 'var(--text-primary)' }}>никогда не считает обычный softmax отдельно</strong>. Внутри склеены две операции — <code>F.log_softmax(z, dim=-1)</code> (через трюк вычитания максимума <code>m = max_j(z_j)</code>) и <code>F.nll_loss</code> (выбор нужной координаты с минусом):
      </P>

      <Code code={`import torch
import torch.nn as nn
import torch.nn.functional as F

# Докажем на коде, что CrossEntropyLoss == log_softmax + nll_loss с Log-Sum-Exp трюком:
logits = torch.tensor([[120.0, 122.0, 119.0], [-50.0, -10.0, -30.0]])  # огромные логиты!
targets = torch.tensor([1, 1], dtype=torch.long)                       # ОБЯЗАТЕЛЬНО torch.long (int64)

# Наивный softmax через exp мгновенно взорвётся в NaN:
naive_probs = torch.exp(logits) / torch.exp(logits).sum(dim=-1, keepdim=True)
print("Наивный softmax:", naive_probs[0])  # tensor([nan, nan, nan])!

# Ручная численно устойчивая реализация CrossEntropy через вычитание максимума m:
def manual_cross_entropy(z: torch.Tensor, y: torch.Tensor) -> torch.Tensor:
    m = z.amax(dim=-1, keepdim=True)                          # максимум в каждой строке (B, 1)
    log_sum_exp = m + torch.log(torch.exp(z - m).sum(dim=-1, keepdim=True))
    log_probs = z - log_sum_exp                               # это в точности F.log_softmax(z, dim=-1)
    # Выбираем лог-вероятность правильного класса y для каждого элемента батча (это F.nll_loss):
    nll = -log_probs[torch.arange(z.size(0), device=z.device), y]
    return nll.mean()

ce_builtin = nn.CrossEntropyLoss()(logits, targets)
ce_manual  = manual_cross_entropy(logits, targets)
print(torch.allclose(ce_builtin, ce_manual))  # True! (0.1698 == 0.1698 без единого NaN)`} />

      <SubTitle id="losses-bce-mse">BCELoss vs BCEWithLogitsLoss и MSELoss / HuberLoss</SubTitle>
      <CT
        headers={['Лосс', 'Что подавать из модели', 'Форма и dtype таргета', 'Ключевые опции и нюансы']}
        rows={[
          ['nn.CrossEntropyLoss', 'Сырые логиты (B, C) или (B, C, T) БЕЗ Softmax!', 'Индексы (B,) типа torch.long (или вероятности (B, C))', 'ignore_index=-100 (для паддинга в NLP), label_smoothing=0.1, weight=class_weights'],
          ['nn.BCEWithLogitsLoss', 'Сырые логиты (B,) или (B, K) БЕЗ Sigmoid!', 'Числа 0.0 / 1.0 ТОЙ ЖЕ формы и типа float!', 'Численно устойчив + разрешён в FP16 autocast; pos_weight для редкого позитивного класса'],
          ['nn.BCELoss', 'Вероятности p в (0, 1) после Sigmoid', 'Числа 0.0 / 1.0 той же формы (float)', 'УСТАРЕЛ на практике: при p=0 или 1 даёт log(0), запрещён внутри torch.amp.autocast!'],
          ['nn.MSELoss', 'Любое вещественное предсказание (B, ...)', 'Та же форма (B, ...), float', 'Штрафует выбросы квадратично; при грязных таргетах используй nn.HuberLoss / SmoothL1Loss'],
        ]}
      />

      <Code code={`# Бинарная или Multi-label классификация — ВСЕГДА используй BCEWithLogitsLoss:
logits_bin = torch.tensor([2.5, -1.2, 0.3])                # выход линейного слоя без Sigmoid
targets_bin = torch.tensor([1.0, 0.0, 1.0])                # float32 (НЕ long!)

# Если позитивных примеров в 10 раз меньше негативных:
bce = nn.BCEWithLogitsLoss(pos_weight=torch.tensor(10.0))
loss_bin = bce(logits_bin, targets_bin)

# А чтобы получить вероятности на инференсе — применяй torch.sigmoid(logits_bin) снаружи модели!`} />

      <SelfCheck questions={[
        { q: 'Что произойдёт, если в конце модели поставить nn.Softmax(dim=-1) и подать её выход в nn.CrossEntropyLoss()?', a: 'Получится двойной Softmax! Вероятности из отрезка [0, 1] будут интерпретированы как сырые логиты: даже при 100% уверенности модели [0, 1, 0] второй softmax превратит их в [0.21, 0.58, 0.21], градиенты при выходе к 0/1 почти обнулятся, и сеть будет учиться мучительно медленно или застрянет.' },
        { q: 'Почему torch.amp.autocast выбрасывает ошибку на nn.BCELoss, требуя заменить его на nn.BCEWithLogitsLoss?', a: 'В float16 сигмоида уже при |z| > 11 округляется ровно в 0.0 или 1.0, после чего BCELoss пытается взять log(0) и портит градиенты бесконечностью. В BCEWithLogitsLoss сигмоида и логарифм аналитически объединены в формулу max(z, 0) - z*y + log(1 + exp(-|z|)), где экспонента всегда берётся от неположительного числа и никогда не переполняется.' },
      ]} />

      {/* ─── 6. DATALOADER ─── */}
      <SectionTitle id="dataloader">6. DataLoader: Dataset, Sampler, collate_fn, num_workers, pin_memory, persistent_workers</SectionTitle>
      <P>
        Самая мощная видеокарта простаивает впустую (<code>GPU-Util: 15%</code>), если CPU не успевает читать файлы с диска, декодировать картинки/токены и перекладывать батчи в VRAM. Конвейер данных в PyTorch чётко разделён на три ответственности:
      </P>
      <Ul items={[
        'Dataset — отвечает на вопрос «как достать ОДИН объект по индексу i» (__getitem__ и __len__).',
        'Sampler — решает, «в каком порядке выдавать индексы i» (перемешивание, балансировка классов, разбиение по GPU в DDP).',
        'DataLoader — оркестратор: поднимает пул фоновых процессов (num_workers), раздаёт им индексы из Sampler, склеивает одиночные объекты в батч функцией collate_fn и кладёт готовые тензоры в page-locked память (pin_memory).',
      ]} />

      <SubTitle id="dataloader-params">Как работают параметры ускорения DataLoader под капотом ОС и CUDA</SubTitle>
      <MT
        headers={['Параметр', 'Что делает внутри ОС и драйвера GPU', 'Рекомендация']}
        rows={[
          ['num_workers=4..8', 'Запускает N отдельных Python-процессов, которые заранее готовят следующие батчи в очередь, обходя GIL', '0 для отладки (ошибки видны сразу); 4–8 на один GPU в обучении (не больше числа ядер CPU)'],
          ['pin_memory=True', 'Копирует собранный батч в невыгружаемую (page-locked) RAM хоста, откуда контроллер DMA видеокарты забирает его напрямую без лишней копии драйвером', 'Всегда True при обучении на CUDA + x.to(device, non_blocking=True)'],
          ['persistent_workers=True', 'Не убивает и не форкает заново процессы-воркеры в конце каждой эпохи (сохраняет открытые файловые дескрипторы и кеши)', 'True при num_workers > 0, если эпох много, а датасет небольшой/средний'],
          ['drop_last=True', 'Отбрасывает последний неполный «хвостик» эпохи (например, остаток из 1 примера)', 'True на train, если в сети есть BatchNorm или используется фиксированный граф / DDP'],
        ]}
      />

      <Code code={`import torch
from torch.utils.data import Dataset, DataLoader, WeightedRandomSampler

# Пример борьбы с сильным дисбалансом классов (95% класса 0 и 5% класса 1) через WeightedRandomSampler:
labels = torch.tensor([0] * 950 + [1] * 50)
class_counts = torch.bincount(labels)                       # tensor([950, 50])
class_weights = 1.0 / class_counts.float()                  # вес класса обратно пропорционален частоте
sample_weights = class_weights[labels]                      # вес для КАЖДОГО примера датасета длины N

balanced_sampler = WeightedRandomSampler(
    weights=sample_weights,
    num_samples=len(sample_weights),
    replacement=True,                                       # редкий класс будет сэмплироваться чаще
)

# ВАЖНО: при передаче sampler=... параметр shuffle ОБЯЗАН оставаться False (по умолчанию)!
train_loader = DataLoader(
    dataset,
    batch_size=64,
    sampler=balanced_sampler,
    num_workers=4,
    pin_memory=torch.cuda.is_available(),
    persistent_workers=True,
    drop_last=True,
)

# Асинхронный перенос из pinned RAM на GPU:
for x_cpu, y_cpu in train_loader:
    x = x_cpu.to(device, non_blocking=True)
    y = y_cpu.to(device, non_blocking=True)`} />

      <SelfCheck questions={[
        { q: 'Почему нельзя одновременно указать shuffle=True и передать свой sampler=... в DataLoader?', a: 'Потому что shuffle=True — это просто синтаксический сахар, который заставляет DataLoader создать внутри RandomSampler (а при shuffle=False — SequentialSampler). Если ты передаёшь собственный sampler, именно он полностью управляет порядком индексов, и PyTorch выбросит ValueError при shuffle=True.' },
        { q: 'Даёт ли x.to("cuda", non_blocking=True) ускорение, если в DataLoader стоит pin_memory=False?', a: 'Нет. Драйвер CUDA умеет выполнять асинхронный DMA-трансфер хост -> GPU только из page-locked (pinned) оперативной памяти. Из обычной pageable RAM копирование на GPU всё равно будет синхронным.' },
      ]} />
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   ЧАСТЬ II. ПРАКТИКУМ: РЕАЛИЗУЕМ КОНКРЕТНЫЕ РЕШЕНИЯ РУКАМИ (ГЛАВЫ 7–16)
   ═══════════════════════════════════════════════════════════════════════════ */
function PracticalEngineeringSection() {
  return (
    <>
      <PartBadge
        label="Часть II · Главы 7–16"
        title="Инженерный практикум: пишем все ключевые механизмы с нуля"
        desc="Готовые, чистые и проверенные реализации, которые просят написать на live-coding секциях и которые нужны в реальных ML-проектах: от train loop и кастомного collate_fn до Multi-Head Attention, BatchNorm, AMP и DDP."
      />

      {/* ─── 7. ПОЛНЫЙ ЦИКЛ ОБУЧЕНИЯ ─── */}
      <SectionTitle id="prac-loop">7. Цикл обучения с нуля: train/eval loop, логирование, checkpointing, early stopping</SectionTitle>
      <P>
        В отличие от Keras с его <code>model.fit()</code>, в чистом PyTorch цикл обучения пишут явно — и именно это даёт полный контроль над градиентами, несколькими лоссами, нестандартными батчами и логированием. Правильный цикл всегда взвешивает лосс <strong style={{ color: 'var(--text-primary)' }}>по числу примеров в батче</strong> (<code>loss.item() * batch_size</code>), чтобы последний неполный батч не искажал среднее по эпохе.
      </P>

      <Code code={`import math
import time
from pathlib import Path
import torch
import torch.nn as nn

class EarlyStopping:
    """Останавливает обучение, если val_loss не улучшается patience эпох подряд."""
    def __init__(self, patience: int = 5, min_delta: float = 1e-4):
        self.patience = patience
        self.min_delta = min_delta
        self.best_loss = math.inf
        self.bad_epochs = 0

    def step(self, val_loss: float) -> tuple[bool, bool]:
        """Возвращает (is_new_best, should_stop)."""
        if val_loss < self.best_loss - self.min_delta:
            self.best_loss = val_loss
            self.bad_epochs = 0
            return True, False
        self.bad_epochs += 1
        return False, self.bad_epochs >= self.patience


def train_one_epoch(model, loader, optimizer, criterion, device, scheduler=None, max_norm=1.0):
    model.train()  # ВКЛЮЧАЕМ Dropout и обновление статистик BatchNorm!
    total_loss = 0.0
    total_correct = 0
    total_samples = 0

    for x, y in loader:
        x = x.to(device, non_blocking=True)
        y = y.to(device, non_blocking=True)
        bs = x.size(0)

        optimizer.zero_grad(set_to_none=True)
        logits = model(x)
        loss = criterion(logits, y)
        loss.backward()

        if max_norm is not None:
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm)

        optimizer.step()
        if scheduler is not None:
            scheduler.step()

        # ВАЖНО: берём .item() (чистый float Python), чтобы НЕ тащить граф вычислений!
        total_loss += loss.item() * bs
        total_correct += (logits.argmax(dim=-1) == y).sum().item()
        total_samples += bs

    return {
        "loss": total_loss / max(total_samples, 1),
        "acc": total_correct / max(total_samples, 1),
    }


@torch.no_grad()  # ОТКЛЮЧАЕМ построение графа Autograd на всей функции валидации!
def evaluate(model, loader, criterion, device):
    model.eval()  # ОТКЛЮЧАЕМ Dropout и фиксируем running_mean / running_var в BatchNorm!
    total_loss = 0.0
    total_correct = 0
    total_samples = 0

    for x, y in loader:
        x = x.to(device, non_blocking=True)
        y = y.to(device, non_blocking=True)
        bs = x.size(0)

        logits = model(x)
        loss = criterion(logits, y)

        total_loss += loss.item() * bs
        total_correct += (logits.argmax(dim=-1) == y).sum().item()
        total_samples += bs

    return {
        "loss": total_loss / max(total_samples, 1),
        "acc": total_correct / max(total_samples, 1),
    }


def fit(model, train_loader, val_loader, optimizer, criterion, device, epochs=30, ckpt_dir="checkpoints"):
    ckpt_path = Path(ckpt_dir)
    ckpt_path.mkdir(parents=True, exist_ok=True)
    stopper = EarlyStopping(patience=5, min_delta=1e-4)
    history = []

    for epoch in range(1, epochs + 1):
        t0 = time.perf_counter()
        tr = train_one_epoch(model, train_loader, optimizer, criterion, device)
        va = evaluate(model, val_loader, criterion, device)
        dt = time.perf_counter() - t0

        is_best, should_stop = stopper.step(va["loss"])
        lr_now = optimizer.param_groups[0]["lr"]

        log_row = {"epoch": epoch, "lr": lr_now, "train_loss": tr["loss"], "val_loss": va["loss"], "val_acc": va["acc"]}
        history.append(log_row)
        print(
            f"Epoch {epoch:02d}/{epochs} ({dt:.1f}s) | lr={lr_now:.2e} | "
            f"train_loss={tr['loss']:.4f} acc={tr['acc']:.3f} | "
            f"val_loss={va['loss']:.4f} acc={va['acc']:.3f}" + (" [BEST]" if is_best else "")
        )

        # Всегда сохраняем last.pt для resume и best_weights.pt для продакшен-инференса:
        torch.save({
            "epoch": epoch,
            "model_state_dict": model.state_dict(),
            "optimizer_state_dict": optimizer.state_dict(),
            "best_val_loss": stopper.best_loss,
        }, ckpt_path / "last_checkpoint.pt")

        if is_best:
            torch.save(model.state_dict(), ckpt_path / "best_weights.pt")

        if should_stop:
            print(f"Early stopping на эпохе {epoch}: val_loss не улучшался {stopper.patience} эпох.")
            break

    return history`} />

      {/* ─── 8. СВОЙ DATASET ─── */}
      <SectionTitle id="prac-dataset">8. Свой Dataset: ленивая загрузка с диска и раздельные аугментации</SectionTitle>
      <P>
        Главная ошибка новичка при написании <code>Dataset</code> — прочитать все картинки, аудиофайлы или тяжёлые JSON-объекты прямо в <code>__init__</code>. На датасете в 50 ГБ скрипт упадёт по нехватке оперативной памяти ещё до первого батча (а при <code>num_workers=4</code> на старых пайплайнах память ещё и продублируется при copy-on-write!).
      </P>
      <P>
        <strong style={{ color: 'var(--text-primary)' }}>Правило ленивого Dataset:</strong> в <code>__init__</code> храним только легковесный индекс (список путей <code>Path</code> / смещений байтов в файле и метки классов, желательно в компактных массивах), а физическое чтение одного файла и случайные аугментации выполняем в <code>__getitem__(idx)</code>.
      </P>

      <Code code={`from pathlib import Path
from PIL import Image
import numpy as np
import torch
from torch.utils.data import Dataset

class LazyImageDataset(Dataset):
    """
    Ленивый датасет изображений с раздельным пайплайном трансформаций для train и val/test.
    samples: список кортежей (путь_к_файлу, int_метка)
    """
    def __init__(self, samples: list[tuple[str | Path, int]], is_train: bool = True, image_size: int = 224):
        # Храним пути строками/numpy-массивом (минимум copy-on-write накладных расходов при fork воркеров!)
        self.paths = [str(p) for p, _ in samples]
        self.labels = np.asarray([label for _, label in samples], dtype=np.int64)
        self.is_train = is_train
        self.image_size = image_size

        # Стандартные константы нормализации ImageNet в форме (C, 1, 1) для быстрого broadcasting:
        self.mean = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)
        self.std  = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)

    def __len__(self) -> int:
        return len(self.paths)

    def _augment_tensor(self, img: torch.Tensor) -> torch.Tensor:
        # img имеет форму (C, H, W) со значениями в [0.0, 1.0]
        # 1. Случайное горизонтальное отражение (p=0.5):
        if torch.rand(()) < 0.5:
            img = torch.flip(img, dims=[2])
        # 2. Случайное колебание яркости и контраста:
        brightness = 1.0 + (torch.rand(()) - 0.5) * 0.2
        img = (img * brightness).clamp(0.0, 1.0)
        # 3. Cutout / Random Erasing прямоугольника 32x32:
        if torch.rand(()) < 0.3:
            _, h, w = img.shape
            box = min(32, h // 4, w // 4)
            y0 = torch.randint(0, h - box + 1, ()).item()
            x0 = torch.randint(0, w - box + 1, ()).item()
            img[:, y0:y0 + box, x0:x0 + box] = 0.0
        return img

    def __getitem__(self, idx: int) -> tuple[torch.Tensor, torch.Tensor]:
        # Читаем ровно ОДИН файл с диска внутри процесса-воркера:
        with Image.open(self.paths[idx]) as pil_img:
            pil_img = pil_img.convert("RGB").resize((self.image_size, self.image_size), Image.BILINEAR)
            arr = np.asarray(pil_img, dtype=np.float32) / 255.0  # (H, W, 3)

        # Переводим из HWC в CHW (формат свёрток PyTorch) и делаем копию в Tensor:
        x = torch.from_numpy(arr).permute(2, 0, 1).contiguous()

        # Случайные аугментации применяем ТОЛЬКО на обучении! На валидации — строго детерминированно:
        if self.is_train:
            x = self._augment_tensor(x)

        x = (x - self.mean) / self.std
        y = torch.tensor(self.labels[idx], dtype=torch.long)
        return x, y`} />

      {/* ─── 9. СВОЙ COLLATE_FN ─── */}
      <SectionTitle id="prac-collate">9. Свой collate_fn: паддинг последовательностей разной длины и маски</SectionTitle>
      <P>
        В задачах NLP, аудио и временных рядов один пример имеет длину 7 токенов, а соседний — 43 токена. Стандартный сборщик батча <code>default_collate</code> просто вызывает <code>torch.stack(...)</code> и мгновенно падает, потому что тензоры разной длины нельзя сложить в прямоугольную матрицу.
      </P>
      <P>
        Решение — написать собственный <code>collate_fn(batch)</code>, который дополняет (паддит) все последовательности батча <strong style={{ color: 'var(--text-primary)' }}>только до максимальной длины внутри этого конкретного батча (Dynamic Padding)</strong>, строит булеву маску реальных токенов <code>attention_mask</code>, а для посимвольных/потокенных таргетов заполняет хвост значением <code>-100</code> (стандартный <code>ignore_index</code> в <code>CrossEntropyLoss</code>!).
      </P>

      <Code code={`import torch
from torch.nn.utils.rnn import pad_sequence
from torch.utils.data import DataLoader

class SequencePadCollator:
    """
    Собирает список словарей {"input_ids": LongTensor(L_i,), "labels": LongTensor(L_i,)}
    в прямоугольный батч (B, L_max) с маской внимания.
    """
    def __init__(self, pad_token_id: int = 0, label_pad_id: int = -100):
        self.pad_token_id = pad_token_id
        self.label_pad_id = label_pad_id

    def __call__(self, batch: list[dict]) -> dict[str, torch.Tensor]:
        seqs = [item["input_ids"] for item in batch]
        lengths = torch.tensor([len(s) for s in seqs], dtype=torch.long)

        # pad_sequence выравнивает список 1D-тензоров по самому длинному в ЭТОМ батче:
        padded_ids = pad_sequence(seqs, batch_first=True, padding_value=self.pad_token_id)  # (B, L_max)

        # Маска внимания: True там, где настоящий токен, False там, где паддинг
        max_len = padded_ids.size(1)
        attention_mask = torch.arange(max_len).unsqueeze(0) < lengths.unsqueeze(1)          # (B, L_max) bool

        result = {
            "input_ids": padded_ids,
            "attention_mask": attention_mask,
            "lengths": lengths,
        }

        if "labels" in batch[0]:
            labels = [item["labels"] for item in batch]
            # Если метка одна на всю строку (классификация текста) -> просто stack;
            # если метка на каждый токен (NER / Language Modeling) -> паддим через -100!
            if labels[0].ndim == 0:
                result["labels"] = torch.stack(labels)
            else:
                result["labels"] = pad_sequence(labels, batch_first=True, padding_value=self.label_pad_id)

        return result

# Проверка работы коллатора:
raw_samples = [
    {"input_ids": torch.tensor([101, 42, 88, 102]),     "labels": torch.tensor([0, 1, 2, 0])},
    {"input_ids": torch.tensor([101, 15, 102]),         "labels": torch.tensor([0, 1, 0])},
]
collator = SequencePadCollator(pad_token_id=0, label_pad_id=-100)
batch = collator(raw_samples)
# batch["input_ids"]      -> [[101, 42, 88, 102], [101, 15, 102,    0]]
# batch["attention_mask"] -> [[True, True, True, True], [True, True, True, False]]
# batch["labels"]         -> [[  0,  1,  2,   0], [  0,  1,   0, -100]]
# Передаём в DataLoader(dataset, batch_size=32, collate_fn=collator)`} />

      {/* ─── 10. СВОИ NN.MODULE: MLP, CNN, TRANSFORMER BLOCK ─── */}
      <SectionTitle id="prac-arch">10. Свои nn.Module: MLP, CNN и простой Transformer Block</SectionTitle>
      <P>
        Три фундаментальные архитектуры покрывают 95% задач табличного ML, компьютерного зрения и последовательностей. Обрати внимание на детали современного продакшена:
      </P>
      <Ul items={[
        'В CNN перед BatchNorm2d всегда ставят bias=False в Conv2d — сдвиг константой в свёртке всё равно тут же вычтется центрированием внутри BatchNorm, поэтому лишний вектор bias — мёртвый груз.',
        'В CNN вместо жёстко привязанного к размеру картинки Flatten(512 * 7 * 7) перед классификатором ставят nn.AdaptiveAvgPool2d((1, 1)) — сеть начинает принимать изображения любого разрешения!',
        'В современном Transformer (GPT-2/3, LLaMA, ViT) используют Pre-LN схему: LayerNorm ставится ПЕРЕД Attention и FFN на ответвлении, а главная магистраль x + ... остаётся совершенно чистой для беспрепятственного прохождения градиентов.',
      ]} />

      <Code code={`import torch
import torch.nn as nn

# 1. Табличный / векторный MLP с LayerNorm, GELU и Dropout
class TabularMLP(nn.Module):
    def __init__(self, in_features: int, hidden_dims: list[int], num_classes: int, dropout: float = 0.2):
        super().__init__()
        layers = []
        prev_dim = in_features
        for h_dim in hidden_dims:
            layers.extend([
                nn.Linear(prev_dim, h_dim),
                nn.LayerNorm(h_dim),
                nn.GELU(),
                nn.Dropout(dropout),
            ])
            prev_dim = h_dim
        self.backbone = nn.Sequential(*layers)
        self.head = nn.Linear(prev_dim, num_classes)  # выдаёт СЫРЫЕ логиты без Softmax!

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.head(self.backbone(x))


# 2. Компактная свёрточная сеть (CNN) для изображений (B, C, H, W)
class SimpleConvNet(nn.Module):
    def __init__(self, in_channels: int = 3, num_classes: int = 10):
        super().__init__()
        def conv_bn_relu(c_in, c_out, stride=1):
            return nn.Sequential(
                nn.Conv2d(c_in, c_out, kernel_size=3, stride=stride, padding=1, bias=False),
                nn.BatchNorm2d(c_out),
                nn.ReLU(inplace=False),
            )

        self.features = nn.Sequential(
            conv_bn_relu(in_channels, 32, stride=1),
            conv_bn_relu(32, 64, stride=2),           # H/2, W/2
            conv_bn_relu(64, 128, stride=2),          # H/4, W/4
            conv_bn_relu(128, 256, stride=2),         # H/8, W/8
            nn.AdaptiveAvgPool2d((1, 1)),             # (B, 256, 1, 1) при ЛЮБЫХ H, W!
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),                             # (B, 256)
            nn.Dropout(0.2),
            nn.Linear(256, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.classifier(self.features(x))


# 3. Современный Pre-LN Transformer Block (использует наш MultiHeadAttention из главы 11 ниже)
class PreLNTransformerBlock(nn.Module):
    def __init__(self, d_model: int, num_heads: int, mlp_ratio: int = 4, dropout: float = 0.1):
        super().__init__()
        self.norm1 = nn.LayerNorm(d_model)
        # Здесь можно подставить наш самописный MultiHeadSelfAttention из следующей главы!
        self.attn = nn.MultiheadAttention(d_model, num_heads, dropout=dropout, batch_first=True)
        self.drop1 = nn.Dropout(dropout)

        self.norm2 = nn.LayerNorm(d_model)
        self.ffn = nn.Sequential(
            nn.Linear(d_model, d_model * mlp_ratio),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(d_model * mlp_ratio, d_model),
            nn.Dropout(dropout),
        )

    def forward(self, x: torch.Tensor, key_padding_mask: torch.Tensor | None = None) -> torch.Tensor:
        # Ветка 1: Pre-Norm -> Self-Attention -> Residual
        h = self.norm1(x)
        attn_out, _ = self.attn(h, h, h, key_padding_mask=key_padding_mask, need_weights=False)
        x = x + self.drop1(attn_out)

        # Ветка 2: Pre-Norm -> Feed-Forward Network -> Residual
        x = x + self.ffn(self.norm2(x))
        return x`} />

      {/* ─── 11. ATTENTION РУКАМИ ─── */}
      <SectionTitle id="prac-attn">11. Реализация Scaled Dot-Product и Multi-Head Attention руками (без nn.MultiheadAttention)</SectionTitle>
      <P>
        На собеседованиях на позиции ML / DL / NLP Engineer просьба <strong style={{ color: 'var(--text-primary)' }}>«напиши Multi-Head Self-Attention с нуля на чистых тензорных операциях PyTorch»</strong> встречается чаще любой другой задачи на кодинг.
      </P>
      <P>
        Вспомним формулу механизма внимания для запросов <code>Q</code>, ключей <code>K</code> и значений <code>V</code> размерности головы <code>d_k</code>:
        {' '}<code>Attention(Q, K, V) = softmax((Q @ K^T) / √d_k + M) @ V</code>.
      </P>
      <Note>
        <strong>Классический вопрос интервьюера прямо во время написания кода: «А зачем мы делим на √d_k?»</strong> Если компоненты <code>q_i</code> и <code>k_i</code> независимы со средним <code>0</code> и дисперсией <code>1</code>, то их скалярное произведение <code>Σ q_i · k_i</code> имеет среднее <code>0</code> и <strong>дисперсию <code>d_k</code></strong> (стандартное отклонение <code>√d_k</code>). При <code>d_k = 64</code> или <code>128</code> разброс логитов становится огромным, <code>softmax</code> вырождается в почти one-hot вектор <code>[0, …, 1, …, 0]</code>, а его производная <code>p_i · (1 − p_i) → 0</code> — градиенты затухают! Деление на <code>√d_k</code> возвращает дисперсию к <code>1</code>.
      </Note>

      <Code code={`import math
import torch
import torch.nn as nn
import torch.nn.functional as F

def scaled_dot_product_attention(
    q: torch.Tensor,                      # (B, H, T_q, d_k)
    k: torch.Tensor,                      # (B, H, T_k, d_k)
    v: torch.Tensor,                      # (B, H, T_k, d_v)
    mask: torch.Tensor | None = None,     # bool тензор, broadcastable к (B, H, T_q, T_k): True = разрешено смотреть!
    dropout_p: float = 0.0,
    training: bool = True,
) -> tuple[torch.Tensor, torch.Tensor]:
    d_k = q.size(-1)

    # 1. Матрица скоров близости всех запросов ко всем ключам: (B, H, T_q, d_k) @ (B, H, d_k, T_k) -> (B, H, T_q, T_k)
    scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(d_k)

    # 2. Накладываем маску ДО softmax: запрещённые позиции заполняем -inf, чтобы exp(-inf) == 0!
    # Для совместимости с FP16 безопаснее использовать torch.finfo(scores.dtype).min или float("-inf"):
    if mask is not None:
        scores = scores.masked_fill(~mask, float("-inf"))

    # 3. Нормируем веса по оси ключей (последняя ось dim=-1): сумма весов для каждого запроса равна 1
    attn_weights = F.softmax(scores, dim=-1)

    if dropout_p > 0.0 and training:
        attn_weights = F.dropout(attn_weights, p=dropout_p, training=training)

    # 4. Взвешенная сумма векторов значений V: (B, H, T_q, T_k) @ (B, H, T_k, d_v) -> (B, H, T_q, d_v)
    context = torch.matmul(attn_weights, v)
    return context, attn_weights


class ManualMultiHeadSelfAttention(nn.Module):
    def __init__(self, d_model: int, num_heads: int, dropout: float = 0.1, causal: bool = False, max_seq_len: int = 2048):
        super().__init__()
        assert d_model % num_heads == 0, "d_model должен нацело делиться на num_heads!"
        self.d_model = d_model
        self.num_heads = num_heads
        self.head_dim = d_model // num_heads
        self.dropout_p = dropout
        self.causal = causal

        # Единая линейная проекция сразу в Q, K, V работает быстрее трёх отдельных GEMM на GPU!
        self.qkv_proj = nn.Linear(d_model, 3 * d_model, bias=False)
        self.out_proj = nn.Linear(d_model, d_model, bias=False)
        self.resid_drop = nn.Dropout(dropout)

        if causal:
            # Нижнетреугольная маска для авторегрессии (GPT): токен t видит только 0..t
            tril = torch.tril(torch.ones(max_seq_len, max_seq_len, dtype=torch.bool))
            self.register_buffer("causal_mask", tril.view(1, 1, max_seq_len, max_seq_len), persistent=False)

    def forward(self, x: torch.Tensor, padding_mask: torch.Tensor | None = None) -> torch.Tensor:
        """
        x: (B, T, d_model)
        padding_mask: опциональный bool-тензор (B, T), где True = реальный токен, False = PAD
        """
        B, T, C = x.shape

        # 1. Вычисляем Q, K, V одним умножением и режем на 3 тензора (B, T, C):
        qkv = self.qkv_proj(x)
        q, k, v = qkv.chunk(3, dim=-1)

        # 2. Разбиваем C -> (num_heads, head_dim) и выносим ось голов на место dim=1: (B, H, T, head_dim)
        q = q.view(B, T, self.num_heads, self.head_dim).transpose(1, 2)
        k = k.view(B, T, self.num_heads, self.head_dim).transpose(1, 2)
        v = v.view(B, T, self.num_heads, self.head_dim).transpose(1, 2)

        # 3. Собираем комбинированную маску (causal + padding_mask ключей):
        mask = None
        if self.causal:
            mask = self.causal_mask[:, :, :T, :T]                     # (1, 1, T, T)
        if padding_mask is not None:
            key_mask = padding_mask[:, None, None, :]                 # (B, 1, 1, T)
            mask = key_mask if mask is None else (mask & key_mask)

        # 4. Считаем внимание параллельно по всем головам и примерам батча:
        out, _ = scaled_dot_product_attention(
            q, k, v, mask=mask, dropout_p=self.dropout_p, training=self.training
        )                                                             # (B, H, T, head_dim)

        # 5. ВАЖНО: после transpose(1, 2) тензор non-contiguous! Нужен .contiguous() перед .view(B, T, C)!
        out = out.transpose(1, 2).contiguous().view(B, T, C)

        # 6. Финальное перемешивание информации между головами:
        return self.resid_drop(self.out_proj(out))`} />

      {/* ─── 12. LAYERNORM, BATCHNORM, DROPOUT, RESIDUAL С НУЛЯ ─── */}
      <SectionTitle id="prac-layers">12. Реализация с нуля: LayerNorm, BatchNorm, Dropout и Residual-блок</SectionTitle>
      <P>
        Написать эти 4 кирпича своими руками — лучший способ раз и навсегда перестать путать оси редукции в <code>BatchNorm</code> и <code>LayerNorm</code>, понять механику <code>register_buffer</code> и увидеть, почему инвертированный <code>Dropout</code> делит активации на <code>1 − p</code> именно во время обучения.
      </P>

      <CT
        headers={['Свойство', 'BatchNorm1d (по батчу)', 'LayerNorm (по признакам одного объекта)']}
        rows={[
          ['По какой оси считает mean и var для (B, D)', 'dim=0 (усредняет B разных объектов в каждом канале D)', 'dim=-1 (усредняет D признаков внутри каждого объекта отдельно)'],
          ['Зависит ли от размера батча B?', 'Сильно! При B=1 падает, при B=2..4 сильно шумит', 'Вообще не зависит! Одинаково работает даже при B=1'],
          ['Нужны ли running_mean и разные режимы train/eval?', 'Да (register_buffer для скользящих статистик)', 'Нет! Формула в train() и eval() абсолютно идентична'],
        ]}
      />

      <Code code={`import torch
import torch.nn as nn

# 1. LayerNorm с нуля: нормирует каждый вектор признаков вдоль последней оси dim=-1
class ManualLayerNorm(nn.Module):
    def __init__(self, normalized_dim: int, eps: float = 1e-5):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(normalized_dim))   # обучаемая gamma
        self.bias   = nn.Parameter(torch.zeros(normalized_dim))  # обучаемая beta

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # unbiased=False -> деление на D (смещённая оценка дисперсии, как в torch.nn.LayerNorm!)
        mean = x.mean(dim=-1, keepdim=True)
        var  = x.var(dim=-1, unbiased=False, keepdim=True)
        x_hat = (x - mean) / torch.sqrt(var + self.eps)
        return self.weight * x_hat + self.bias


# 2. BatchNorm1d с нуля для входов (B, C): разное поведение в train() и eval()!
class ManualBatchNorm1d(nn.Module):
    def __init__(self, num_features: int, eps: float = 1e-5, momentum: float = 0.1):
        super().__init__()
        self.eps = eps
        self.momentum = momentum

        # Обучаемые градиентом параметры масштаба и сдвига:
        self.weight = nn.Parameter(torch.ones(num_features))
        self.bias   = nn.Parameter(torch.zeros(num_features))

        # НЕ обучаемые градиентом статистики для инференса -> строго через register_buffer!
        self.register_buffer("running_mean", torch.zeros(num_features))
        self.register_buffer("running_var",  torch.ones(num_features))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        if self.training:
            if x.size(0) < 2:
                raise ValueError("BatchNorm в режиме train() требует размер батча >= 2!")
            batch_mean = x.mean(dim=0)
            batch_var_biased = x.var(dim=0, unbiased=False)      # для нормировки текущего батча
            batch_var_unbiased = x.var(dim=0, unbiased=True)     # для несмещённого обновления running_var

            # Обновляем скользящие буферы БЕЗ записи в вычислительный граф Autograd!
            with torch.no_grad():
                self.running_mean.mul_(1 - self.momentum).add_(self.momentum * batch_mean)
                self.running_var.mul_(1 - self.momentum).add_(self.momentum * batch_var_unbiased)

            mean, var = batch_mean, batch_var_biased
        else:
            # В режиме model.eval() берём накопленные статистики: даже батч из 1 элемента работает стабильно!
            mean, var = self.running_mean, self.running_var

        x_hat = (x - mean) / torch.sqrt(var + self.eps)
        return self.weight * x_hat + self.bias


# 3. Inverted Dropout с нуля
class ManualDropout(nn.Module):
    def __init__(self, p: float = 0.5):
        super().__init__()
        assert 0.0 <= p < 1.0
        self.p = p

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # В eval() или при p == 0 ничего не делаем — матожидание выхода уже совпадает с train!
        if not self.training or self.p == 0.0:
            return x
        keep_prob = 1.0 - self.p
        # Булева маска выживших нейронов с вероятностью (1 - p), делённая на (1 - p),
        # чтобы E[out] = (1 - p) * (x / (1 - p)) + p * 0 = x!
        mask = (torch.rand_like(x) < keep_prob).to(x.dtype)
        return x * mask / keep_prob


# 4. Residual-блок (ResNet BasicBlock) с проекционным shortcut при смене числа каналов или stride
class ResidualConvBlock(nn.Module):
    def __init__(self, in_ch: int, out_ch: int, stride: int = 1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_ch, out_ch, kernel_size=3, stride=stride, padding=1, bias=False)
        self.bn1   = nn.BatchNorm2d(out_ch)
        self.act   = nn.ReLU(inplace=False)
        self.conv2 = nn.Conv2d(out_ch, out_ch, kernel_size=3, stride=1, padding=1, bias=False)
        self.bn2   = nn.BatchNorm2d(out_ch)

        # Если пространственный размер или число каналов изменились, x нельзя просто сложить с F(x):
        # подгоняем ветку shortcut свёрткой 1x1 с тем же stride!
        if stride != 1 or in_ch != out_ch:
            self.shortcut = nn.Sequential(
                nn.Conv2d(in_ch, out_ch, kernel_size=1, stride=stride, bias=False),
                nn.BatchNorm2d(out_ch),
            )
        else:
            self.shortcut = nn.Identity()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        identity = self.shortcut(x)
        out = self.act(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        return self.act(out + identity)`} />

      {/* ─── 13. STATE_DICT И RESUME TRAINING ─── */}
      <SectionTitle id="prac-ckpt">13. Сохранение и загрузка: только веса vs полный Resume Training</SectionTitle>
      <P>
        В PyTorch есть два принципиально разных артефакта сохранения, которые нельзя путать:
      </P>
      <Ul items={[
        '1. Артефакт для инференса / деплоя (только веса): сохраняем исключительно model.state_dict(). Файл весит в 3 раза меньше (нет буферов первых и вторых моментов Adam для каждого параметра!) и не содержит состояния обучения.',
        '2. Полный тренировочный чекпоинт (Resume Training): словарь с весами модели, optimizer.state_dict(), scheduler.state_dict(), scaler.state_dict() (если включён AMP), номером эпохи и лучшей метрикой.',
      ]} />
      <Warn>
        Никогда не используй <code>torch.save(model, "model.pt")</code> (сериализация всего Python-объекта через <code>pickle</code>)! Такой файл жёстко привязывает загрузку к точным путям директорий и именам файлов твоего проекта: переименуешь папку — и чекпоинт больше не откроется. Сохраняй <strong>только словари состояний <code>state_dict()</code></strong>.
      </Warn>

      <Code code={`import torch

# ─── А. СЦЕНАРИЙ 1: Сохранение и безопасная загрузка ТОЛЬКО весов (для продакшена / инференса) ───
def save_inference_weights(model: torch.nn.Module, path: str):
    # Если модель обёрнута в DDP / torch.compile, достаём чистый внутренний модуль:
    raw_model = model.module if hasattr(model, "module") else model
    torch.save(raw_model.state_dict(), path)

def load_inference_weights(model: torch.nn.Module, path: str, device: torch.device):
    # map_location гарантирует загрузку чекпоинта с GPU даже на сервер без видеокарты (CPU)!
    # weights_only=True запрещает выполнение произвольного кода внутри pickle (безопасность в PyTorch 2.x)
    state_dict = torch.load(path, map_location=device, weights_only=True)
    model.load_state_dict(state_dict, strict=True)
    model.to(device)
    model.eval()
    return model


# ─── Б. СЦЕНАРИЙ 2: Полный чекпоинт для продолжения прерванного обучения (Resume Training) ───
def save_training_checkpoint(path: str, epoch: int, model, optimizer, scheduler, scaler, best_metric: float):
    raw_model = model.module if hasattr(model, "module") else model
    payload = {
        "epoch": epoch,
        "best_metric": best_metric,
        "model": raw_model.state_dict(),
        "optimizer": optimizer.state_dict(),
        "scheduler": scheduler.state_dict() if scheduler is not None else None,
        "scaler": scaler.state_dict() if scaler is not None else None,
    }
    torch.save(payload, path)

def resume_training(path: str, model, optimizer, scheduler=None, scaler=None, device="cuda"):
    # ВАЖНО: сначала переносим модель на целевой device, создаём optimizer на её параметрах,
    # и ТОЛЬКО ПОТОМ загружаем state_dict оптимизатора (чтобы буферы моментов m_t, v_t оказались на GPU)!
    model.to(device)
    ckpt = torch.load(path, map_location=device, weights_only=False)

    raw_model = model.module if hasattr(model, "module") else model
    raw_model.load_state_dict(ckpt["model"])
    optimizer.load_state_dict(ckpt["optimizer"])

    if scheduler is not None and ckpt.get("scheduler") is not None:
        scheduler.load_state_dict(ckpt["scheduler"])
    if scaler is not None and ckpt.get("scaler") is not None:
        scaler.load_state_dict(ckpt["scaler"])

    start_epoch = ckpt["epoch"] + 1
    return start_epoch, ckpt["best_metric"]`} />

      {/* ─── 14. GPU/CPU И MIXED PRECISION ─── */}
      <SectionTitle id="prac-amp">14. Перенос на GPU/CPU и Mixed Precision (torch.amp)</SectionTitle>
      <P>
        Современные Tensor Cores в GPU NVIDIA считают матричные умножения и свёртки в 16-битных форматах (<code>float16</code> / <code>bfloat16</code>) в <strong style={{ color: 'var(--text-primary)' }}>2–4 раза быстрее</strong> и тратят <strong style={{ color: 'var(--text-primary)' }}>почти вдвое меньше VRAM</strong> на хранение активаций. Но перевести всю модель целиком через <code>model.half()</code> опасно: суммы в <code>LayerNorm</code>, экспоненты в <code>Softmax</code>/лоссах и мелкие прибавки <code>w ← w − η·g</code> в малых весах потеряют точность.
      </P>
      <P>
        Поэтому используют <strong style={{ color: 'var(--text-primary)' }}>Automatic Mixed Precision (<code>torch.amp</code>)</strong>: мастер-копия весов остаётся в точном <code>float32</code>, контекст <code>torch.amp.autocast</code> автоматически запускает тяжёлые матричные операции (<code>Linear</code>, <code>Conv</code>, <code>matmul</code>) в 16 битах, а чувствительные редукции и лоссы — в 32 битах!
      </P>

      <Code code={`import torch

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
use_cuda = device.type == "cuda"

# На современных GPU (RTX 30xx/40xx, A100, H100) поддерживается bfloat16 — у него экспонента 8 бит, как у FP32,
# поэтому он НЕ переполняется и НЕ требует GradScaler! На T4 / V100 используем float16 + GradScaler:
use_bf16 = use_cuda and torch.cuda.is_bf16_supported()
amp_dtype = torch.bfloat16 if use_bf16 else torch.float16

# GradScaler нужен ТОЛЬКО для float16 на CUDA (при enabled=False все его вызовы превращаются в прозрачный no-op):
scaler = torch.amp.GradScaler("cuda", enabled=(use_cuda and not use_bf16))

model = model.to(device)
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4)

for x, y in train_loader:
    x = x.to(device, non_blocking=True)
    y = y.to(device, non_blocking=True)

    optimizer.zero_grad(set_to_none=True)

    # 1. Прямой проход и расчёт лосса — ВНУТРИ autocast:
    with torch.amp.autocast(device_type=device.type, dtype=amp_dtype, enabled=use_cuda):
        logits = model(x)
        loss = criterion(logits, y)

    # 2. backward() вызываем СНАРУЖИ autocast на масштабированном лоссе (защита от underflow малых градиентов FP16):
    scaler.scale(loss).backward()

    # 3. КРИТИЧНО: перед clip_grad_norm_ обязательно снимаем масштаб через unscale_!
    # Иначе ты обрежешь умноженные на 65536 градиенты по порогу 1.0!
    scaler.unscale_(optimizer)
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)

    # 4. scaler.step проверит, нет ли в градиентах inf/NaN: если есть — безопасно пропустит шаг и уменьшит scale!
    scaler.step(optimizer)
    scaler.update()`} />

      {/* ─── 15. GRADIENT ACCUMULATION ─── */}
      <SectionTitle id="prac-accum">15. Gradient Accumulation — обучение с огромным батчем на скромной GPU</SectionTitle>
      <P>
        Допустим, для стабильного обучения Трансформера нужен эффективный батч <code>256</code> примеров, но в твою видеокарту помещается максимум микробатч <code>32</code>. Так как градиент среднего лосса по большому батчу равен среднему градиентов по <code>K = 256 / 32 = 8</code> микробатчам, мы можем <strong style={{ color: 'var(--text-primary)' }}>8 раз подряд вызывать <code>.backward()</code> без вызова <code>zero_grad()</code></strong> (ведь PyTorch по умолчанию складывает градиенты в <code>.grad</code>!), и только на 8-м шаге делать <code>optimizer.step()</code>.
      </P>
      <Warn>
        Две детали, которые забывают на собеседованиях: <strong>1)</strong> если функция потерь усредняет ошибку по микробатчу (<code>reduction="mean"</code>), перед <code>.backward()</code> лосс <strong>обязательно нужно поделить на <code>accum_steps</code></strong>, иначе сумма 8 средних будет в 8 раз больше истинного среднего (эквивалентно случайному увеличению <code>lr</code> в 8 раз!); <strong>2)</strong> если число батчей в эпохе не делится на <code>accum_steps</code>, не забудь сделать финальный шаг оптимизатора на последнем батче эпохи!
      </Warn>

      <Code code={`accum_steps = 8  # микробатч 32 * 8 шагов = эффективный батч 256
model.train()
optimizer.zero_grad(set_to_none=True)

num_batches = len(train_loader)

for step, (x, y) in enumerate(train_loader):
    x = x.to(device, non_blocking=True)
    y = y.to(device, non_blocking=True)

    # Если последний хвост эпохи меньше accum_steps (например, осталось 3 батча), делим на реальный размер окна:
    is_last_batch = (step + 1) == num_batches
    window_start = (step // accum_steps) * accum_steps
    current_accum = min(accum_steps, num_batches - window_start)

    with torch.amp.autocast(device_type="cuda", dtype=amp_dtype, enabled=use_cuda):
        logits = model(x)
        raw_loss = criterion(logits, y)
        loss = raw_loss / current_accum              # НОРМИРУЕМ лосс на число шагов накопления!

    scaler.scale(loss).backward()                    # градиенты суммируются в p.grad

    if (step + 1) % accum_steps == 0 or is_last_batch:
        scaler.unscale_(optimizer)
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        scaler.step(optimizer)
        scaler.update()
        optimizer.zero_grad(set_to_none=True)        # обнуляем ТОЛЬКО после реального шага весов!
        if scheduler is not None:
            scheduler.step()                         # scheduler тоже шагает по реальным обновлениям весов!`} />

      {/* ─── 16. DISTRIBUTEDDATAPARALLEL (DDP) ─── */}
      <SectionTitle id="prac-ddp">16. DistributedDataParallel (DDP): как устроено обучение на нескольких GPU</SectionTitle>
      <P>
        Старый класс <code>nn.DataParallel</code> запускал один Python-процесс на все видеокарты, упирался в GIL, на каждом шаге копировал модель с <code>cuda:0</code> и собирал все выходы обратно на <code>cuda:0</code> (из-за чего первая карта падала по OOM). В современной индустрии используется <strong style={{ color: 'var(--text-primary)' }}>только <code>DistributedDataParallel</code> (DDP)</strong> (или <code>FSDP</code>, когда сама модель не влезает в одну карту).
      </P>
      <SubTitle id="ddp-how">Как работает DDP по шагам</SubTitle>
      <Ul items={[
        'Утилита torchrun --nproc_per_node=4 train.py поднимает 4 полностью независимых Python-процесса (rank = 0, 1, 2, 3) — по одному процессу на каждую GPU, никакого общего GIL!',
        'При конструировании DDP(model) веса с rank=0 транслируются (broadcast) на все остальные карты, чтобы старт был бит-в-бит идентичным.',
        'DistributedSampler делит датасет на 4 непересекающиеся части: каждая карта на шаге t считает прямой и обратный проход на своём уникальном микробатче.',
        'Магия скорости DDP: он НЕ ждёт окончания всего backward()! Как только градиенты очередного слоя (корзины/bucket ~25 МБ) посчитаны, DDP прямо поверх счёта предыдущих слоёв запускает асинхронный кольцевой AllReduce по высокоскоростной шине NVLink/PCIe через библиотеку NCCL.',
        'К концу backward() у ВСЕХ четырёх процессов лежат абсолютно одинаковые усреднённые градиенты -> каждый процесс локально вызывает optimizer.step(), и веса на всех картах остаются строго синхронными!',
      ]} />

      <Code code={`# Запуск из терминала на сервере с 4 GPU:
# torchrun --standalone --nproc_per_node=4 train_ddp.py

import os
import torch
import torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel as DDP
from torch.utils.data import DataLoader, DistributedSampler

def main():
    # 1. Инициализируем группу процессов через высокоскоростной GPU-бэкенд NCCL
    dist.init_process_group(backend="nccl")
    rank = dist.get_rank()                        # глобальный номер процесса: 0..WORLD_SIZE-1
    local_rank = int(os.environ["LOCAL_RANK"])    # номер GPU на текущей машине: 0..3
    torch.cuda.set_device(local_rank)
    device = torch.device(f"cuda:{local_rank}")

    try:
        # 2. Создаём модель на СВОЕЙ карте и оборачиваем в DDP
        model = MyModel().to(device)
        # Если в модели есть BatchNorm и батч на одной карте маленький — синхронизируем статистики между GPU:
        model = torch.nn.SyncBatchNorm.convert_sync_batchnorm(model)
        ddp_model = DDP(model, device_ids=[local_rank])

        # 3. DistributedSampler раздаёт каждому процессу свою 1/N долю индексов датасета
        sampler = DistributedSampler(train_dataset, shuffle=True, drop_last=True)
        loader = DataLoader(train_dataset, batch_size=32, sampler=sampler, num_workers=4, pin_memory=True)

        optimizer = torch.optim.AdamW(ddp_model.parameters(), lr=3e-4)

        for epoch in range(1, 21):
            # КРИТИЧНО: без set_epoch(epoch) порядок перемешивания будет ОДИНАКОВЫМ на каждой эпохе!
            sampler.set_epoch(epoch)
            ddp_model.train()

            for x, y in loader:
                x = x.to(device, non_blocking=True)
                y = y.to(device, non_blocking=True)
                optimizer.zero_grad(set_to_none=True)
                loss = criterion(ddp_model(x), y)
                loss.backward()                   # <-- здесь DDP автоматически делает AllReduce градиентов!
                optimizer.step()

            # 4. Логируем в консоль и пишем чекпоинт на диск ТОЛЬКО с главного процесса (rank == 0),
            # чтобы 4 процесса одновременно не перезатирали один и тот же файл!
            if rank == 0:
                # Достаём чистые веса через ddp_model.module.state_dict() (без префикса "module."):
                torch.save(ddp_model.module.state_dict(), "weights.pt")
                print(f"Epoch {epoch} завершена")
    finally:
        dist.destroy_process_group()

if __name__ == "__main__":
    main()`} />
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   ЧАСТЬ III. ВОПРОСЫ С СОБЕСЕДОВАНИЙ, НА КОТОРЫХ СЫПЯТСЯ (ГЛАВЫ 17–18)
   ═══════════════════════════════════════════════════════════════════════════ */
function InterviewTrapsAndPracticeSection() {
  return (
    <>
      <PartBadge
        label="Часть III · Главы 17–18"
        title="11 классических вопросов и ловушек с собеседований по PyTorch"
        desc="На интервью редко спрашивают названия редких функций из документации — вместо этого дают кусок реального кода с тихим багом или спрашивают, почему скрипт упал с CUDA OOM на 40-м батче. Разбираем все 11 сценариев, на которых срезается большинство кандидатов."
      />

      <SectionTitle id="interview">17. Классические вопросы по PyTorch с собеседований, на которых сыпятся</SectionTitle>

      <InterviewTrap
        n={1}
        id="trap-train-eval"
        title="model.train() / model.eval() — забывают переключить (или вернуть обратно!)"
        symptom="На валидации метрика скачет от запуска к запуску и занижена, либо (ещё коварнее!) после первой же проверки посреди эпохи сеть внезапно перестаёт регуляризоваться и переобучается."
        why="Валидация без model.eval() оставляет включённым случайный Dropout и заставляет BatchNorm пересчитывать статистику по валидационным батчам, перезаписывая буферы running_mean / running_var (это ещё и утечка информации из валидации!). Обратная ошибка: запустить валидацию каждые 500 шагов ВНУТРИ тренировочной эпохи, вызвать внутри evaluate() метод model.eval() и забыть вернуть model.train() после выхода — всю оставшуюся эпоху сеть учится с выключенным Dropout и замороженными статистиками BN!"
        badCode={`for step, (x, y) in enumerate(train_loader):
    loss = criterion(model(x), y)
    loss.backward()
    optimizer.step()
    optimizer.zero_grad()

    if (step + 1) % 500 == 0:
        val_metrics = evaluate(model, val_loader)  # внутри вызвался model.eval()!
        # БАГ: со шага 501 модель продолжает учиться в режиме eval()!`}
        goodCode={`from contextlib import contextmanager

@contextmanager
def eval_mode(model: torch.nn.Module):
    """Безопасный контекст: гарантированно возвращает прежний режим train/eval даже при исключении."""
    was_training = model.training
    model.eval()
    try:
        with torch.no_grad():
            yield
    finally:
        model.train(was_training)

# Использование посреди эпохи:
if (step + 1) % 500 == 0:
    with eval_mode(model):
        logits = model(val_x)`}
      />

      <InterviewTrap
        n={2}
        id="trap-zero-grad"
        title="optimizer.zero_grad() — забывают обнулять, градиенты бесконечно копятся"
        symptom="Лосс на первых 2–3 батчах падает, а затем начинает дико раскачиваться, перелетает через минимум и улетает в бесконечность / NaN."
        why="Дизайн PyTorch намеренно ПРИБАВЛЯЕТ новые градиенты к уже лежащему тензору p.grad (p.grad += new_grad) — это нужно для RNN, мультитаск-голов и Gradient Accumulation. Если забыть optimizer.zero_grad(set_to_none=True), на 100-м батче ты шагаешь по сумме градиентов всех 100 прошлых батчей, посчитанных в давно устаревших точках пространства весов!"
        badCode={`for x, y in train_loader:
    loss = criterion(model(x), y)
    loss.backward()     # p.grad = p.grad_1 + p.grad_2 + ... + p.grad_k
    optimizer.step()    # гигантский неконтролируемый шаг`}
        goodCode={`for x, y in train_loader:
    optimizer.zero_grad(set_to_none=True)  # сбрасываем p.grad = None перед новым прямым/обратным проходом
    loss = criterion(model(x), y)
    loss.backward()
    optimizer.step()`}
      />

      <InterviewTrap
        n={3}
        id="trap-gpu-leak"
        title="Утечки памяти на GPU: хранение тензоров с requires_grad=True в списках"
        symptom="Потребление VRAM монотонно растёт с каждым батчем на 100–300 МБ, пока скрипт не падает с torch.cuda.OutOfMemoryError посреди первой же эпохи."
        why="Тензор предсказаний logits, вышедший из модели в режиме обучения, хранит ссылку logits.grad_fn на последний узел вычислительного графа, а тот по цепочке держит в живых ВСЕ промежуточные активации всех слоёв сети для этого батча (сотни мегабайт VRAM)! Пока Python-список all_preds держит ссылку на logits, сборщик мусора не имеет права освободить весь граф батча."
        badCode={`all_preds = []
for x, y in train_loader:
    logits = model(x)                  # requires_grad=True, привязан весь граф активаций батча!
    loss = criterion(logits, y)
    loss.backward()
    optimizer.step()
    optimizer.zero_grad()
    all_preds.append(logits)           # УТЕЧКА: граф НИКОГДА не удалится из VRAM!`}
        goodCode={`all_preds = []
for x, y in train_loader:
    optimizer.zero_grad(set_to_none=True)
    logits = model(x)
    loss = criterion(logits, y)
    loss.backward()
    optimizer.step()
    # Отрезаем от графа (.detach()) и сразу уводим с видеокарты в системную RAM (.cpu()):
    all_preds.append(logits.detach().cpu())`}
      />

      <InterviewTrap
        n={4}
        id="trap-loss-item"
        title="loss.item() vs loss — накопление гигантского супер-графа в сумме лоссов -> OOM"
        symptom="В коде нет никаких списков предсказаний, есть только безобидная строка total_loss += loss для красивого принта в конце эпохи — и всё равно случается CUDA OOM!"
        why="Когда ты пишешь total_loss += loss, где loss — это 0-мерный Tensor с grad_fn, оператор += создаёт в Autograd новый узел AddBackward0, соединяющий старый total_loss и граф текущего батча! К 200-му батчу переменная total_loss превращается в корень колоссального дерева, удерживающего в VRAM графы всех 200 батчей одновременно. Метод .item() извлекает обычное число Python float без всяких ссылок на граф и GPU."
        badCode={`total_loss = 0.0
for x, y in train_loader:
    loss = criterion(model(x), y)
    total_loss += loss          # БАГ: total_loss стал Tensor с grad_fn, склеивающим все батчи эпохи!`}
        goodCode={`# Способ 1 (простой): сразу забирать Python float через .item()
total_loss = 0.0
for x, y in train_loader:
    loss = criterion(model(x), y)
    total_loss += loss.item()

# Способ 2 (для экстремально быстрых циклов без синхронизации CPU-GPU на каждом шаге):
running_loss_gpu = torch.zeros((), device=device)
for x, y in train_loader:
    loss = criterion(model(x), y)
    running_loss_gpu += loss.detach()  # .detach() отрезает граф, но не тормозит CUDA-поток!
epoch_loss = (running_loss_gpu / len(train_loader)).item()  # одна синхронизация в конце эпохи`}
      />

      <InterviewTrap
        n={5}
        id="trap-workers-cuda"
        title="num_workers + CUDA — конфликт fork vs spawn и правильный pin_memory"
        symptom="При num_workers=0 всё работает, но стоит поставить num_workers=4 — DataLoader падает с RuntimeError: Cannot re-initialize CUDA in forked subprocess или намертво зависает."
        why="В Linux стандартный способ создания дочерних процессов-воркеров — системный вызов fork(), который клонирует адресное пространство родителя. Драйвер NVIDIA CUDA принципиально НЕ поддерживает работу в форкнутом процессе, если CUDA-контекст уже был инициализирован и затронут внутри воркера (например, ты сделал tensor.to('cuda') прямо внутри Dataset.__getitem__ или хранишь CUDA-тензор в поле self датасета!). Воркеры DataLoader должны работать СТРОГО с CPU-тензорами, а при pin_memory=True родительский поток сам переложит их в pinned RAM."
        badCode={`class BadDataset(Dataset):
    def __getitem__(self, idx):
        x = torch.load(self.files[idx])
        # КАТАСТРОФА при num_workers > 0 на Linux (fork): обращение к CUDA внутри воркера!
        return x.to("cuda")`}
        goodCode={`class GoodDataset(Dataset):
    def __getitem__(self, idx):
        # Воркер возвращает ТОЛЬКО CPU-тензоры:
        return torch.load(self.files[idx], map_location="cpu", weights_only=True)

loader = DataLoader(
    GoodDataset(),
    batch_size=64,
    num_workers=4,
    pin_memory=True,            # быстрый буфер page-locked RAM на стороне основного процесса
    persistent_workers=True,
)
# Перенос на GPU делаем уже в основном тренировочном цикле:
for x_cpu in loader:
    x_gpu = x_cpu.to(device, non_blocking=True)`}
      />

      <InterviewTrap
        n={6}
        id="trap-variable-len"
        title="DataLoader с переменными длинами — падение default_collate"
        symptom="На текстах разной длины, аудиодорожках или детекции объектов (где на одной картинке 2 бокса, а на другой 9 боксов) DataLoader падает на первом же батче: RuntimeError: stack expects each tensor to be equal size."
        why="Когда ты не передаёшь collate_fn, встроенный default_collate пытается соединить элементы списка [sample_0, ..., sample_{B-1}] вызовом torch.stack(..., dim=0), что математически требует совпадения всех размерностей. Для текстов/аудио нужен динамический паддинг через pad_sequence + маска, а для задач детекции объектов (Faster R-CNN / DETR) таргеты вообще оставляют списком словарей list[dict] без стекинга!"
        badCode={`# Dataset возвращает токены длины 12 и длины 29:
loader = DataLoader(nlp_dataset, batch_size=8)  # упадёт внутри default_collate на torch.stack!`}
        goodCode={`from torch.nn.utils.rnn import pad_sequence

def collate_variable_seqs(batch):
    xs, ys = zip(*batch)
    lengths = torch.tensor([len(x) for x in xs])
    xs_padded = pad_sequence(xs, batch_first=True, padding_value=0)
    mask = torch.arange(xs_padded.size(1))[None, :] < lengths[:, None]
    return xs_padded, mask, torch.tensor(ys, dtype=torch.long)

loader = DataLoader(nlp_dataset, batch_size=8, collate_fn=collate_variable_seqs)`}
      />

      <InterviewTrap
        n={7}
        id="trap-view-transpose"
        title="Неправильный .view() после .transpose() / .permute() -> нужен .contiguous()"
        symptom="В конце Multi-Head Attention при попытке склеить головы обратно из (B, H, T, d_k) в (B, T, H * d_k) код падает с RuntimeError: view size is not compatible with input tensor's size and stride."
        why=".transpose(1, 2) переставляет логические оси без копирования данных в памяти: соседние по новой оси элементы физически лежат в памяти с разрывами (non-contiguous stride). Метод .view() обещает вернуть представление за O(1) без аллокации памяти, что для разорванных страйдов математически невозможно. Вызов .contiguous() материализует плотный буфер в правильном порядке осей, после чего .view() срабатывает мгновенно."
        badCode={`# out имеет форму (B, H, T, head_dim)
merged = out.transpose(1, 2).view(B, T, H * head_dim)  # RuntimeError!`}
        goodCode={`# Явная идиома PyTorch (сразу видно, где именно происходит физическая переупаковка памяти):
merged = out.transpose(1, 2).contiguous().view(B, T, H * head_dim)
# Либо эквивалентно: merged = out.transpose(1, 2).reshape(B, T, H * head_dim)`}
      />

      <InterviewTrap
        n={8}
        id="trap-bn-small-batch"
        title="BatchNorm на маленьком батче и расхождение running stats в eval()"
        symptom="На обучении с batch_size=2 модель с BatchNorm показывает терпимый train_loss, а в model.eval() качество катастрофически проваливается (или при batch_size=1 обучение вообще падает с ValueError)."
        why="В режиме train() BatchNorm оценивает матожидание и дисперсию только по текущему мини-батчу и подмешивает их в running_mean / running_var. На батче размера 1 дисперсия равна нулю (PyTorch выбросит ошибку), а на батче размера 2–4 оценки дико шумят — в итоге реальные активации в train() и сглаженные running_stats в eval() живут в разных распределениях! Для малых батчей (сегментация/детекция в высоком разрешении, LLM) заменяй BatchNorm на LayerNorm или GroupNorm (не зависят от размера батча), либо включай SyncBatchNorm в DDP."
        badCode={`# Дообучение тяжёлой модели детекции с batch_size=1..2 и обычным BatchNorm2d:
train_loader = DataLoader(dataset, batch_size=1, drop_last=False)  # последний батч из 1 примера уронит BN!`}
        goodCode={`# 1. В DataLoader с BatchNorm всегда ставь drop_last=True на обучении:
train_loader = DataLoader(dataset, batch_size=16, shuffle=True, drop_last=True)

# 2. Если архитектуру выбираешь сам и батч вынужденно мал (<= 4) — используй GroupNorm или LayerNorm:
norm_layer = nn.GroupNorm(num_groups=8, num_channels=64)  # стабилен даже при batch_size == 1!`}
      />

      <InterviewTrap
        n={9}
        id="trap-resume-state"
        title="state_dict модели БЕЗ состояния оптимизатора — сломанный Resume Training"
        symptom="Обучение прервалось на 50-й эпохе. Ты загрузил сохранённый model.state_dict(), продолжил обучение — и на 51-й эпохе лосс резко подскочил вверх, испортив уже выученные веса."
        why="В Adam и AdamW для каждого из миллионов параметров хранятся два накопленных буфера: скользящее среднее градиента exp_avg (m_t) и скользящий квадрат exp_avg_sq (v_t), плюс число сделанных шагов step. Если создать свежий AdamW с нуля, буфер v_t инициализируется нулями — на первых шагах деление на sqrt(v_t) даст совершенно другой масштаб обновления, да ещё и сброшенный LR-scheduler вернёт высокий начальный learning rate вместо маленького затухшего!"
        badCode={`# Сохранили только веса модели:
torch.save(model.state_dict(), "ckpt.pt")
# При рестарте AdamW и CosineAnnealingLR создаются с чистого листа -> скачок лосса!`}
        goodCode={`# Для честного resume сохраняем и восстанавливаем ВСЮ четвёрку состояний:
torch.save({
    "epoch": epoch,
    "model": model.state_dict(),
    "optimizer": optimizer.state_dict(),
    "scheduler": scheduler.state_dict(),
    "scaler": scaler.state_dict(),
}, "resume_ckpt.pt")`}
      />

      <InterviewTrap
        n={10}
        id="trap-amp-overflow"
        title="Переполнение и Underflow в Mixed Precision (FP16) — ошибки с GradScaler и масками -1e9"
        symptom="При включении autocast(dtype=torch.float16) в лоссе или весах внезапно появляются NaN, либо обучение сходится заметно хуже, чем в FP32."
        why="У формата IEEE 754 float16 максимальное представимое число равно всего 65 504, а минимальное нормализованное — около 6e-5. Отсюда три классических краша: 1) в маске Attention написали scores.masked_fill(mask == 0, -1e9) — число -1e9 не влезает в FP16 и падает с RuntimeError: value cannot be converted to type at::Half without overflow; 2) забыли GradScaler для FP16 — малые градиенты (< 6e-8) превращаются в точный ноль (underflow); 3) вызвали clip_grad_norm_ ДО scaler.unscale_(optimizer), обрезав умноженные на 65536 градиенты!"
        badCode={`with torch.amp.autocast("cuda", dtype=torch.float16):
    scores = scores.masked_fill(~mask, -1e9)               # КРАШ: -1e9 переполняет float16 (максимум 65504)!
    loss = criterion(out, y)

scaler.scale(loss).backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)    # БАГ: градиенты ещё умножены на scale!
scaler.step(optimizer)
scaler.update()`}
        goodCode={`with torch.amp.autocast("cuda", dtype=torch.float16):
    # float("-inf") или torch.finfo(scores.dtype).min корректно работают в любом dtype (FP16, BF16, FP32)!
    scores = scores.masked_fill(~mask, float("-inf"))
    loss = criterion(out, y)

scaler.scale(loss).backward()
scaler.unscale_(optimizer)                                 # СНАЧАЛА возвращаем градиентам реальный масштаб!
torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)    # ТЕПЕРЬ клипаем честную норму
scaler.step(optimizer)
scaler.update()`}
      />

      <InterviewTrap
        n={11}
        id="trap-ddp-metrics"
        title="Синхронизация метрик в DDP — почему без all_reduce метрики врут"
        symptom="На кластере из 8 GPU градиенты синхронизируются автоматически, но val_accuracy или F1, напечатанные с rank == 0, заметно отличаются от честной оценки этой же модели на одной карте."
        why="DDP автоматически делает AllReduce ТОЛЬКО для градиентов параметров во время loss.backward()! На валидации DistributedSampler раздал каждой из 8 видеокарт лишь 1/8 валидационного датасета. Если rank 0 просто посчитает local_correct / local_total и напечатает результат, ты увидишь качество только на первой 1/8 выборки (а для нелинейных метрик вроде ROC-AUC / F1 усреднять числа между рангами вообще математически неверно — нужно агрегировать счётчики TP/FP/FN или собирать предсказания!)."
        badCode={`# На каждой из 8 GPU свой шард валидации:
val_acc = local_correct / local_total
if dist.get_rank() == 0:
    print(f"Val Acc: {val_acc:.4f}")  # ВРЁТ: это точность только на 1/8 данных (шарде rank 0)!`}
        goodCode={`import torch
import torch.distributed as dist

@torch.no_grad()
def evaluate_ddp(ddp_model, val_loader, device):
    ddp_model.eval()
    # Храним локальные суммы [сумма_лосса, число_верных, всего_примеров] прямо на GPU в float64:
    stats = torch.zeros(3, dtype=torch.float64, device=device)

    for x, y in val_loader:
        x = x.to(device, non_blocking=True)
        y = y.to(device, non_blocking=True)
        logits = ddp_model(x)
        loss = torch.nn.functional.cross_entropy(logits, y, reduction="sum")
        stats[0] += loss.item()
        stats[1] += (logits.argmax(dim=-1) == y).sum().item()
        stats[2] += y.numel()

    # Суммируем вектор счётчиков со ВСЕХ видеокарт кластера:
    dist.all_reduce(stats, op=dist.ReduceOp.SUM)

    global_loss = (stats[0] / stats[2]).item()
    global_acc  = (stats[1] / stats[2]).item()
    return global_loss, global_acc`}
      />

      {/* ─── 18. ЧЕК-ЛИСТ И ПРАКТИЧЕСКИЕ ЗАДАЧИ ─── */}
      <SectionTitle id="checklist">18. Инженерный чек-лист перед запуском обучения и задачи для практики</SectionTitle>
      <P>
        Пробегись по этому списку перед тем, как оставлять эксперимент обучаться на ночь или сдавать тестовое задание на ревью:
      </P>
      <Checklist items={[
        'Последний слой классификатора возвращает СЫРЫЕ логиты без Softmax / Sigmoid, а лоссом выступает nn.CrossEntropyLoss или nn.BCEWithLogitsLoss.',
        'Перед циклом обучения стоит model.train(), а валидация обёрнута одновременно и в model.eval(), и в @torch.no_grad() (после чего режим train() возвращается обратно!).',
        'На каждой итерации(или после окна накопления градиентов) вызывается optimizer.zero_grad(set_to_none=True).',
        'При подсчёте среднего лосса и сборе предсказаний нигде не сохраняются тензоры с графом: везде стоят .item() или .detach().cpu().',
        'Все подмодули внутри кастомных классов обернуты в nn.ModuleList / nn.ModuleDict / nn.Sequential (нет голых Python-списков со слоями), а необучаемые тензоры-константы зарегистрированы через register_buffer().',
        'Для AdamW параметры bias и LayerNorm/BatchNorm вынесены в отдельную param_group с weight_decay=0.0.',
        'Модель сначала перенесена на целевой device (model.to(device)), и только после этого создан оптимизатор.',
        'В DataLoader для обучения на GPU включены pin_memory=True, num_workers > 0 и drop_last=True (если в сети есть BatchNorm), а внутри Dataset.__getitem__ нет вызовов CUDA.',
        'При использовании FP16 + GradScaler вызов scaler.unscale_(optimizer) стоит строго ПЕРЕД clip_grad_norm_.',
        'В DDP на каждой новой эпохе вызывается train_sampler.set_epoch(epoch), чекпоинт пишет только rank == 0 из model.module.state_dict(), а валидационные метрики агрегируются через dist.all_reduce.',
      ]} />

      <SubTitle id="practice-tasks">Задачи с собеседований для самостоятельной проверки (попробуй решить до открытия ответа)</SubTitle>

      <TaskCard
        n={1}
        difficulty="easy"
        title="Найди 4 бага в коротком тренировочном цикле"
        solution={<Code code={`# Все 4 бага и исправленная версия:
# 1) В конце сети стоял nn.Softmax(dim=-1) перед nn.CrossEntropyLoss() -> двойной softmax!
# 2) Не было optimizer.zero_grad(set_to_none=True) -> градиенты бесконечно складывались.
# 3) history.append(loss) сохраняло тензор с grad_fn -> утечка всей VRAM! Нужно loss.item().
# 4) Таргет y для CrossEntropyLoss имел dtype float32 вместо torch.long.

model = nn.Sequential(nn.Linear(32, 64), nn.ReLU(), nn.Linear(64, 3)).to(device)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
criterion = nn.CrossEntropyLoss()

model.train()
history = []
for x, y in loader:
    x = x.to(device)
    y = y.to(device, dtype=torch.long)
    optimizer.zero_grad(set_to_none=True)
    logits = model(x)
    loss = criterion(logits, y)
    loss.backward()
    optimizer.step()
    history.append(loss.item())`} />}
      >
        <P style={{ margin: 0 }}>
          Кандидат написал цикл обучения на 3 класса: модель <code>nn.Sequential(nn.Linear(32, 64), nn.ReLU(), nn.Linear(64, 3), nn.Softmax(dim=-1))</code>, лосс <code>nn.CrossEntropyLoss()</code>, таргеты <code>y</code> типа <code>float32</code>, внутри цикла <code>loss = criterion(model(x), y); loss.backward(); optimizer.step(); history.append(loss)</code>. Найди все 4 ошибки, из-за которых скрипт упадёт или не обучится.
        </P>
      </TaskCard>

      <TaskCard
        n={2}
        difficulty="medium"
        title="Реализуй RMSNorm (современная замена LayerNorm в LLaMA / Gemma)"
        solution={<Code code={`import torch
import torch.nn as nn

class RMSNorm(nn.Module):
    """
    Root Mean Square Layer Normalization:
    y = x / sqrt(mean(x^2) + eps) * weight
    Для численной точности в Mixed Precision квадраты считают во float32, затем возвращают исходный dtype!
    """
    def __init__(self, dim: int, eps: float = 1e-6):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        orig_dtype = x.dtype
        x_fp32 = x.float()
        rms = torch.rsqrt(x_fp32.pow(2).mean(dim=-1, keepdim=True) + self.eps)
        return (x_fp32 * rms).to(orig_dtype) * self.weight`} />}
      >
        <P style={{ margin: 0 }}>
          В современных LLM вместо классического <code>LayerNorm</code> используют <code>RMSNorm</code>: он не вычитает среднее и не имеет обучаемого сдвига <code>bias</code>, а только делит вектор признаков на среднеквадратичное значение <code>RMS(x) = √(mean(x²) + ε)</code> и умножает на обучаемый вектор <code>weight</code>. Напиши <code>RMSNorm(nn.Module)</code> так, чтобы он не терял точность при входе в <code>float16</code> / <code>bfloat16</code>.
        </P>
      </TaskCard>

      <TaskCard
        n={3}
        difficulty="medium"
        title="Masked Mean Pooling эмбеддингов предложений с учётом паддинга"
        solution={<Code code={`import torch

def masked_mean_pool(token_embeddings: torch.Tensor, attention_mask: torch.Tensor) -> torch.Tensor:
    """
    token_embeddings: (B, T, D)
    attention_mask:   (B, T), где 1 / True = реальный токен, 0 / False = PAD
    Возвращает:       (B, D)
    """
    # Расширяем маску до (B, T, 1) и приводим к типу эмбеддингов:
    mask_3d = attention_mask.unsqueeze(-1).to(token_embeddings.dtype)

    # Обнуляем векторы PAD-токенов и суммируем по длине последовательности T (dim=1):
    summed = (token_embeddings * mask_3d).sum(dim=1)                      # (B, D)

    # Делим на РЕАЛЬНОЕ количество токенов в каждом примере (защищаясь от деления на 0 через clamp):
    counts = mask_3d.sum(dim=1).clamp(min=1e-9)                           # (B, 1)
    return summed / counts`} />}
      >
        <P style={{ margin: 0 }}>
          Энкодер вернул тензор скрытых состояний <code>token_embeddings</code> формы <code>(B, T, D)</code>, а коллатор — маску <code>attention_mask</code> формы <code>(B, T)</code> (<code>1</code> для реальных токенов, <code>0</code> для паддинга). Почему нельзя просто сделать <code>token_embeddings.mean(dim=1)</code> и как правильно посчитать средний эмбеддинг каждого предложения батча без циклов Python?
        </P>
      </TaskCard>

      <TaskCard
        n={4}
        difficulty="hard"
        title="Своя функция Autograd: Straight-Through Estimator (STE) для бинаризации"
        solution={<Code code={`import torch

class BinarySTEFunction(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x: torch.Tensor) -> torch.Tensor:
        # В прямом проходе жёстко квантуем в {0.0, 1.0} по порогу 0:
        return (x > 0).to(x.dtype)

    @staticmethod
    def backward(ctx, grad_output: torch.Tensor) -> torch.Tensor:
        # У ступеньки производная почти везде 0, поэтому в обратном проходе
        # пропускаем градиент напрямую без изменений (или с клиппингом в [-1, 1]):
        return grad_output

def binary_ste(x: torch.Tensor) -> torch.Tensor:
    return BinarySTEFunction.apply(x)

# Проверка:
z = torch.tensor([-0.4, 0.2, 1.5], requires_grad=True)
y = (binary_ste(z) * torch.tensor([10.0, 20.0, 30.0])).sum()
y.backward()
print("Прямой выход:", binary_ste(z).tolist())  # [0.0, 1.0, 1.0]
print("Градиент z.grad:", z.grad.tolist())      # [10.0, 20.0, 30.0] — не занулился!`} />}
      >
        <P style={{ margin: 0 }}>
          Операция пороговой бинаризации <code>(x &gt; 0).float()</code> имеет нулевую производную всюду, кроме нуля, поэтому обычный <code>autograd</code> вернёт <code>grad = 0</code>. Напиши кастомный <code>torch.autograd.Function</code>, который на прямом проходе выдаёт жёсткие <code>0.0</code> или <code>1.0</code>, а на обратном проходе пропускает <code>grad_output</code> насквозь как тождественную функцию (<code>dy/dx = 1</code>).
        </P>
      </TaskCard>

      <TaskCard
        n={5}
        difficulty="hard"
        title="Cosine Similarity матрица всех пар векторов батча (Contrastive / CLIP loss)"
        solution={<Code code={`import torch
import torch.nn.functional as F

def clip_contrastive_loss(img_emb: torch.Tensor, txt_emb: torch.Tensor, temperature: float = 0.07) -> torch.Tensor:
    """
    img_emb, txt_emb: (B, D)
    Возвращает симметричный InfoNCE / CLIP лосс по батчу из B пар (картинка_i, текст_i).
    """
    # 1. L2-нормируем векторы вдоль оси признаков dim=-1 (с защитой eps от нулевого вектора):
    img_norm = F.normalize(img_emb, p=2, dim=-1)                  # (B, D)
    txt_norm = F.normalize(txt_emb, p=2, dim=-1)                  # (B, D)

    # 2. Матрица всех попарных косинусных близостей, делённая на температуру:
    logits = (img_norm @ txt_norm.T) / temperature                # (B, B)

    # 3. Правильная пара для i-й картинки — это i-й текст (главная диагональ 0..B-1):
    labels = torch.arange(img_emb.size(0), device=img_emb.device)

    loss_i2t = F.cross_entropy(logits, labels)                    # по строкам: картинка ищет свой текст
    loss_t2i = F.cross_entropy(logits.T, labels)                  # по столбцам: текст ищет свою картинку
    return 0.5 * (loss_i2t + loss_t2i)`} />}
      >
        <P style={{ margin: 0 }}>
          Даны два батча эмбеддингов одинаковой формы <code>(B, D)</code>: картинки <code>img_emb</code> и соответствующие им описания <code>txt_emb</code>. Реализуй симметричный контрастивный лосс CLIP (InfoNCE) с температурой <code>τ</code>: вычисли матрицу косинусных близостей <code>(B, B)</code> и примени <code>cross_entropy</code> в обе стороны, где позитивными парами служит главная диагональ.
        </P>
      </TaskCard>

      <TaskCard
        n={6}
        difficulty="hard"
        title="LoRA-линейный слой (Low-Rank Adaptation) за 20 строк на PyTorch"
        solution={<Code code={`import math
import torch
import torch.nn as nn

class LoRALinear(nn.Module):
    """
    Оборачивает замороженный nn.Linear(in_f, out_f), добавляя обучаемую низкоранговую добавку:
    y = W_frozen(x) + (alpha / rank) * B(A(dropout(x)))
    В начале обучения B инициализируется НУЛЯМИ, чтобы стартовый выход на 100% совпадал с исходной моделью!
    """
    def __init__(self, base_linear: nn.Linear, rank: int = 8, alpha: float = 16.0, dropout: float = 0.05):
        super().__init__()
        self.base = base_linear
        for p in self.base.parameters():
            p.requires_grad = False  # замораживаем исходные миллионы параметров W и bias

        in_f, out_f = base_linear.in_features, base_linear.out_features
        self.scaling = alpha / rank
        self.drop = nn.Dropout(dropout) if dropout > 0 else nn.Identity()

        # Матрица A: (in_f -> rank), инициализация Kaiming; матрица B: (rank -> out_f), СТРОГО нули!
        self.lora_A = nn.Parameter(torch.empty(in_f, rank))
        self.lora_B = nn.Parameter(torch.zeros(rank, out_f))
        nn.init.kaiming_uniform_(self.lora_A, a=math.sqrt(5))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        base_out = self.base(x)
        lora_out = (self.drop(x) @ self.lora_A @ self.lora_B) * self.scaling
        return base_out + lora_out`} />}
      >
        <P style={{ margin: 0 }}>
          Частый вопрос на LLM-собеседованиях: реализуй обёртку <code>LoRALinear</code> поверх готового слоя <code>nn.Linear</code>, которая замораживает исходные веса <code>W</code>, добавляет две низкоранговые матрицы <code>A</code> размера <code>(d_in, r)</code> и <code>B</code> размера <code>(r, d_out)</code> с масштабом <code>α / r</code>, и объясни, почему одну из матриц (<code>B</code>) обязательно инициализировать строго нулями, а другую (<code>A</code>) — случайным шумом.
        </P>
      </TaskCard>
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   ГЛАВНЫЙ КОМПОНЕНТ СТРАНИЦЫ ЛИКБЕЗА
   ═══════════════════════════════════════════════════════════════════════════ */
export default function PytorchLikbez({ onBack }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div style={{ maxWidth: '100%', padding: 'clamp(16px, 4vw, 32px) clamp(12px, 3vw, 24px)' }}>

      {/* Back */}
      <button
        onClick={onBack}
        style={{ background: 'none', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '6px 14px', borderRadius: 6, fontSize: 13, cursor: 'pointer', marginBottom: 28 }}
      >
        Назад к ликбезам
      </button>

      {/* Hero */}
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12, padding: 'clamp(20px, 4vw, 36px)', marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8, padding: '6px 14px', color: '#4ade80', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>
            ML / DEEP LEARNING
          </div>
          <div style={{ color: 'var(--text-tertiary)', fontSize: 12, display: 'flex', alignItems: 'center' }}>
            С нуля → Production и Senior ML-собеседования
          </div>
        </div>

        <h1 style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(24px, 5vw, 38px)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2, marginBottom: 12 }}>
          PyTorch — полный инженерный ликбез
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, maxWidth: 760 }}>
          От внутреннего устройства тензоров (<code>storage</code> / <code>stride</code>), графа <code>Autograd</code>,
          архитектуры <code>nn.Module</code>, оптимизаторов и численной математики функций потерь — до написания руками
          собственного цикла обучения, <code>Dataset</code>, <code>collate_fn</code>, Multi-Head Attention,
          <code>BatchNorm</code>/<code>LayerNorm</code>, Mixed Precision (<code>torch.amp</code>), Gradient Accumulation,
          <code>DistributedDataParallel</code> и разбора 11 главных ловушек с собеседований.
        </p>

        <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['PyTorch 2.x', '18 глав', '~80 мин', '10 реализаций с нуля', '11 ловушек с собеседований', '20 вопросов и задач'].map(t => (
            <span key={t} style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 6, padding: '4px 10px', fontSize: 12, color: 'var(--text-tertiary)' }}>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* TOC */}
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 10, padding: 'clamp(16px, 3vw, 24px)', marginBottom: 36 }}>
        <div style={{ color: 'var(--text-tertiary)', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 }}>
          Содержание курса
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '6px 24px' }}>
          {TOC_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              style={{ background: 'none', border: 'none', textAlign: 'left', padding: '4px 0', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer', transition: 'color 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent-lime)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)' }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <CoreConceptsSection />
      <PracticalEngineeringSection />
      <InterviewTrapsAndPracticeSection />

    </div>
  )
}
