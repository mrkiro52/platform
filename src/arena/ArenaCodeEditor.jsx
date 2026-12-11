import { useCallback, useMemo, useRef } from 'react'

const INDENT = '    '

const PYTHON_KEYWORDS = new Set([
  'for', 'def', 'if', 'elif', 'else', 'while', 'return', 'class',
  'try', 'except', 'finally', 'raise', 'with', 'as', 'import', 'from',
  'in', 'is', 'not', 'and', 'or', 'break', 'continue', 'pass',
  'lambda', 'yield', 'global', 'nonlocal', 'assert', 'del', 'async', 'await',
])

const PYTHON_CONSTANTS = new Set(['True', 'False', 'None'])
const PYTHON_SELF = new Set(['self', 'cls'])

const PYTHON_BUILTINS = new Set([
  'print', 'input', 'len', 'range', 'type', 'int', 'str', 'float', 'bool',
  'list', 'dict', 'set', 'tuple', 'sum', 'min', 'max', 'sorted', 'reversed',
  'enumerate', 'zip', 'map', 'filter', 'any', 'all', 'abs', 'round', 'pow',
  'isinstance', 'issubclass', 'callable', 'getattr', 'setattr', 'hasattr',
  'super', 'open', 'repr', 'ord', 'chr', 'hex', 'bin', 'id', 'dir', 'globals',
  'locals', 'object', 'property', 'staticmethod', 'classmethod',
  'Exception', 'BaseException', 'ValueError', 'TypeError', 'KeyError',
  'IndexError', 'ZeroDivisionError', 'AttributeError', 'RuntimeError',
  'StopIteration', 'NameError', 'FileNotFoundError',
])

function isIdentStart(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_'
}

function isIdentChar(ch) {
  return isIdentStart(ch) || (ch >= '0' && ch <= '9')
}

function isDigit(ch) {
  return ch >= '0' && ch <= '9'
}

// Однопроходный лексер Python: сумма t.text строго равна исходной строке code,
// поэтому слой подсветки совпадает с курсором textarea символ-в-символ.
export function tokenizePython(code) {
  if (!code) return []
  const tokens = []
  const n = code.length
  let i = 0
  let prevSignificant = ''
  let inParamList = false
  let parenDepth = 0
  let expectForTargets = false

  const push = (kind, text) => {
    if (!text) return
    const last = tokens[tokens.length - 1]
    if (last && last.kind === kind) {
      last.text += text
    } else {
      tokens.push({ kind, text })
    }
  }

  while (i < n) {
    const ch = code[i]

    // 1. Пробелы и переносы строк
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      let j = i + 1
      while (j < n && (code[j] === ' ' || code[j] === '\t' || code[j] === '\r' || code[j] === '\n')) {
        if (code[j] === '\n') expectForTargets = false
        j++
      }
      if (ch === '\n') expectForTargets = false
      push('plain', code.slice(i, j))
      i = j
      continue
    }

    // 2. Комментарии: сама решётка # и весь текст после неё до конца строки — серые
    if (ch === '#') {
      let j = i + 1
      while (j < n && code[j] !== '\n') j++
      push('comment', code.slice(i, j))
      i = j
      continue
    }

    // 3. Строковые литералы (включая f"...", r"...", тройные кавычки """...""" и '''...''')
    let strPrefixLen = 0
    if ('fFrRbBuU'.includes(ch)) {
      if (i + 1 < n && (code[i + 1] === '"' || code[i + 1] === "'")) {
        strPrefixLen = 1
      } else if (
        i + 2 < n &&
        'fFrRbBuU'.includes(code[i + 1]) &&
        (code[i + 2] === '"' || code[i + 2] === "'")
      ) {
        strPrefixLen = 2
      }
    }

    if (strPrefixLen > 0 || ch === '"' || ch === "'") {
      const qPos = i + strPrefixLen
      const quote = code[qPos]
      const isTriple = code[qPos + 1] === quote && code[qPos + 2] === quote
      const prefix = code.slice(i, qPos)
      const isFString = /f/i.test(prefix)
      let j = qPos + (isTriple ? 3 : 1)

      while (j < n) {
        if (code[j] === '\\') {
          j = Math.min(n, j + 2)
          continue
        }
        if (isTriple) {
          if (code[j] === quote && code[j + 1] === quote && code[j + 2] === quote) {
            j += 3
            break
          }
          j++
        } else {
          if (code[j] === quote) {
            j += 1
            break
          }
          if (code[j] === '\n') break
          j++
        }
      }

      const fullStr = code.slice(i, j)
      if (isFString && fullStr.includes('{')) {
        // Внутри f-строк выделяем {выражения}, сохраняя 100% символов
        const parts = fullStr.split(/(\{[^{}\n]*\})/g)
        for (const part of parts) {
          if (!part) continue
          if (part.startsWith('{') && part.endsWith('}') && part.length >= 2) {
            push('op', '{')
            const inner = part.slice(1, -1)
            for (const sub of tokenizePython(inner)) {
              push(sub.kind, sub.text)
            }
            push('op', '}')
          } else {
            push('string', part)
          }
        }
      } else {
        push('string', fullStr)
      }
      prevSignificant = 'string'
      i = j
      continue
    }

    // 4. Декораторы (@property, @shout и т.д.)
    if (ch === '@' && i + 1 < n && isIdentStart(code[i + 1])) {
      let j = i + 2
      while (j < n && (isIdentChar(code[j]) || code[j] === '.')) j++
      push('decorator', code.slice(i, j))
      prevSignificant = 'decorator'
      i = j
      continue
    }

    // 5. Числа (целые, float, hex/bin/oct, научная запись)
    if (isDigit(ch)) {
      let j = i + 1
      if (ch === '0' && j < n && 'xXoObB'.includes(code[j])) {
        j++
        while (j < n && /[0-9a-fA-F_]/.test(code[j])) j++
      } else {
        while (j < n && (isDigit(code[j]) || code[j] === '_')) j++
        if (j < n && code[j] === '.' && (j + 1 >= n || code[j + 1] !== '.')) {
          j++
          while (j < n && (isDigit(code[j]) || code[j] === '_')) j++
        }
        if (j < n && (code[j] === 'e' || code[j] === 'E')) {
          j++
          if (j < n && (code[j] === '+' || code[j] === '-')) j++
          while (j < n && (isDigit(code[j]) || code[j] === '_')) j++
        }
      }
      push('number', code.slice(i, j))
      prevSignificant = 'number'
      i = j
      continue
    }

    // 6. Идентификаторы, ключевые слова, функции, классы и переменные
    if (isIdentStart(ch)) {
      let j = i + 1
      while (j < n && isIdentChar(code[j])) j++
      const word = code.slice(i, j)

      // Заглядываем вперёд, пропуская пробелы/табы
      let k = j
      while (k < n && (code[k] === ' ' || code[k] === '\t')) k++
      const nextChar = k < n ? code[k] : ''
      const nextTwo = code.slice(k, k + 2)
      const nextThree = code.slice(k, k + 3)

      const isAssignmentTarget =
        (nextChar === '=' && nextTwo !== '==' ) ||
        ['+=', '-=', '*=', '/=', '%=', '&=', '|=', '^='].includes(nextTwo) ||
        ['//=', '**='].includes(nextThree)

      let kind = 'code'

      if (prevSignificant === 'def') {
        kind = 'fn'
        inParamList = true
      } else if (prevSignificant === 'class') {
        kind = 'cls'
      } else if (PYTHON_KEYWORDS.has(word)) {
        kind = 'kw'
        if (word === 'for') expectForTargets = true
        if (word === 'in') expectForTargets = false
      } else if (PYTHON_CONSTANTS.has(word)) {
        kind = 'const'
      } else if (PYTHON_SELF.has(word)) {
        kind = 'self'
      } else if (prevSignificant === '.') {
        kind = nextChar === '(' ? 'fn' : 'var'
      } else if (PYTHON_BUILTINS.has(word)) {
        kind = 'builtin'
      } else if (nextChar === '(') {
        kind = /^[A-Z]/.test(word) ? 'cls' : 'fn'
      } else if (expectForTargets || (inParamList && parenDepth > 0) || isAssignmentTarget) {
        kind = 'var'
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && !/^[A-Z0-9_]+$/.test(word)) {
        kind = 'cls'
      } else {
        // Обычные переменные и идентификаторы в выражениях — чистый белый цвет кода
        kind = 'code'
      }

      push(kind, word)
      prevSignificant = word
      i = j
      continue
    }

    // 7. Скобки и операторы
    if (ch === '(') {
      parenDepth++
      push('code', ch)
      prevSignificant = '('
      i++
      continue
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1)
      if (parenDepth === 0) inParamList = false
      push('code', ch)
      prevSignificant = ')'
      i++
      continue
    }
    if ('+-*/%=<>!&|^~'.includes(ch)) {
      push('op', ch)
      prevSignificant = ch
      i++
      continue
    }

    push('code', ch)
    prevSignificant = ch
    i++
  }

  return tokens
}

function insertText(el, text) {
  el.focus()
  if (!document.execCommand('insertText', false, text)) {
    el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end')
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
}

export function HighlightedPythonTokens({ code }) {
  const tokens = useMemo(() => tokenizePython(code), [code])
  return (
    <>
      {tokens.map((tok, idx) => (
        <span key={idx} className={`pa-tok pa-tok-${tok.kind}`}>
          {tok.text}
        </span>
      ))}
    </>
  )
}

// Статический блок примера кода с той же IDE-подсветкой (для теоретических сводок глав)
export function ArenaCodeBlock({ code, label }) {
  return (
    <div className="pa-codeblock">
      {label && (
        <div className="pa-codeblock-head">
          <span>{label}</span>
        </div>
      )}
      <pre className="pa-codeblock-pre">
        <code>
          <HighlightedPythonTokens code={code} />
        </code>
      </pre>
    </div>
  )
}

// Интерактивный Python-редактор Арены с подсветкой синтаксиса как в настоящей IDE
export default function ArenaCodeEditor({
  value = '',
  onChange,
  onRun,
  onFocus,
  readOnly = false,
  placeholder = '',
  minLines = 11,
  ariaLabel = 'Редактор Python Arena',
}) {
  const ref = useRef(null)
  const escapeTab = useRef(false)
  const lineCount = Math.max(value.split('\n').length, minLines)
  const needsTrailingSpace = value.endsWith('\n')

  const onKeyDown = useCallback((e) => {
    const el = e.currentTarget
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      onRun?.()
      return
    }
    if (readOnly) return

    if (e.key === 'Escape') { escapeTab.current = true; return }
    if (e.key === 'Tab' && escapeTab.current) { escapeTab.current = false; return }
    escapeTab.current = false

    const { selectionStart: start, selectionEnd: end } = el
    const text = el.value

    if (e.key === 'Tab') {
      e.preventDefault()
      const lineStart = text.lastIndexOf('\n', start - 1) + 1
      const multiline = text.slice(start, end).includes('\n')

      if (!multiline && !e.shiftKey) {
        insertText(el, INDENT)
        return
      }
      const block = text.slice(lineStart, end)
      const shifted = e.shiftKey
        ? block.split('\n').map(l => l.replace(/^( {1,4}|\t)/, '')).join('\n')
        : block.split('\n').map(l => INDENT + l).join('\n')
      el.setSelectionRange(lineStart, end)
      insertText(el, shifted)
      el.setSelectionRange(lineStart, lineStart + shifted.length)
      return
    }

    if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
      const lineStart = text.lastIndexOf('\n', start - 1) + 1
      const line = text.slice(lineStart, start)
      let indent = line.match(/^[ \t]*/)[0]
      if (/:\s*(#.*)?$/.test(line)) indent += INDENT
      e.preventDefault()
      insertText(el, `\n${indent}`)
      return
    }

    if (e.key === 'Backspace' && start === end) {
      const lineStart = text.lastIndexOf('\n', start - 1) + 1
      const before = text.slice(lineStart, start)
      if (before.length && /^ +$/.test(before) && before.length % 4 === 0) {
        e.preventDefault()
        el.setSelectionRange(start - 4, start)
        insertText(el, '')
      }
    }
  }, [onRun, readOnly])

  return (
    <div className={`pa-editor${readOnly ? ' is-readonly' : ''}`}>
      <div className="pa-editor-scroll">
        <div className="pa-editor-gutter" aria-hidden="true">
          {Array.from({ length: lineCount }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>

        <div
          className="pa-editor-stage"
          style={{ minHeight: `calc(${minLines} * 1.65em + 28px)` }}
        >
          <pre className="pa-editor-highlight" aria-hidden="true">
            <HighlightedPythonTokens code={value} />
            {needsTrailingSpace ? ' ' : null}
          </pre>

          <textarea
            ref={ref}
            className="pa-editor-input"
            value={value}
            onChange={e => onChange?.(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            readOnly={readOnly}
            placeholder={placeholder}
            aria-label={ariaLabel}
            rows={minLines}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            data-gramm="false"
          />
        </div>
      </div>
    </div>
  )
}
