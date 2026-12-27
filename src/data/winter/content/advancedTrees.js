// Урок 10 блока «Неделя 3: Структуры данных» — Продвинутые деревья.
// Охватывает BST, Multi-way Search Tree, AVL, Красно-чёрные деревья, B-Tree и B+Tree.

export const ADVANCED_TREES_CHAPTER = {
  id: 'advanced-trees',
  title: 'Продвинутые деревья: от BST до B+Tree',
  difficulty: 'medium',
  blocks: [
    { t: 'h', v: 'Зачем столько разных деревьев' },
    { t: 'p', v: 'Обычное двоичное дерево поиска (BST) кажется идеальным: на каждом шаге мы отсекаем половину элементов и получаем поиск за O(log n). Но на практике возникают две фундаментальные проблемы:' },
    { t: 'ul', v: [
      'Если данные приходят уже отсортированными (или близко к этому), обычное BST вырождается в односвязный список с высотой n, и поиск падает до O(n). Эту проблему решают самобалансирующиеся деревья — AVL и красно-чёрные.',
      'Если данных терабайты и они лежат на диске (в базе данных или файловой системе), каждое чтение узла с диска стоит в тысячи раз дороже, чем сравнение в RAM. Двоичные деревья слишком глубокие для диска — для него нужны широкие многопоточные (multi-way) деревья: B-Tree и B+Tree.',
    ] },

    { t: 'h', v: '1. BST (Binary Search Tree — двоичное дерево поиска)' },
    { t: 'p', v: 'В **BST** каждый узел хранит ключ и имеет не более двух потомков (`left` и `right`). Для любого узла с ключом `k` все ключи в левом поддереве строго меньше `k`, а в правом — строго больше (или больше либо равны).' },
    { t: 'treeviz', kind: 'bst' },
    { t: 'cards', items: [
      { title: 'Сложность в среднем', text: 'Поиск, вставка и удаление: `O(log n)` при случайном порядке ключей.' },
      { title: 'Сложность в худшем', text: 'Если вставлять `1, 2, 3, 4, 5` подряд — дерево вытягивается в цепочку, и все операции деградируют до `O(n)`.' },
      { title: 'Главная особенность', text: 'Inorder-обход (`left → node → right`) всегда выдаёт все ключи в отсортированном порядке за `O(n)`.' },
    ] },
    { t: 'code', v: `class BSTNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


class BST:
    def __init__(self):
        self.root = None

    def insert(self, key):
        self.root = self._insert(self.root, key)

    def _insert(self, node, key):
        if node is None:
            return BSTNode(key)
        if key < node.key:
            node.left = self._insert(node.left, key)
        elif key > node.key:
            node.right = self._insert(node.right, key)
        return node

    def search(self, key):
        cur = self.root
        while cur is not None:
            if key == cur.key:
                return True
            cur = cur.left if key < cur.key else cur.right
        return False` },

    { t: 'h', v: '2. Multi-way Search Tree (m-арное дерево поиска)' },
    { t: 'p', v: 'В **m-арном дереве поиска** (Multi-way Search Tree) узел может иметь не 2, а до `m` потомков, и хранить до `m − 1` отсортированных ключей `k₁ < k₂ < ... < k_(m-1)`. Между ключами располагаются указатели на поддеревья:' },
    { t: 'ul', v: [
      'В 0-м ребёнке лежат ключи меньше `k₁`.',
      'В `i`-м ребёнке — ключи строго между `k_i` и `k_(i+1)`.',
      'В последнем ребёнке — ключи больше `k_(m-1)`.',
    ] },
    { t: 'treeviz', kind: 'mst' },
    { t: 'p', v: 'Зачем это нужно? В одном узле помещается сразу много ключей (например, целый блок памяти или кэш-линия CPU), а высота дерева падает с `log₂(n)` до `log_m(n)`. Однако обычное multi-way дерево без правил балансировки всё ещё может перекоситься — именно добавление строгих правил баланса к нему превращает его в B-Tree.' },
    { t: 'code', v: `from bisect import bisect_left


class MultiWayNode:
    def __init__(self, keys=None, children=None):
        self.keys = keys or []          # отсортированные ключи (до m - 1)
        self.children = children or []  # до m потомков (или пусто у листа)


def search_multiway(node, target):
    cur = node
    while cur is not None:
        idx = bisect_left(cur.keys, target)
        if idx < len(cur.keys) and cur.keys[idx] == target:
            return True
        if not cur.children:
            return False
        cur = cur.children[idx]
    return False` },

    { t: 'h', v: '3. AVL-деревья: строгий баланс по высоте' },
    { t: 'p', v: '**AVL-дерево** (названо по фамилиям авторов — Адельсона-Вельского и Ландиса, 1962) — первое в истории самобалансирующееся дерево поиска. Для каждого узла поддерживается **баланс-фактор**: `bf(node) = height(left) − height(right)`. Инвариант требует, чтобы у каждого узла `bf` был равен `−1`, `0` или `+1`.' },
    { t: 'treeviz', kind: 'avl' },
    { t: 'p', v: 'Как только после вставки или удаления `|bf|` становится равен `2`, дерево локально перестраивается с помощью одного из 4 поворотов за `O(1)`:' },
    { t: 'ul', v: [
      'LL-случай (`bf > 1` и новый ключ ушёл в левого ребёнка слева) — **малый правый поворот**.',
      'RR-случай (`bf < −1` и новый ключ ушёл в правого ребёнка справа) — **малый левый поворот**.',
      'LR-случай (зигзаг влево-вправо) — левый поворот ребёнка, затем правый поворот узла.',
      'RL-случай (зигзаг вправо-влево) — правый поворот ребёнка, затем левый поворот узла.',
    ] },
    { t: 'note', v: 'Высота AVL-дерева строго ограничена `1.44 · log₂(n)`. Поэтому **поиск** в AVL максимально быстрый, но при частых вставках и удалениях оно делает больше поворотов, чем красно-чёрное дерево.' },
    { t: 'code', v: `class AVLNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
        self.height = 1


class AVLTree:
    def _h(self, node):
        return node.height if node else 0

    def _bf(self, node):
        return self._h(node.left) - self._h(node.right) if node else 0

    def _update(self, node):
        node.height = 1 + max(self._h(node.left), self._h(node.right))

    def _rotate_right(self, y):
        x = y.left
        t2 = x.right
        x.right = y
        y.left = t2
        self._update(y)
        self._update(x)
        return x

    def _rotate_left(self, x):
        y = x.right
        t2 = y.left
        y.left = x
        x.right = t2
        self._update(x)
        self._update(y)
        return y

    def insert(self, node, key):
        if node is None:
            return AVLNode(key)
        if key < node.key:
            node.left = self.insert(node.left, key)
        elif key > node.key:
            node.right = self.insert(node.right, key)
        else:
            return node

        self._update(node)
        bf = self._bf(node)

        # 4 случая дисбаланса:
        if bf > 1 and key < node.left.key:          # LL
            return self._rotate_right(node)
        if bf < -1 and key > node.right.key:        # RR
            return self._rotate_left(node)
        if bf > 1 and key > node.left.key:          # LR
            node.left = self._rotate_left(node.left)
            return self._rotate_right(node)
        if bf < -1 and key < node.right.key:        # RL
            node.right = self._rotate_right(node.right)
            return self._rotate_left(node)
        return node` },

    { t: 'h', v: '4. Красно-чёрные деревья (Red-Black Tree)' },
    { t: 'p', v: '**Красно-чёрное дерево** ослабляет требование к идеальному балансу, заменяя высоты на 1 бит цвета (`RED` или `BLACK`) в каждом узле. Оно держит баланс за счёт пяти инвариантов:' },
    { t: 'ol', v: [
      'Каждый узел либо красный, либо чёрный.',
      'Корень дерева всегда чёрный.',
      'Все пустые листья (`NIL`) считаются чёрными.',
      'У красного узла оба потомка обязаны быть чёрными (два красных узла не могут идти подряд).',
      'Любой путь от узла до любого из его `NIL`-листьев содержит **одинаковое число чёрных узлов** (чёрная высота `bh`).',
    ] },
    { t: 'treeviz', kind: 'rbt' },
    { t: 'p', v: 'Из правил 4 и 5 следует математическая гарантия: самый длинный путь от корня до листа (чередование чёрный-красный) максимум **вдвое длиннее** самого короткого пути (только чёрные). Высота не превышает `2 · log₂(n + 1)` — то есть гарантированное `O(log n)` на всё.' },
    { t: 'note', v: '**Почему в реальных стандартных библиотеках выбирают RB-Tree, а не AVL?** При вставке и удалении красно-чёрному дереву хватает не более 2–3 поворотов (многое решается простым перекрашиванием за 1 бит), тогда как в AVL повороты могут каскадно идти до корня. Поэтому `std::map` / `std::set` в C++, `TreeMap` в Java и планировщик задач CFS в ядре Linux построены именно на Red-Black Tree.' },
    { t: 'code', v: `RED, BLACK = True, False


class RBNode:
    def __init__(self, key, color=RED, parent=None, left=None, right=None):
        self.key = key
        self.color = color
        self.parent = parent
        self.left = left
        self.right = right


class RedBlackTree:
    def __init__(self):
        self.NIL = RBNode(None, color=BLACK)
        self.root = self.NIL

    def _rotate_left(self, x):
        y = x.right
        x.right = y.left
        if y.left != self.NIL:
            y.left.parent = x
        y.parent = x.parent
        if x.parent is None:
            self.root = y
        elif x == x.parent.left:
            x.parent.left = y
        else:
            x.parent.right = y
        y.left = x
        x.parent = y

    def _rotate_right(self, y):
        x = y.left
        y.left = x.right
        if x.right != self.NIL:
            x.right.parent = y
        x.parent = y.parent
        if y.parent is None:
            self.root = x
        elif y == y.parent.right:
            y.parent.right = x
        else:
            y.parent.left = x
        x.right = y
        y.parent = x

    def insert(self, key):
        z = RBNode(key, color=RED, left=self.NIL, right=self.NIL)
        y, x = None, self.root
        while x != self.NIL:
            y = x
            x = x.left if z.key < x.key else x.right
        z.parent = y
        if y is None:
            self.root = z
        elif z.key < y.key:
            y.left = z
        else:
            y.right = z
        self._fix_insert(z)

    def _fix_insert(self, z):
        while z.parent and z.parent.color == RED:
            if z.parent == z.parent.parent.left:
                uncle = z.parent.parent.right
                if uncle.color == RED:               # Случай 1: красный дядя -> перекрашиваем
                    z.parent.color = BLACK
                    uncle.color = BLACK
                    z.parent.parent.color = RED
                    z = z.parent.parent
                else:
                    if z == z.parent.right:          # Случай 2: треугольник -> поворот
                        z = z.parent
                        self._rotate_left(z)
                    z.parent.color = BLACK           # Случай 3: линия -> поворот + перекрашивание
                    z.parent.parent.color = RED
                    self._rotate_right(z.parent.parent)
            else:
                uncle = z.parent.parent.left
                if uncle.color == RED:
                    z.parent.color = BLACK
                    uncle.color = BLACK
                    z.parent.parent.color = RED
                    z = z.parent.parent
                else:
                    if z == z.parent.left:
                        z = z.parent
                        self._rotate_right(z)
                    z.parent.color = BLACK
                    z.parent.parent.color = RED
                    self._rotate_left(z.parent.parent)
        self.root.color = BLACK` },

    { t: 'h', v: '5. B-Tree: сбалансированное дерево для дисков и файловых систем' },
    { t: 'p', v: 'Когда дерево не помещается в оперативную память и лежит на SSD/HDD, главное узкое горлышко — **количество обращений к страницам диска** (обычно 4–16 КБ за одно чтение). В двоичном дереве (1 ключ на узел) для 1 миллиарда записей потребуется ~30 чтений диска. В **B-Tree** в один узел размером со страницу диска помещают сотни ключей, и дерево для 1 миллиарда записей имеет высоту всего **3–4 уровня**!' },
    { t: 'treeviz', kind: 'btree' },
    { t: 'ul', v: [
      'Дерево параметризуется минимальной степенью `t ≥ 2`: каждый узел (кроме корня) хранит от `t − 1` до `2t − 1` ключей и от `t` до `2t` детей.',
      'Все листья находятся строго на **одной глубине** (дерево растёт вверх за счёт расщепления корня, а не вниз).',
      'При переполнении узла (`2t − 1` ключей) он делится пополам, а медианный ключ поднимается в родителя.',
      'В классическом B-Tree **сами данные** (или указатели на записи) хранятся **и во внутренних узлах, и в листьях**.',
    ] },
    { t: 'code', v: `from bisect import bisect_left


class BTreeNode:
    def __init__(self, t, leaf=False):
        self.t = t
        self.leaf = leaf
        self.keys = []
        self.children = []


class BTree:
    def __init__(self, t=2):
        self.t = t
        self.root = BTreeNode(t, leaf=True)

    def search(self, key, node=None):
        node = node or self.root
        i = bisect_left(node.keys, key)
        if i < len(node.keys) and node.keys[i] == key:
            return True
        if node.leaf:
            return False
        return self.search(key, node.children[i])

    def _split_child(self, parent, i):
        t = self.t
        full = parent.children[i]
        right = BTreeNode(t, leaf=full.leaf)
        mid = full.keys[t - 1]

        right.keys = full.keys[t:]
        full.keys = full.keys[:t - 1]
        if not full.leaf:
            right.children = full.children[t:]
            full.children = full.children[:t]

        parent.children.insert(i + 1, right)
        parent.keys.insert(i, mid)

    def insert(self, key):
        root = self.root
        if len(root.keys) == 2 * self.t - 1:
            new_root = BTreeNode(self.t, leaf=False)
            new_root.children.append(root)
            self._split_child(new_root, 0)
            self.root = new_root
        self._insert_non_full(self.root, key)

    def _insert_non_full(self, node, key):
        i = bisect_left(node.keys, key)
        if node.leaf:
            node.keys.insert(i, key)
            return
        if len(node.children[i].keys) == 2 * self.t - 1:
            self._split_child(node, i)
            if key > node.keys[i]:
                i += 1
        self._insert_non_full(node.children[i], key)` },

    { t: 'h', v: '6. B+Tree: сердце индексов в базах данных' },
    { t: 'p', v: '**B+Tree** — усовершенствованный вариант B-Tree и стандарт де-факто для индексов реляционных СУБД (PostgreSQL, MySQL InnoDB, SQLite, Oracle). От B-Tree его отличают два ключевых улучшения:' },
    { t: 'treeviz', kind: 'bplustree' },
    { t: 'ul', v: [
      '**Разделение ролей:** внутренние узлы хранят **только ключи-навигаторы** и указатели на детей (без значений/полезной нагрузки). За счёт этого в одну страницу памяти влезает ещё больше ключей (выше коэффициент ветвления, ниже дерево!).',
      '**Все данные лежат только в листьях**, а сами листья соединены между собой указателями (`next`) в связный список.',
    ] },
    { t: 'note', v: '**Почему B+Tree так любит SQL?** Для запроса `WHERE id BETWEEN 1000 AND 5000` в B-Tree пришлось бы постоянно прыгать вверх-вниз по дереву. В B+Tree база за `O(log n)` спускается до листа с `1000`, а дальше просто идёт по указателям `next` вдоль листьев последовательно (Sequential I/O), мгновенно собирая весь диапазон!' },
    { t: 'code', v: `from bisect import bisect_left, bisect_right


class BPlusNode:
    def __init__(self, leaf=False):
        self.leaf = leaf
        self.keys = []
        self.values = []    # используется только если leaf=True
        self.children = []  # используется только если leaf=False
        self.next = None    # связный список листьев для range-запросов


class BPlusTree:
    def __init__(self, order=4):
        self.order = order
        self.root = BPlusNode(leaf=True)

    def _find_leaf(self, key):
        cur = self.root
        while not cur.leaf:
            i = bisect_right(cur.keys, key)
            cur = cur.children[i]
        return cur

    def search(self, key):
        leaf = self._find_leaf(key)
        i = bisect_left(leaf.keys, key)
        if i < len(leaf.keys) and leaf.keys[i] == key:
            return leaf.values[i]
        return None

    def range_query(self, low, high):
        res = []
        leaf = self._find_leaf(low)
        while leaf is not None:
            for k, v in zip(leaf.keys, leaf.values):
                if k > high:
                    return res
                if k >= low:
                    res.append((k, v))
            leaf = leaf.next
        return res

    def insert(self, key, value):
        res = self._insert(self.root, key, value)
        if res is not None:
            sep_key, right_node = res
            new_root = BPlusNode(leaf=False)
            new_root.keys = [sep_key]
            new_root.children = [self.root, right_node]
            self.root = new_root

    def _insert(self, node, key, value):
        if node.leaf:
            i = bisect_left(node.keys, key)
            if i < len(node.keys) and node.keys[i] == key:
                node.values[i] = value
                return None
            node.keys.insert(i, key)
            node.values.insert(i, value)
            if len(node.keys) < self.order:
                return None
            mid = len(node.keys) // 2
            right = BPlusNode(leaf=True)
            right.keys = node.keys[mid:]
            right.values = node.values[mid:]
            node.keys = node.keys[:mid]
            node.values = node.values[:mid]
            right.next = node.next
            node.next = right
            return right.keys[0], right  # копируем ключ-разделитель наверх!

        idx = bisect_right(node.keys, key)
        split = self._insert(node.children[idx], key, value)
        if split is None:
            return None
        sep_key, right_child = split
        node.keys.insert(idx, sep_key)
        node.children.insert(idx + 1, right_child)
        if len(node.keys) < self.order:
            return None
        mid = len(node.keys) // 2
        up_key = node.keys[mid]
        right = BPlusNode(leaf=False)
        right.keys = node.keys[mid + 1:]
        right.children = node.children[mid + 1:]
        node.keys = node.keys[:mid]
        node.children = node.children[:mid + 1]
        return up_key, right` },

    { t: 'h', v: 'Сводное сравнение всех 6 структур' },
    {
      t: 'table',
      headers: ['Структура', 'Поиск / Вставка (худший)', 'Где лежат данные', 'Главное применение'],
      rows: [
        ['BST', 'O(n) при вырождении', 'В каждом узле', 'Учебная база, понимание принципа бинарного поиска в дереве'],
        ['Multi-way Search Tree', 'O(n) без балансировки', 'Во всех узлах', 'Модель ветвления по нескольким ключам (база для B-Tree)'],
        ['AVL-дерево', 'O(log n), высота ≤ 1.44 log₂ n', 'В каждом узле', 'In-memory структуры, где поиск намного чаще, чем вставки/удаления'],
        ['Red-Black Tree', 'O(log n), высота ≤ 2 log₂(n+1)', 'В каждом узле', 'std::map (C++), TreeMap (Java), планировщик Linux CFS'],
        ['B-Tree', 'O(log_t n) обращений к диску', 'Во внутренних узлах и листьях', 'Файловые системы (ext4, NTFS), индексы в MongoDB/WiredTiger'],
        ['B+Tree', 'O(log_t n) + O(k) на диапазон', 'Только в листьях (+ список)', 'Индексы PostgreSQL, MySQL InnoDB, SQLite — стандарт для range-запросов'],
      ],
    },
  ],
  selfCheck: [
    { q: 'Почему обычное BST нельзя без оговорок использовать в продакшене для произвольного потока ключей?', a: 'При вставке отсортированной или почти отсортированной последовательности BST вырождается в цепочку длиной n, и поиск со вставкой деградируют с O(log n) до O(n).' },
    { q: 'В чём главный компромисс между AVL и красно-чёрным деревом?', a: 'AVL поддерживает более строгий баланс по высоте (быстрее поиск), но тратит больше поворотов при модификациях. Красно-чёрное дерево допускает перекос пути до 2×, но балансируется за O(1) поворотов и перекрашивания, поэтому быстрее при частых вставках и удалениях.' },
    { q: 'Почему в базах данных для индексов выбирают B+Tree, а не красно-чёрное дерево?', a: '1) У B+Tree намного выше коэффициент ветвления: один узел совпадает со страницей диска (4–16 КБ) и хранит сотни ключей, поэтому высота дерева для миллиарда строк равна 3–4 (минимум дорогих дисковых I/O). 2) Все данные лежат в листьях, соединённых в связный список — запросы диапазонов (BETWEEN, ORDER BY) работают последовательным проходом без прыжков по дереву.' },
    { q: 'Чем B+Tree принципиально отличается от обычного B-Tree?', a: 'В B-Tree полезные данные/указатели на строки могут храниться в любом узле, включая внутренние. В B+Tree внутренние узлы хранят только ключи-навигаторы, все данные находятся исключительно в листьях, а листья связаны указателями next.' },
  ],
  quiz: {
    question: 'Какая структура данных лучше всего подходит для дискового индекса SQL-таблицы с частыми запросами WHERE created_at BETWEEN ... AND ...?',
    options: [
      'Обычное BST — оно проще всего устроено',
      'AVL-дерево — у него самая маленькая высота среди двоичных деревьев',
      'B+Tree — оно минимизирует чтение страниц диска и связывает листья для быстрого обхода диапазона',
      'Multi-way Search Tree без балансировки',
    ],
    correct: 2,
    explanation: 'B+Tree даёт минимальную высоту (3–4 уровня за счёт широких узлов на страницу диска) и связывает листья в список, позволяя пройти весь диапазон BETWEEN без повторных спусков от корня.',
  },
  homework: {
    number: 10,
    kind: 'tasks',
    tasks: [
      {
        text: 'Теория (BST и Multi-way Search Tree): объясни, в каком случае обычное BST деградирует до O(n), и что меняется при переходе к m-арному дереву поиска (Multi-way Search Tree) в структуре узла и высоте дерева.',
        hint: 'Вспомни про отсортированный вход для BST и про то, сколько ключей и детей хранит узел m-арного дерева.',
      },
      {
        text: 'Теория (AVL vs Red-Black Tree): сформулируй условие балансировки AVL-дерева (баланс-фактор) и 5 свойств красно-чёрного дерева. Почему в стандартных библиотеках (std::map, TreeMap) чаще выбирают Red-Black Tree, а не AVL?',
        hint: 'Сравни строгость баланса, максимальную высоту и число поворотов при частых вставках/удалениях.',
      },
      {
        text: 'Теория (повороты AVL): опиши, при каком дисбалансе возникает LR-случай (левый-правый зигзаг) в AVL-дереве и какие два поворота нужно сделать, чтобы восстановить баланс.',
        hint: 'Сначала выравниваем левого потомка в линию (левый поворот), а затем поднимаем средний узел на место корня (правый поворот).',
      },
      {
        text: 'Теория (B-Tree): почему для хранения индексов на SSD/HDD используют широкие узлы B-Tree вместо двоичных деревьев? Что происходит с узлом B-Tree, когда в него вставляют ключ, а свободного места больше нет?',
        hint: 'Свяжи размер узла со страницей диска и вспомни механизм split с подъёмом медианного ключа.',
      },
      {
        text: 'Теория (B-Tree vs B+Tree): назови два главных отличия B+Tree от B-Tree и объясни, почему именно B+Tree является стандартом для индексов в PostgreSQL и MySQL при выполнении range-запросов (BETWEEN, >, <).',
        hint: 'Обрати внимание на то, что хранится во внутренних узлах и как связаны листья.',
      },
    ],
  },
}
